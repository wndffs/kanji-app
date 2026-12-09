import { expect, it, vi } from "vitest";
import {
  DashboardCourseCatalogCache,
  type DashboardCourseCatalog,
} from "../src/dashboard/dashboard-course-catalog";
import { PrismaDashboardRepository } from "../src/dashboard/dashboard.repository";

it("resolves the course once per dashboard request without sharing owners or retaining stale selection", async () => {
  const settings = vi.fn(async ({ where }: { where: { userId: string } }) => ({
    currentCourseId: `course-${where.userId}`,
  }));
  const enrollments = vi.fn(async (query: { where: { userId: string; courseId?: string } }) =>
    query.where.courseId === undefined
      ? [
          {
            courseId: `course-${query.where.userId}`,
            startedAt: new Date(),
            course: { slug: "fixture" },
          },
        ]
      : [],
  );
  const catalog = vi.fn(async (_query: unknown) => null);
  const unlocks = vi.fn(async (_query: unknown) => null);
  const repository = new PrismaDashboardRepository({
    db: {
      userSettings: { findUnique: settings },
      userEnrollment: { findMany: enrollments },
      course: { findFirst: catalog },
      userSrsState: { findMany: vi.fn().mockResolvedValue([]) },
      userCourseLevelCompletion: { findMany: vi.fn().mockResolvedValue([]) },
      userUnlockEvent: { findFirst: unlocks },
    },
  } as never);
  for (const owner of ["a", "b", "a"]) {
    expect(await repository.loadCourseData(owner)).toEqual({
      lessonItems: [],
      currentCourse: null,
      unlockEvents: [],
      externalPrerequisiteCardIds: new Map(),
      lessonProgress: [],
    });
  }
  expect(settings).toHaveBeenCalledTimes(3);
  expect(enrollments).toHaveBeenCalledTimes(3);
  expect(
    catalog.mock.calls.map((call) => (call[0] as unknown as { where: { id: string } }).where.id),
  ).toEqual(["course-a", "course-b", "course-a"]);
});

it("does not hydrate an absent or inactive course", async () => {
  const findUnique = vi.fn().mockResolvedValue({ currentCourseId: "stale" });
  const findFirst = vi.fn();
  const repository = new PrismaDashboardRepository({
    db: {
      userSettings: { findUnique },
      userEnrollment: { findMany: vi.fn().mockResolvedValue([]) },
      course: { findFirst },
      userSrsState: { findMany: vi.fn().mockResolvedValue([]) },
    },
  } as never);
  expect(await repository.loadCourseData("a")).toEqual({
    lessonItems: [],
    currentCourse: null,
    unlockEvents: [],
    externalPrerequisiteCardIds: new Map(),
    lessonProgress: [],
  });
  expect(await repository.listLatestUnlockEvents("a", null)).toEqual([]);
  expect(findUnique).toHaveBeenCalledTimes(1);
  expect(findFirst).not.toHaveBeenCalled();
});

it("shares only a published course graph while every progress and membership read stays fresh", async () => {
  const completedAt = new Date();
  let aStage = 2;
  const aRows = () => [
    {
      learningCardId: "card",
      stageIndex: aStage,
      burnedAt: aStage === 9 ? completedAt : null,
      createdAt: completedAt,
      learningCard: { learningItemId: "item" },
    },
  ];
  const states = vi.fn(async ({ where }: { where: { userId: string } }) =>
    where.userId === "a" ? aRows() : [],
  );
  const completions = vi.fn(async ({ where }: { where: { userId: string } }) =>
    where.userId === "a" && aStage === 9 ? [{ courseLevelId: "level", completedAt }] : [],
  );
  const findFirst = vi.fn().mockResolvedValue({
    id: "shared-course",
    titleRu: "Курс",
    levels: [{ id: "level", levelNumber: 1, passPolicyJson: null }],
  });
  const $queryRaw = vi.fn().mockResolvedValue([
    {
      levelId: "level",
      itemId: "item",
      kind: "KANJI",
      sortOrder: 1,
      cardIds: ["card"],
      dependencies: [],
      hasListening: false,
    },
  ]);
  let active = true;
  const memberships = vi.fn(async () =>
    active
      ? [
          {
            courseId: "shared-course",
            startedAt: completedAt,
            course: { slug: "fixture" },
          },
        ]
      : [],
  );
  const repository = new PrismaDashboardRepository({
    db: {
      userSettings: { findUnique: vi.fn().mockResolvedValue({ currentCourseId: "shared-course" }) },
      userEnrollment: { findMany: memberships },
      userSrsState: { findMany: states },
      userCourseLevelCompletion: { findMany: completions },
      userUnlockEvent: { findFirst: vi.fn().mockResolvedValue(null) },
      course: { findFirst },
      $queryRaw,
    },
  } as never);
  const [a, b] = await Promise.all([
    repository.loadCourseData("a"),
    repository.loadCourseData("b"),
  ]);
  expect(a.currentCourse?.levels[0]?.items[0]).toMatchObject({
    startedCardIds: ["card"],
    burnedCardIds: [],
    cardStages: [{ cardId: "card", stageIndex: 2 }],
  });
  expect(b.currentCourse?.levels[0]?.items[0]).toMatchObject({
    startedCardIds: [],
    burnedCardIds: [],
    cardStages: [{ cardId: "card", stageIndex: null }],
  });
  aStage = 9;
  const refreshed = await repository.loadCourseData("a");
  expect(refreshed.currentCourse?.levels[0]).toMatchObject({
    completedAt,
    items: [{ burnedCardIds: ["card"], cardStages: [{ cardId: "card", stageIndex: 9 }] }],
  });
  active = false;
  expect((await repository.loadCourseData("a")).currentCourse).toBeNull();
  expect(findFirst).toHaveBeenCalledTimes(1);
  expect($queryRaw).toHaveBeenCalledTimes(1);
  expect($queryRaw.mock.calls[0]?.[1]).toBe("shared-course");
  expect(memberships).toHaveBeenCalledTimes(4);
  expect(states).toHaveBeenCalledTimes(4);
  expect(completions).toHaveBeenCalledTimes(3);
});

it("bounds the public catalog cache, refreshes expired entries and retries a failed load", async () => {
  let time = 0;
  const cache = new DashboardCourseCatalogCache(() => time);
  const catalog = (id: string): DashboardCourseCatalog => ({
    id,
    title: id,
    levels: [],
    lessonItems: [],
    externalPrerequisiteCardIds: new Map(),
  });
  const load = vi.fn(async () => catalog("a"));
  const pending = cache.get("a", load);
  expect(cache.get("a", load)).toBe(pending);
  expect(await pending).toEqual(catalog("a"));
  await cache.get("a", load);
  expect(load).toHaveBeenCalledTimes(1);
  time += 120_000;
  await cache.get("a", load);
  expect(load).toHaveBeenCalledTimes(2);
  for (const id of ["b", "c", "d"]) await cache.get(id, async () => catalog(id));
  await cache.get("a", load);
  expect(load).toHaveBeenCalledTimes(3);
  await expect(
    cache.get("e", async () => {
      throw new Error("load failed");
    }),
  ).rejects.toThrow("load failed");
  expect(await cache.get("e", async () => catalog("e"))).toEqual(catalog("e"));
});
