import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";

import { buildStarterCourseSeed, type StarterCourseSeedTarget } from "./course-seed";
import { CURATION_SOURCE_NAMES } from "./curation-source-names";
import {
  registeredMainWordEditorialSlots,
  type MainCourseWordEditorialEntry,
} from "./main-course-word-editorial-entry";
import { MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL } from "./main-course-word-meaning-guard-editorial";
import {
  WORD_EDITORIAL_RELEASES,
  WORD_EDITORIAL_VERSIONS,
  type WordEditorialBatch,
} from "./main-course-word-editorial-releases";
import {
  MAIN_COURSE_MEANING_GUARD_EDITORIAL,
  planPublishedMeaningBlocks,
} from "./main-course-meaning-guard-editorial";
import { FOUNDATION_BASICS_EDITORIAL } from "./foundation-basics-editorial";
import { FOUNDATION_COMPONENTS_EDITORIAL } from "./foundation-components-editorial";
import { FOUNDATION_KANJI_EDITORIAL } from "./foundation-kanji-editorial";
import { FOUNDATION_LEVEL_EIGHT_EDITORIAL } from "./foundation-level-eight-editorial";
import { FOUNDATION_LEVEL_ELEVEN_EDITORIAL } from "./foundation-level-eleven-editorial";
import { FOUNDATION_LEVEL_FIVE_EDITORIAL } from "./foundation-level-five-editorial";
import { FOUNDATION_LEVEL_FOUR_EDITORIAL } from "./foundation-level-four-editorial";
import { FOUNDATION_LEVEL_NINE_EDITORIAL } from "./foundation-level-nine-editorial";
import { FOUNDATION_LEVEL_SEVEN_EDITORIAL } from "./foundation-level-seven-editorial";
import { FOUNDATION_LEVEL_SIX_EDITORIAL } from "./foundation-level-six-editorial";
import { FOUNDATION_LEVEL_TEN_EDITORIAL } from "./foundation-level-ten-editorial";
import { FOUNDATION_LEVEL_FORTY_EDITORIAL } from "./foundation-level-forty-editorial";
import { FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL } from "./foundation-level-forty-one-editorial";
import { FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL } from "./foundation-level-forty-two-editorial";
import { FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL } from "./foundation-level-forty-three-editorial";
import { FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL } from "./foundation-level-forty-four-editorial";
import { FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL } from "./foundation-level-forty-five-editorial";
import { FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL } from "./foundation-level-forty-six-editorial";
import { FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL } from "./foundation-level-forty-seven-editorial";
import { FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL } from "./foundation-level-forty-eight-editorial";
import { FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL } from "./foundation-level-forty-nine-editorial";
import { FOUNDATION_LEVEL_FIFTY_EDITORIAL } from "./foundation-level-fifty-editorial";
import { FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL } from "./foundation-level-fifty-one-editorial";
import { FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL } from "./foundation-level-fifty-two-editorial";
import { FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL } from "./foundation-level-fifty-three-editorial";
import { FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL } from "./foundation-level-fifty-four-editorial";
import { FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL } from "./foundation-level-fifty-five-editorial";
import { FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL } from "./foundation-level-fifty-six-editorial";
import { FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL } from "./foundation-level-fifty-seven-editorial";
import { FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL } from "./foundation-level-fifty-eight-editorial";
import { FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL } from "./foundation-level-thirty-nine-editorial";
import { FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL } from "./foundation-level-thirty-eight-editorial";
import { FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL } from "./foundation-level-thirty-seven-editorial";
import { FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL } from "./foundation-level-thirty-six-editorial";
import { FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL } from "./foundation-level-thirty-five-editorial";
import { FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL } from "./foundation-level-thirty-four-editorial";
import { FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL } from "./foundation-level-thirty-three-editorial";
import { FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL } from "./foundation-level-thirty-two-editorial";
import { FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL } from "./foundation-level-thirty-one-editorial";
import { FOUNDATION_LEVEL_THIRTY_EDITORIAL } from "./foundation-level-thirty-editorial";
import { FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL } from "./foundation-level-twenty-nine-editorial";
import { FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL } from "./foundation-level-twenty-eight-editorial";
import { FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL } from "./foundation-level-twenty-seven-editorial";
import { FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL } from "./foundation-level-twenty-six-editorial";
import { FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL } from "./foundation-level-twenty-five-editorial";
import { FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL } from "./foundation-level-twenty-four-editorial";
import { FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL } from "./foundation-level-twenty-three-editorial";
import { FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL } from "./foundation-level-twenty-two-editorial";
import { FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL } from "./foundation-level-twenty-one-editorial";
import { FOUNDATION_LEVEL_TWENTY_EDITORIAL } from "./foundation-level-twenty-editorial";
import { FOUNDATION_LEVEL_NINETEEN_EDITORIAL } from "./foundation-level-nineteen-editorial";
import { FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL } from "./foundation-level-eighteen-editorial";
import { FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL } from "./foundation-level-seventeen-editorial";
import { FOUNDATION_LEVEL_SIXTEEN_EDITORIAL } from "./foundation-level-sixteen-editorial";
import { FOUNDATION_LEVEL_FIFTEEN_EDITORIAL } from "./foundation-level-fifteen-editorial";
import { FOUNDATION_LEVEL_FOURTEEN_EDITORIAL } from "./foundation-level-fourteen-editorial";
import { FOUNDATION_LEVEL_THIRTEEN_EDITORIAL } from "./foundation-level-thirteen-editorial";
import { FOUNDATION_LEVEL_THREE_EDITORIAL } from "./foundation-level-three-editorial";
import { FOUNDATION_LEVEL_TWELVE_EDITORIAL } from "./foundation-level-twelve-editorial";
import { FOUNDATION_COMPLETION_EDITORIAL } from "./foundation-level-two-editorial";
import { buildMainCourseContentBatches, type MainCourseKanjiContent } from "./main-course-content";
import type { MainCourseEditorialEntry } from "./main-course-editorial-entry";
import { planPublishedExactMeaningAliases } from "./published-exact-meaning-aliases";
import {
  applyPublishedWordExampleCorrections,
  planPublishedWordExampleCorrections,
} from "./published-word-example-corrections";
import { planPublishedWordReadingAliases } from "./published-word-reading-aliases";
import {
  assertPublishedWordEditorialBindings,
  type WordEditorialBinding,
} from "./published-word-editorial-bindings";
import { STARTER_LESSON_EDITORIAL, type CourseEditorialEntry } from "./starter-lesson-editorial";

