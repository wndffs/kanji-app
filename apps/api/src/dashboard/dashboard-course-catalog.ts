import { parseCourseLevelPassPolicy, type Prisma } from "@kanji-srs/db";
import { type ItemKind } from "@kanji-srs/shared";

import { loadPublishedLessonCardIds } from "../lessons/lessons.repository";
import {
  type DashboardCourseLevelProgressRecord,
  type DashboardCourseProgressRecord,
  type DashboardLessonItemRecord,
  type DashboardLessonProgressRecord,
} from "./dashboard.types";

type CatalogItem = {
  readonly id: string;
  readonly itemType: ItemKind;
  readonly cardIds: readonly string[];
};
type CatalogLevel = Pick<
  DashboardCourseLevelProgressRecord,
  "id" | "levelNumber" | "passPolicy"
> & {
  readonly items: readonly CatalogItem[];
};
export type DashboardCourseCatalog = {
  readonly id: string;
  readonly title: string;
  readonly levels: readonly CatalogLevel[];
  readonly lessonItems: readonly DashboardLessonItemRecord[];
  readonly externalPrerequisiteCardIds: ReadonlyMap<string, readonly string[]>;
};

const CATALOG_TTL_MS = 120_000;
const MAX_CACHED_COURSES = 3;

export class DashboardCourseCatalogCache {
  private readonly entries = new Map<
    string,
    { catalog: DashboardCourseCatalog; expiresAt: number }
  >();
  private readonly pending = new Map<string, Promise<DashboardCourseCatalog | null>>();

  constructor(private readonly now: () => number = Date.now) {}

  get(
    courseId: string,
    load: () => Promise<DashboardCourseCatalog | null>,
  ): Promise<DashboardCourseCatalog | null> {
    const entry = this.entries.get(courseId);
    if (entry !== undefined) {
      this.entries.delete(courseId);
      if (this.now() < entry.expiresAt) {
        this.entries.set(courseId, entry);
        return Promise.resolve(entry.catalog);
      }
    }

    const pending = this.pending.get(courseId);
    if (pending !== undefined) return pending;

    const request = Promise.resolve()
      .then(load)
      .then((catalog) => {
        if (catalog === null) return null;
        this.entries.set(courseId, { catalog, expiresAt: this.now() + CATALOG_TTL_MS });
        if (this.entries.size > MAX_CACHED_COURSES) {
          const oldest = this.entries.keys().next().value;
          if (oldest !== undefined) this.entries.delete(oldest);
        }
        return catalog;
      })
      .finally(() => {
        this.pending.delete(courseId);
      });
    this.pending.set(courseId, request);
    return request;
  }
}

export async function readDashboardCourseCatalog(
  db: Pick<Prisma.TransactionClient, "course" | "learningCard">,
  courseId: string,
): Promise<DashboardCourseCatalog | null> {
  const course = await db.course.findFirst({
    where: { id: courseId, status: "PUBLISHED" },
    select: {
      id: true,
      titleRu: true,
      levels: {
        orderBy: { levelNumber: "asc" },
        select: {
          id: true,
          levelNumber: true,
          passPolicyJson: true,
          items: {
            where: { learningItem: { status: "PUBLISHED" } },
            orderBy: { sortOrder: "asc" },
            select: {
              sortOrder: true,
              learningItem: {
                select: {
                  id: true,
                  kind: true,
                  dependencies: {
                    where: { dependencyType: "PREREQUISITE" },
                    select: { prerequisiteItemId: true, requiredStage: true },
                    orderBy: { prerequisiteItemId: "asc" },
                  },
                  cards: {
                    select: { id: true, promptType: true },
                    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (course === null) return null;

  const lessonItems: DashboardLessonItemRecord[] = [];
  const listeningItemIds = new Set<string>();
  const levels = course.levels.map((level) => ({
    id: level.id,
    levelNumber: level.levelNumber,
    passPolicy: parseCourseLevelPassPolicy(level.passPolicyJson),
    items: level.items.map(({ learningItem: { id, kind, cards, dependencies }, sortOrder }) => {
      const cardIds = cards.map((card) => card.id);
      if (cards.some((card) => card.promptType === "LISTENING")) listeningItemIds.add(id);
      lessonItems.push({
        id,
        cardIds,
        sortOrder,
        courseId,
        courseLevelNumber: level.levelNumber,
        dependencies: dependencies.map(({ prerequisiteItemId, requiredStage }) => ({
          prerequisiteItemId,
          requiredStage: requiredStage ?? 1,
        })),
      });
      return { id, itemType: toItemKind(kind), cardIds };
    }),
  }));
  const courseItemIds = new Set(lessonItems.map(({ id }) => id));
  const externalIds = new Set<string>();
  for (const { dependencies } of lessonItems) {
    for (const { prerequisiteItemId } of dependencies) {
      if (!courseItemIds.has(prerequisiteItemId)) externalIds.add(prerequisiteItemId);
    }
  }
  const eligibleCardIds = await loadPublishedLessonCardIds(db, [
    ...externalIds,
    ...listeningItemIds,
  ]);

  return {
    id: course.id,
    title: course.titleRu,
    levels,
    lessonItems: lessonItems.map((item) =>
      listeningItemIds.has(item.id)
        ? { ...item, cardIds: eligibleCardIds.get(item.id) ?? [] }
        : item,
    ),
    externalPrerequisiteCardIds: new Map(
      [...externalIds].map((id) => [id, eligibleCardIds.get(id) ?? []]),
    ),
  };
}

export function attachDashboardCourseProgress(
  catalog: DashboardCourseCatalog,
  progress: readonly DashboardLessonProgressRecord[],
  completions: readonly { readonly courseLevelId: string; readonly completedAt: Date }[],
): DashboardCourseProgressRecord {
  const byCard = new Map(progress.map((state) => [state.learningCardId, state]));
  const byLevel = new Map(
    completions.map(({ courseLevelId, completedAt }) => [courseLevelId, completedAt]),
  );

  return {
    id: catalog.id,
    title: catalog.title,
    levels: catalog.levels.map((level) => ({
      ...level,
      completedAt: byLevel.get(level.id) ?? null,
      items: level.items.map((item) => {
        const startedCardIds: string[] = [];
        const burnedCardIds: string[] = [];
        const cardStages = item.cardIds.map((cardId) => {
          const state = byCard.get(cardId);
          if (state !== undefined) {
            startedCardIds.push(cardId);
            if (state.burnedAt !== null) burnedCardIds.push(cardId);
          }
          return { cardId, stageIndex: state?.stageIndex ?? null };
        });
        return { ...item, startedCardIds, burnedCardIds, cardStages };
      }),
    })),
  };
}

function toItemKind(kind: string): ItemKind {
  switch (kind) {
    case "COMPONENT":
      return "component";
    case "KANJI":
      return "kanji";
    case "WORD":
      return "word";
    case "SENTENCE":
      return "sentence";
    default:
      throw new Error(`Unsupported learning item kind: ${kind}`);
  }
}