const STARTER_SOURCE = "Kanji SRS bootstrap seed";
const LOCALES = [
  ["ru", "ru-RU"],
  ["en", "en-US"],
] as const;

type EditorialTarget =
  | Pick<Extract<StarterCourseSeedTarget, { kind: "COMPONENT" }>, "kind" | "symbol">
  | Pick<Extract<StarterCourseSeedTarget, { kind: "KANJI" }>, "kind" | "character">
  | Pick<Extract<StarterCourseSeedTarget, { kind: "WORD" }>, "kind" | "expression" | "reading">
  | Pick<
      Extract<StarterCourseSeedTarget, { kind: "SENTENCE" }>,
      "kind" | "japaneseText" | "readingText"
    >;

type EditorialSlot = {
  readonly levelNumber: number;
  readonly sortOrder: number;
  readonly target: EditorialTarget;
  readonly reading?: string;
};

type EditorialRelease = {
  readonly courseSlug: string;
  readonly sourceName: string;
  readonly sourceFileName: string;
  readonly content: {
    readonly version: string;
    readonly sourceSnapshotVersion: string;
    readonly entries: readonly CourseEditorialEntry[];
  };
  readonly slots: ReadonlyMap<string, EditorialSlot>;
};

const batchVersions = {
  "main-course-word-meaning-guard": MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL.version,
  ...WORD_EDITORIAL_VERSIONS,
  "main-course-meaning-guard": MAIN_COURSE_MEANING_GUARD_EDITORIAL.version,
  starter: STARTER_LESSON_EDITORIAL.version,
  foundation: FOUNDATION_KANJI_EDITORIAL.version,
  "foundation-basics": FOUNDATION_BASICS_EDITORIAL.version,
  "foundation-components": FOUNDATION_COMPONENTS_EDITORIAL.version,
  "foundation-completion": FOUNDATION_COMPLETION_EDITORIAL.version,
  "foundation-level-three": FOUNDATION_LEVEL_THREE_EDITORIAL.version,
  "foundation-level-four": FOUNDATION_LEVEL_FOUR_EDITORIAL.version,
  "foundation-level-five": FOUNDATION_LEVEL_FIVE_EDITORIAL.version,
  "foundation-level-six": FOUNDATION_LEVEL_SIX_EDITORIAL.version,
  "foundation-level-seven": FOUNDATION_LEVEL_SEVEN_EDITORIAL.version,
  "foundation-level-eight": FOUNDATION_LEVEL_EIGHT_EDITORIAL.version,
  "foundation-level-nine": FOUNDATION_LEVEL_NINE_EDITORIAL.version,
  "foundation-level-ten": FOUNDATION_LEVEL_TEN_EDITORIAL.version,
  "foundation-level-eleven": FOUNDATION_LEVEL_ELEVEN_EDITORIAL.version,
  "foundation-level-twelve": FOUNDATION_LEVEL_TWELVE_EDITORIAL.version,
  "foundation-level-thirteen": FOUNDATION_LEVEL_THIRTEEN_EDITORIAL.version,
  "foundation-level-fourteen": FOUNDATION_LEVEL_FOURTEEN_EDITORIAL.version,
  "foundation-level-fifteen": FOUNDATION_LEVEL_FIFTEEN_EDITORIAL.version,
  "foundation-level-sixteen": FOUNDATION_LEVEL_SIXTEEN_EDITORIAL.version,
  "foundation-level-seventeen": FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL.version,
  "foundation-level-eighteen": FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL.version,
  "foundation-level-nineteen": FOUNDATION_LEVEL_NINETEEN_EDITORIAL.version,
  "foundation-level-twenty": FOUNDATION_LEVEL_TWENTY_EDITORIAL.version,
  "foundation-level-twenty-one": FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL.version,
  "foundation-level-twenty-two": FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL.version,
  "foundation-level-twenty-three": FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL.version,
  "foundation-level-twenty-four": FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL.version,
  "foundation-level-twenty-five": FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL.version,
  "foundation-level-twenty-six": FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL.version,
  "foundation-level-twenty-seven": FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL.version,
  "foundation-level-twenty-eight": FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL.version,
  "foundation-level-twenty-nine": FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL.version,
  "foundation-level-thirty": FOUNDATION_LEVEL_THIRTY_EDITORIAL.version,
  "foundation-level-thirty-one": FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL.version,
  "foundation-level-thirty-two": FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL.version,
  "foundation-level-thirty-three": FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL.version,
  "foundation-level-thirty-four": FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL.version,
  "foundation-level-thirty-five": FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL.version,
  "foundation-level-thirty-six": FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL.version,
  "foundation-level-thirty-seven": FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL.version,
  "foundation-level-thirty-eight": FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL.version,
  "foundation-level-thirty-nine": FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL.version,
  "foundation-level-forty": FOUNDATION_LEVEL_FORTY_EDITORIAL.version,
  "foundation-level-forty-one": FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL.version,
  "foundation-level-forty-two": FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL.version,
  "foundation-level-forty-three": FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL.version,
  "foundation-level-forty-four": FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL.version,
  "foundation-level-forty-five": FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL.version,
  "foundation-level-forty-six": FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL.version,
  "foundation-level-forty-seven": FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL.version,
  "foundation-level-forty-eight": FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL.version,
  "foundation-level-forty-nine": FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL.version,
  "foundation-level-fifty": FOUNDATION_LEVEL_FIFTY_EDITORIAL.version,
  "foundation-level-fifty-one": FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL.version,
  "foundation-level-fifty-two": FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL.version,
  "foundation-level-fifty-three": FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL.version,
  "foundation-level-fifty-four": FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL.version,
  "foundation-level-fifty-five": FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL.version,
  "foundation-level-fifty-six": FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL.version,
  "foundation-level-fifty-seven": FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL.version,
  "foundation-level-fifty-eight": FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL.version,
} as const;

export type EditorialBatch = keyof typeof batchVersions;

export function resolveEditorialBatch(selector: string): EditorialBatch | undefined {
  const batches = Object.keys(batchVersions) as EditorialBatch[];
  return batches.find((batch) => {
    const tag = `publish-lesson-editorial-${batchVersions[batch]}`;
    const retryPrefix = `${tag}-attempt-`;
    return (
      selector === batch ||
      selector === tag ||
      (selector.startsWith(retryPrefix) && /^[2-5]$/u.test(selector.slice(retryPrefix.length)))
    );
  });
}

export function shouldRetryEditorialPlan(mode: "plan" | "apply", attempt: number, error: unknown) {
  return (
    mode === "plan" &&
    attempt < 3 &&
    typeof error === "object" &&
    error !== null &&
    (("errorCode" in error && error.errorCode === "P1001") ||
      ("code" in error && error.code === "P1001"))
  );
}

export function applyStarterLessonEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  const seed = buildStarterCourseSeed();
  return applyEditorial(prisma, mode, {
    courseSlug: seed.course.slug,
    sourceName: STARTER_SOURCE,
    sourceFileName: "packages/db/src/starter-lesson-editorial.ts",
    content: STARTER_LESSON_EDITORIAL,
    slots: new Map(seed.items.map((item) => [item.key, item])),
  });
}

function mainKanjiSlots(
  entries: readonly { itemKey: string; character: string; reading: string }[],
  curriculum: readonly MainCourseKanjiContent[] = buildMainCourseContentBatches().flatMap(
    ({ kanji }) => kanji,
  ),
): ReadonlyMap<string, EditorialSlot> {
  return new Map(
    entries.map((entry) => {
      const matches = curriculum.filter(({ character }) => character === entry.character);
      const expected = matches[0];
      if (matches.length !== 1 || expected?.reading.primary !== entry.reading) {
        throw new Error(
          `Foundation editorial reading or placement does not match: ${entry.itemKey}.`,
        );
      }
      return [
        entry.itemKey,
        {
          levelNumber: expected.levelNumber,
          sortOrder: expected.sortOrder,
          target: { kind: "KANJI", character: entry.character },
          reading: entry.reading,
        },
      ];
    }),
  );
}

export function foundationEditorialSlots(): ReadonlyMap<string, EditorialSlot> {
  return mainKanjiSlots(FOUNDATION_KANJI_EDITORIAL.entries);
}

export function applyFoundationKanjiEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyEditorial(prisma, mode, {
    courseSlug: "japanese-ru-n2",
    sourceName: CURATION_SOURCE_NAMES.kanji,
    sourceFileName: "packages/db/src/foundation-kanji-editorial.ts",
    content: FOUNDATION_KANJI_EDITORIAL,
    slots: foundationEditorialSlots(),
  });
}

export function foundationBasicsEditorialSlots(): ReadonlyMap<string, EditorialSlot> {
  const entries = FOUNDATION_BASICS_EDITORIAL.entries;
  const base = buildMainCourseContentBatches().find(
    ({ id }) => id === "task-118-foundation-kanji-01",
  );
  if (base === undefined) throw new Error("The original foundation batch is required.");
  const slots = new Map(
    mainKanjiSlots(
      entries.filter((entry) => entry.kind === "KANJI"),
      base.kanji,
    ),
  );
  for (const entry of entries) {
    if (entry.kind !== "COMPONENT") continue;
    const index = base.components.findIndex(({ key }) => key === entry.componentKey);
    if (index < 0 || base.components[index]?.symbol !== entry.symbol) {
      throw new Error(
        `Foundation component does not match the registered shape: ${entry.itemKey}.`,
      );
    }
    slots.set(entry.itemKey, {
      levelNumber: base.componentLevelNumber,
      sortOrder: (base.componentSortOrderStart ?? 1) + index,
      target: { kind: "COMPONENT", symbol: entry.symbol },
    });
  }
  return slots;
}

export function applyFoundationBasicsEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyEditorial(prisma, mode, {
    courseSlug: "japanese-ru-n2",
    sourceName: CURATION_SOURCE_NAMES.kanji,
    sourceFileName: "packages/db/src/foundation-basics-editorial.ts",
    content: FOUNDATION_BASICS_EDITORIAL,
    slots: foundationBasicsEditorialSlots(),
  });
}

export function registeredMainEditorialSlots(
  entries: readonly MainCourseEditorialEntry[],
): ReadonlyMap<string, EditorialSlot> {
  const curriculum = buildMainCourseContentBatches();
  const batches = new Map(curriculum.map((batch) => [batch.id, batch]));
  const slots = new Map(
    mainKanjiSlots(
      entries.filter((entry) => entry.kind === "KANJI"),
      curriculum.flatMap(({ kanji }) => kanji),
    ),
  );
  for (const entry of entries) {
    if (entry.kind !== "COMPONENT") continue;
    const batch = batches.get(entry.sourceBatchId);
    const index = batch?.components.findIndex(({ key }) => key === entry.componentKey) ?? -1;
    if (!batch || index < 0 || batch.components[index]?.symbol !== entry.symbol) {
      throw new Error(`Editorial component does not match its source batch: ${entry.itemKey}.`);
    }
    slots.set(entry.itemKey, {
      levelNumber: batch.componentLevelNumber,
      sortOrder: (batch.componentSortOrderStart ?? 1) + index,
      target: { kind: "COMPONENT", symbol: entry.symbol },
    });
  }
  return slots;
}

export function applyFoundationComponentsEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_COMPONENTS_EDITORIAL,
    "packages/db/src/foundation-components-editorial.ts",
  );
}

export function applyFoundationCompletionEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_COMPLETION_EDITORIAL,
    "packages/db/src/foundation-level-two-editorial.ts",
  );
}

export function applyFoundationLevelThreeEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THREE_EDITORIAL,
    "packages/db/src/foundation-level-three-editorial.ts",
  );
}

export function applyFoundationLevelFourEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FOUR_EDITORIAL,
    "packages/db/src/foundation-level-four-editorial.ts",
  );
}

export function applyFoundationLevelFiveEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIVE_EDITORIAL,
    "packages/db/src/foundation-level-five-editorial.ts",
  );
}

export function applyFoundationLevelSixEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_SIX_EDITORIAL,
    "packages/db/src/foundation-level-six-editorial.ts",
  );
}

export function applyFoundationLevelSevenEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_SEVEN_EDITORIAL,
    "packages/db/src/foundation-level-seven-editorial.ts",
  );
}

export function applyFoundationLevelEightEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_EIGHT_EDITORIAL,
    "packages/db/src/foundation-level-eight-editorial.ts",
  );
}

export function applyFoundationLevelNineEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_NINE_EDITORIAL,
    "packages/db/src/foundation-level-nine-editorial.ts",
  );
}

export function applyFoundationLevelTenEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TEN_EDITORIAL,
    "packages/db/src/foundation-level-ten-editorial.ts",
  );
}

export function applyFoundationLevelElevenEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_ELEVEN_EDITORIAL,
    "packages/db/src/foundation-level-eleven-editorial.ts",
  );
}

export function applyFoundationLevelTwelveEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWELVE_EDITORIAL,
    "packages/db/src/foundation-level-twelve-editorial.ts",
  );
}

export function applyFoundationLevelThirteenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTEEN_EDITORIAL,
    "packages/db/src/foundation-level-thirteen-editorial.ts",
  );
}

export function applyFoundationLevelFourteenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FOURTEEN_EDITORIAL,
    "packages/db/src/foundation-level-fourteen-editorial.ts",
  );
}

export function applyFoundationLevelFifteenEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTEEN_EDITORIAL,
    "packages/db/src/foundation-level-fifteen-editorial.ts",
  );
}

export function applyFoundationLevelSixteenEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_SIXTEEN_EDITORIAL,
    "packages/db/src/foundation-level-sixteen-editorial.ts",
  );
}

export function applyFoundationLevelSeventeenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL,
    "packages/db/src/foundation-level-seventeen-editorial.ts",
  );
}

export function applyFoundationLevelEighteenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL,
    "packages/db/src/foundation-level-eighteen-editorial.ts",
  );
}

export function applyFoundationLevelNineteenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_NINETEEN_EDITORIAL,
    "packages/db/src/foundation-level-nineteen-editorial.ts",
  );
}

export function applyFoundationLevelTwentyEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_EDITORIAL,
    "packages/db/src/foundation-level-twenty-editorial.ts",
  );
}

export function applyFoundationLevelTwentyOneEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL,
    "packages/db/src/foundation-level-twenty-one-editorial.ts",
  );
}

export function applyFoundationLevelTwentyTwoEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL,
    "packages/db/src/foundation-level-twenty-two-editorial.ts",
  );
}

export function applyFoundationLevelTwentyThreeEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL,
    "packages/db/src/foundation-level-twenty-three-editorial.ts",
  );
}

export function applyFoundationLevelTwentyFourEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL,
    "packages/db/src/foundation-level-twenty-four-editorial.ts",
  );
}

export function applyFoundationLevelTwentyFiveEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL,
    "packages/db/src/foundation-level-twenty-five-editorial.ts",
  );
}

export function applyFoundationLevelTwentySixEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL,
    "packages/db/src/foundation-level-twenty-six-editorial.ts",
  );
}

export function applyFoundationLevelTwentySevenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL,
    "packages/db/src/foundation-level-twenty-seven-editorial.ts",
  );
}

export function applyFoundationLevelTwentyEightEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL,
    "packages/db/src/foundation-level-twenty-eight-editorial.ts",
  );
}

export function applyFoundationLevelTwentyNineEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL,
    "packages/db/src/foundation-level-twenty-nine-editorial.ts",
  );
}

export function applyFoundationLevelThirtyEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_EDITORIAL,
    "packages/db/src/foundation-level-thirty-editorial.ts",
  );
}

export function applyFoundationLevelThirtyOneEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL,
    "packages/db/src/foundation-level-thirty-one-editorial.ts",
  );
}

export function applyFoundationLevelThirtyTwoEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL,
    "packages/db/src/foundation-level-thirty-two-editorial.ts",
  );
}

export function applyFoundationLevelThirtyThreeEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL,
    "packages/db/src/foundation-level-thirty-three-editorial.ts",
  );
}

export function applyFoundationLevelThirtyFourEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL,
    "packages/db/src/foundation-level-thirty-four-editorial.ts",
  );
}

export function applyFoundationLevelThirtyFiveEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL,
    "packages/db/src/foundation-level-thirty-five-editorial.ts",
  );
}

export function applyFoundationLevelThirtySixEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL,
    "packages/db/src/foundation-level-thirty-six-editorial.ts",
  );
}

export function applyFoundationLevelThirtySevenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL,
    "packages/db/src/foundation-level-thirty-seven-editorial.ts",
  );
}

export function applyFoundationLevelThirtyEightEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL,
    "packages/db/src/foundation-level-thirty-eight-editorial.ts",
  );
}

export function applyFoundationLevelThirtyNineEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL,
    "packages/db/src/foundation-level-thirty-nine-editorial.ts",
  );
}

export function applyFoundationLevelFortyEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_EDITORIAL,
    "packages/db/src/foundation-level-forty-editorial.ts",
  );
}

export function applyFoundationLevelFortyOneEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL,
    "packages/db/src/foundation-level-forty-one-editorial.ts",
  );
}

export function applyFoundationLevelFortyTwoEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL,
    "packages/db/src/foundation-level-forty-two-editorial.ts",
  );
}

export function applyFoundationLevelFortyThreeEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL,
    "packages/db/src/foundation-level-forty-three-editorial.ts",
  );
}

export function applyFoundationLevelFortyFourEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL,
    "packages/db/src/foundation-level-forty-four-editorial.ts",
  );
}

export function applyFoundationLevelFortyFiveEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL,
    "packages/db/src/foundation-level-forty-five-editorial.ts",
  );
}

export function applyFoundationLevelFortySixEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL,
    "packages/db/src/foundation-level-forty-six-editorial.ts",
  );
}

export function applyFoundationLevelFortySevenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL,
    "packages/db/src/foundation-level-forty-seven-editorial.ts",
  );
}

export function applyFoundationLevelFortyEightEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL,
    "packages/db/src/foundation-level-forty-eight-editorial.ts",
  );
}

export function applyFoundationLevelFortyNineEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL,
    "packages/db/src/foundation-level-forty-nine-editorial.ts",
  );
}

export function applyFoundationLevelFiftyEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_EDITORIAL,
    "packages/db/src/foundation-level-fifty-editorial.ts",
  );
}

export function applyFoundationLevelFiftyOneEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL,
    "packages/db/src/foundation-level-fifty-one-editorial.ts",
  );
}

export function applyFoundationLevelFiftyTwoEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL,
    "packages/db/src/foundation-level-fifty-two-editorial.ts",
  );
}

export function applyFoundationLevelFiftyThreeEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL,
    "packages/db/src/foundation-level-fifty-three-editorial.ts",
  );
}

export function applyFoundationLevelFiftyFourEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL,
    "packages/db/src/foundation-level-fifty-four-editorial.ts",
  );
}

export function applyFoundationLevelFiftyFiveEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL,
    "packages/db/src/foundation-level-fifty-five-editorial.ts",
  );
}

export function applyFoundationLevelFiftySixEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL,
    "packages/db/src/foundation-level-fifty-six-editorial.ts",
  );
}

export function applyFoundationLevelFiftySevenEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL,
    "packages/db/src/foundation-level-fifty-seven-editorial.ts",
  );
}

export function applyFoundationLevelFiftyEightEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL,
    "packages/db/src/foundation-level-fifty-eight-editorial.ts",
  );
}

export function applyMainCourseMeaningGuardEditorial(prisma: PrismaClient, mode: "plan" | "apply") {
  return applyRegisteredMainEditorial(
    prisma,
    mode,
    MAIN_COURSE_MEANING_GUARD_EDITORIAL,
    "packages/db/src/main-course-meaning-guard-editorial.ts",
  );
}

export function wordEditorialApply(batch: WordEditorialBatch) {
  const { content, sourceFileName } = WORD_EDITORIAL_RELEASES[batch];
  return (prisma: PrismaClient, mode: "plan" | "apply") =>
    applyRegisteredWordEditorial(prisma, mode, content, sourceFileName);
}

export function applyMainCourseWordMeaningGuardEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
) {
  return applyRegisteredWordEditorial(
    prisma,
    mode,
    MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL,
    "packages/db/src/main-course-word-meaning-guard-editorial.ts",
  );
}

function applyRegisteredWordEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
  content: EditorialRelease["content"] & {
    readonly entries: readonly MainCourseWordEditorialEntry[];
  },
  sourceFileName: string,
) {
  return applyEditorial(prisma, mode, {
    courseSlug: "japanese-ru-n2",
    sourceName: CURATION_SOURCE_NAMES.word,
    sourceFileName,
    content,
    slots: registeredMainWordEditorialSlots(content.entries),
  });
}

function applyRegisteredMainEditorial(
  prisma: PrismaClient,
  mode: "plan" | "apply",
  content: EditorialRelease["content"] & { readonly entries: readonly MainCourseEditorialEntry[] },
  sourceFileName: string,
) {
  return applyEditorial(prisma, mode, {
    courseSlug: "japanese-ru-n2",
    sourceName: CURATION_SOURCE_NAMES.kanji,
    sourceFileName,
    content,
    slots: registeredMainEditorialSlots(content.entries),
  });
}

function applyEditorial(prisma: PrismaClient, mode: "plan" | "apply", release: EditorialRelease) {
  const { content, slots: expectedSlots } = release;
  return prisma.$transaction(
    async (db) => {
      if (content.entries.length !== expectedSlots.size) {
        throw new Error("Editorial release must bind one exact course slot to every entry.");
      }
      if (mode === "plan") await db.$executeRaw`SET TRANSACTION READ ONLY`;
      const source = await db.dataSource.findUnique({
        where: { name: release.sourceName },
        include: { license: true },
      });
      if (source?.license.scope !== "PROJECT_AUTHORED") {
        throw new Error("Course editorial requires its project-authored source.");
      }
      const course = await db.course.findUnique({
        where: { slug: release.courseSlug },
        select: {
          status: true,
          levels: {
            where: {
              levelNumber: {
                in: [...new Set([...expectedSlots.values()].map(({ levelNumber }) => levelNumber))],
              },
            },
            select: {
              levelNumber: true,
              items: {
                select: {
                  sortOrder: true,
                  learningItem: {
                    select: {
                      id: true,
                      kind: true,
                      targetType: true,
                      targetId: true,
                      status: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      if (course?.status !== "PUBLISHED") {
        throw new Error("Course editorial requires its published course.");
      }

      const checksumSha256 = createHash("sha256").update(JSON.stringify(content)).digest("hex");
      const existing = await db.importRun.findUnique({
        where: { dataSourceId_checksumSha256: { dataSourceId: source.id, checksumSha256 } },
        select: { status: true },
      });
      const hintRows: Prisma.HintCreateManyInput[] = [];
      const meaningRows: Prisma.KanjiMeaningCreateManyInput[] = [];
      const seen = new Set<string>();
      const resolved = [];
      const wordBindings: WordEditorialBinding[] = [];
      for (const entry of content.entries) {
        const expected = expectedSlots.get(entry.itemKey);
        const levels = course.levels.find(
          ({ levelNumber }) => levelNumber === expected?.levelNumber,
        );
        const slots = levels?.items.filter(({ sortOrder }) => sortOrder === expected?.sortOrder);
        const item = slots?.[0]?.learningItem;
        if (
          expected === undefined ||
          seen.has(entry.itemKey) ||
          slots?.length !== 1 ||
          item?.status !== "PUBLISHED" ||
          item.kind !== expected.target.kind ||
          item.targetType !== expected.target.kind
        ) {
          throw new Error(`Editorial target no longer matches its course slot: ${entry.itemKey}.`);
        }
        if (expected.target.kind === "WORD" && expected.reading !== undefined) {
          wordBindings.push({
            itemKey: entry.itemKey,
            learningItemId: item.id,
            targetId: item.targetId,
            expression: expected.target.expression,
            reading: expected.target.reading,
            primaryReading: expected.reading,
            ...(entry.readingAliases === undefined
              ? {}
              : { jmdictEntryId: entry.readingAliases.jmdictEntryId }),
          });
        } else {
          if (!(await matchesTarget(db, item.targetId, expected.target))) {
            throw new Error(
              `Editorial target no longer matches its course slot: ${entry.itemKey}.`,
            );
          }
          if (
            expected.reading !== undefined &&
            !(await db.learningAnswer.findFirst({
              where: {
                learningCard: {
                  learningItemId: item.id,
                  answerType: "READING",
                  promptType: "READING",
                },
                isPrimary: true,
                normalizedText: expected.reading,
              },
              select: { id: true },
            }))
          ) {
            throw new Error(
              `Editorial target no longer teaches the expected reading: ${entry.itemKey}.`,
            );
          }
        }
        seen.add(entry.itemKey);
        resolved.push({ item, entry });
      }
      await assertPublishedWordEditorialBindings(db, wordBindings);

      const meaningBlockTargets = resolved.flatMap(({ item, entry }) => {
        if (entry.meaningBlocks === undefined) return [];
        if (
          (item.targetType !== "KANJI" && item.targetType !== "WORD") ||
          entry.meaningBlocks.length === 0
        ) {
          throw new Error(`Invalid editorial meaning block target: ${entry.itemKey}.`);
        }
        return [
          { learningItemId: item.id, itemKey: entry.itemKey, meaningBlocks: entry.meaningBlocks },
        ];
      });
      const blockRows = await planPublishedMeaningBlocks(db, meaningBlockTargets);
      const exactMeaningTargets = resolved.flatMap(({ item, entry }) => {
        if (entry.exactMeaningAliases === undefined) return [];
        if (
          (item.targetType !== "KANJI" && item.targetType !== "WORD") ||
          entry.exactMeaningAliases.length === 0 ||
          entry.meaningBlocks !== undefined
        ) {
          throw new Error(`Invalid editorial exact meaning target: ${entry.itemKey}.`);
        }
        return [
          {
            learningItemId: item.id,
            itemKey: entry.itemKey,
            exactMeaningAliases: entry.exactMeaningAliases,
          },
        ];
      });
      const exactMeaningRows = await planPublishedExactMeaningAliases(db, exactMeaningTargets);
      const readingAliasTargets = resolved.flatMap(({ item, entry }) => {
        if (entry.readingAliases === undefined) return [];
        const primaryReading = expectedSlots.get(entry.itemKey)?.reading;
        if (
          item.targetType !== "WORD" ||
          primaryReading === undefined ||
          entry.readingAliases.alternatives.length === 0
        ) {
          throw new Error(`Invalid editorial reading alias target: ${entry.itemKey}.`);
        }
        return [
          {
            learningItemId: item.id,
            itemKey: entry.itemKey,
            primaryReading,
            alternatives: entry.readingAliases.alternatives,
          },
        ];
      });
      const readingAliasRows = await planPublishedWordReadingAliases(db, readingAliasTargets);
      const exampleTargets = resolved.flatMap(({ item, entry }) => {
        if (entry.wordExampleCorrection === undefined) return [];
        const target = expectedSlots.get(entry.itemKey)?.target;
        if (item.targetType !== "WORD" || target?.kind !== "WORD") {
          throw new Error(`Invalid editorial word example target: ${entry.itemKey}.`);
        }
        return [
          {
            itemKey: entry.itemKey,
            wordId: item.targetId,
            expression: target.expression,
            reading: target.reading,
            correction: entry.wordExampleCorrection,
          },
        ];
      });
      const exampleSource = {
        dataSourceId: source.id,
        licenseId: source.license.id,
        revision: content.version,
      };
      const exampleRows = await planPublishedWordExampleCorrections(
        db,
        exampleTargets,
        exampleSource,
      );
      const currentHints = await db.hint.findMany({
        where: { learningItemId: { in: resolved.map(({ item }) => item.id) } },
        select: {
          learningItemId: true,
          locale: true,
          hintType: true,
          body: true,
          sourceKind: true,
          version: true,
        },
      });
      for (const { item, entry } of resolved) {
        for (const hintType of ["MEANING", "READING", "USAGE"] as const) {
          const pair = entry.hints[hintType];
          if (pair === undefined) continue;
          for (const [key, locale] of LOCALES) {
            const body = pair[key].trim();
            if (body.length === 0) throw new Error("Both editorial languages are required.");
            const versions = currentHints.filter(
              (row) =>
                row.learningItemId === item.id &&
                row.locale === locale &&
                row.hintType === hintType,
            );
            if (
              versions.some((row) => row.sourceKind === "PROJECT_AUTHORED" && row.body === body)
            ) {
              continue;
            }
            hintRows.push({
              learningItemId: item.id,
              hintType,
              locale,
              body,
              sourceKind: "PROJECT_AUTHORED",
              version: 1 + Math.max(0, ...versions.map(({ version }) => version)),
            });
          }
        }
        if (entry.referenceMeanings !== undefined) {
          if (item.targetType !== "KANJI") throw new Error("Expected a kanji reference target.");
          const currentMeanings = await db.kanjiMeaning.findMany({
            where: { kanjiId: item.targetId, sourceKind: "PROJECT_AUTHORED" },
            select: { locale: true, meaning: true },
          });
          for (const pair of entry.referenceMeanings) {
            for (const [key, locale] of LOCALES) {
              const meaning = pair[key].trim();
              if (!meaning) throw new Error("Both reference-meaning languages are required.");
              if (currentMeanings.some((row) => row.locale === locale && row.meaning === meaning)) {
                continue;
              }
              meaningRows.push({
                kanjiId: item.targetId,
                locale,
                meaning,
                isPrimary: false,
                sourceKind: "PROJECT_AUTHORED",
              });
            }
          }
        }
      }
      const summary = {
        revision: content.version,
        matchedMaterials: seen.size,
        newHints: hintRows.length,
        newReferenceMeanings: meaningRows.length,
        ...(meaningBlockTargets.length === 0 ? {} : { newMeaningBlocks: blockRows.length }),
        ...(exactMeaningTargets.length === 0
          ? {}
          : { newExactMeaningAliases: exactMeaningRows.length }),
        ...(readingAliasTargets.length === 0 ? {} : { newReadingAliases: readingAliasRows.length }),
        ...(exampleTargets.length === 0 ? {} : { newExampleCorrections: exampleRows.length }),
        alreadyApplied: existing !== null,
      };
      if (existing !== null) {
        if (
          existing.status !== "SUCCESS" ||
          hintRows.length +
            meaningRows.length +
            blockRows.length +
            exactMeaningRows.length +
            readingAliasRows.length +
            exampleRows.length !==
            0
        ) {
          throw new Error("Course editorial receipt no longer matches the stored content.");
        }
        return summary;
      }
      if (mode === "plan") return summary;

      if (hintRows.length > 0) await db.hint.createMany({ data: hintRows });
      if (meaningRows.length > 0) await db.kanjiMeaning.createMany({ data: meaningRows });
      if (blockRows.length > 0) await db.blockedAnswer.createMany({ data: blockRows });
      const answerRows = [...exactMeaningRows, ...readingAliasRows];
      if (answerRows.length > 0) await db.learningAnswer.createMany({ data: answerRows });
      const run = await db.importRun.create({
        data: {
          dataSourceId: source.id,
          sourceVersion: content.version,
          sourceFileName: release.sourceFileName,
          checksumSha256,
          status: "SUCCESS",
          finishedAt: new Date(),
          statsJson: summary,
        },
      });
      await db.importedRecord.createMany({
        data: content.entries.map((entry) => ({
          importRunId: run.id,
          recordType: "PROJECT_AUTHORED",
          sourceRecordId: `${content.version}:${entry.itemKey}`,
          rawJson: { ...entry, sourceSnapshotVersion: content.sourceSnapshotVersion },
        })),
      });
      await applyPublishedWordExampleCorrections(db, exampleRows, exampleSource, run.id);
      return summary;
    },
    { isolationLevel: "Serializable", maxWait: 5_000, timeout: 60_000 },
  );
}

async function matchesTarget(db: Prisma.TransactionClient, id: string, target: EditorialTarget) {
  const where = { id };
  switch (target.kind) {
    case "COMPONENT":
      return (
        (await db.component.findUnique({ where, select: { symbol: true } }))?.symbol ===
        target.symbol
      );
    case "KANJI":
      return (
        (await db.kanji.findUnique({ where, select: { character: true } }))?.character ===
        target.character
      );
    case "WORD": {
      const word = await db.word.findUnique({ where, select: { expression: true, reading: true } });
      return word?.expression === target.expression && word.reading === target.reading;
    }
    case "SENTENCE": {
      const sentence = await db.sentence.findUnique({
        where,
        select: { japaneseText: true, readingText: true },
      });
      return (
        sentence?.japaneseText === target.japaneseText &&
        sentence.readingText === target.readingText
      );
    }
  }
}
