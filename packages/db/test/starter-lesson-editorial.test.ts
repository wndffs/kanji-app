import { PrismaClient } from "@prisma/client";
import { describe, expect, it } from "vitest";

import {
  applyStarterLessonEditorial,
  foundationBasicsEditorialSlots,
  foundationEditorialSlots,
  registeredMainEditorialSlots,
  resolveEditorialBatch,
  shouldRetryEditorialPlan,
} from "../src/apply-starter-lesson-editorial";
import { buildStarterCourseSeed } from "../src/course-seed";
import { STARTER_LESSON_EDITORIAL } from "../src/starter-lesson-editorial";
import { FOUNDATION_KANJI_EDITORIAL } from "../src/foundation-kanji-editorial";
import { FOUNDATION_BASICS_EDITORIAL } from "../src/foundation-basics-editorial";
import { FOUNDATION_COMPONENTS_EDITORIAL } from "../src/foundation-components-editorial";
import { FOUNDATION_COMPLETION_EDITORIAL } from "../src/foundation-level-two-editorial";
import { FOUNDATION_LEVEL_THREE_EDITORIAL } from "../src/foundation-level-three-editorial";
import { FOUNDATION_LEVEL_FOUR_EDITORIAL } from "../src/foundation-level-four-editorial";
import { FOUNDATION_LEVEL_FIVE_EDITORIAL } from "../src/foundation-level-five-editorial";
import { FOUNDATION_LEVEL_SIX_EDITORIAL } from "../src/foundation-level-six-editorial";
import { FOUNDATION_LEVEL_SEVEN_EDITORIAL } from "../src/foundation-level-seven-editorial";
import { FOUNDATION_LEVEL_EIGHT_EDITORIAL } from "../src/foundation-level-eight-editorial";
import { FOUNDATION_LEVEL_NINE_EDITORIAL } from "../src/foundation-level-nine-editorial";
import { FOUNDATION_LEVEL_FORTY_EDITORIAL } from "../src/foundation-level-forty-editorial";
import { FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL } from "../src/foundation-level-forty-one-editorial";
import { FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL } from "../src/foundation-level-forty-two-editorial";
import { FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL } from "../src/foundation-level-forty-three-editorial";
import { FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL } from "../src/foundation-level-forty-four-editorial";
import { FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL } from "../src/foundation-level-forty-five-editorial";
import { FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL } from "../src/foundation-level-forty-six-editorial";
import { FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL } from "../src/foundation-level-forty-seven-editorial";
import { FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL } from "../src/foundation-level-forty-eight-editorial";
import { FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL } from "../src/foundation-level-forty-nine-editorial";
import { FOUNDATION_LEVEL_FIFTY_EDITORIAL } from "../src/foundation-level-fifty-editorial";
import { FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL } from "../src/foundation-level-fifty-one-editorial";
import { FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL } from "../src/foundation-level-fifty-two-editorial";
import { FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL } from "../src/foundation-level-fifty-three-editorial";
import { FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL } from "../src/foundation-level-fifty-four-editorial";
import { FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL } from "../src/foundation-level-fifty-five-editorial";
import { FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL } from "../src/foundation-level-fifty-six-editorial";
import { FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL } from "../src/foundation-level-fifty-seven-editorial";
import { FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL } from "../src/foundation-level-fifty-eight-editorial";
import { FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL } from "../src/foundation-level-thirty-nine-editorial";
import { FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL } from "../src/foundation-level-thirty-eight-editorial";
import { FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL } from "../src/foundation-level-thirty-seven-editorial";
import { FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL } from "../src/foundation-level-thirty-six-editorial";
import { FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL } from "../src/foundation-level-thirty-five-editorial";
import { FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL } from "../src/foundation-level-thirty-four-editorial";
import { FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL } from "../src/foundation-level-thirty-three-editorial";
import { FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL } from "../src/foundation-level-thirty-two-editorial";
import { FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL } from "../src/foundation-level-thirty-one-editorial";
import { FOUNDATION_LEVEL_THIRTY_EDITORIAL } from "../src/foundation-level-thirty-editorial";
import { FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL } from "../src/foundation-level-twenty-nine-editorial";
import { FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL } from "../src/foundation-level-twenty-eight-editorial";
import { FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL } from "../src/foundation-level-twenty-seven-editorial";
import { FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL } from "../src/foundation-level-twenty-six-editorial";
import { FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL } from "../src/foundation-level-twenty-five-editorial";
import { FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL } from "../src/foundation-level-twenty-four-editorial";
import { FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL } from "../src/foundation-level-twenty-three-editorial";
import { FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL } from "../src/foundation-level-twenty-two-editorial";
import { FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL } from "../src/foundation-level-twenty-one-editorial";
import { FOUNDATION_LEVEL_TWENTY_EDITORIAL } from "../src/foundation-level-twenty-editorial";
import { FOUNDATION_LEVEL_NINETEEN_EDITORIAL } from "../src/foundation-level-nineteen-editorial";
import { FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL } from "../src/foundation-level-eighteen-editorial";
import { FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL } from "../src/foundation-level-seventeen-editorial";
import { FOUNDATION_LEVEL_SIXTEEN_EDITORIAL } from "../src/foundation-level-sixteen-editorial";
import { FOUNDATION_LEVEL_FIFTEEN_EDITORIAL } from "../src/foundation-level-fifteen-editorial";
import { FOUNDATION_LEVEL_FOURTEEN_EDITORIAL } from "../src/foundation-level-fourteen-editorial";
import { FOUNDATION_LEVEL_THIRTEEN_EDITORIAL } from "../src/foundation-level-thirteen-editorial";
import { buildMainCourseContentBatches } from "../src/main-course-content";
import { FOUNDATION_LEVEL_TEN_EDITORIAL } from "../src/foundation-level-ten-editorial";
import { FOUNDATION_LEVEL_ELEVEN_EDITORIAL } from "../src/foundation-level-eleven-editorial";
import { FOUNDATION_LEVEL_TWELVE_EDITORIAL } from "../src/foundation-level-twelve-editorial";

it("covers the exact starter syllabus with substantive RU/EN hints and kanji-only additions", () => {
  const starter = buildStarterCourseSeed();
  expect(STARTER_LESSON_EDITORIAL.entries.map(({ itemKey }) => itemKey)).toEqual(
    starter.items.map(({ key }) => key),
  );
  let pairs = 0;
  let referencePairs = 0;
  for (const entry of STARTER_LESSON_EDITORIAL.entries) {
    for (const text of Object.values(entry.hints)) {
      expect(text.ru.trim().length).toBeGreaterThan(100);
      expect(text.en.trim().length).toBeGreaterThan(100);
      pairs++;
    }
    if (!entry.referenceMeanings?.length) continue;
    expect(starter.items.find(({ key }) => key === entry.itemKey)?.kind).toBe("KANJI");
    for (const pair of entry.referenceMeanings) {
      expect(pair.ru).not.toBe("");
      expect(pair.en).not.toBe("");
      referencePairs++;
    }
  }
  expect(pairs).toBe(9);
  expect(referencePairs).toBe(2);
});

it("matches all early kanji enhancements to their existing course placement and taught reading", () => {
  const slots = foundationEditorialSlots();
  expect(slots.size).toBe(9);
  for (const { character, reading, itemKey, hints } of FOUNDATION_KANJI_EDITORIAL.entries) {
    expect(slots.get(itemKey)).toMatchObject({ target: { character, kind: "KANJI" }, reading });
    expect(Object.keys(hints).sort()).toEqual(["MEANING", "READING"]);
    for (const text of Object.values(hints)) {
      expect(text.ru.length).toBeGreaterThan(100);
      expect(text.en.length).toBeGreaterThan(100);
    }
  }
});

it("binds the complete first component block and the ten kanji to registered course slots", () => {
  const slots = foundationBasicsEditorialSlots();
  expect(slots.size).toBe(36);
  const components = [...slots.values()].filter(({ target }) => target.kind === "COMPONENT");
  expect(components.map(({ levelNumber }) => levelNumber)).toEqual(Array(26).fill(1));
  expect(components.map(({ sortOrder }) => sortOrder)).toEqual(
    Array.from({ length: 26 }, (_, index) => index + 1),
  );
  let explanations = 0;
  let referencePairs = 0;
  for (const entry of FOUNDATION_BASICS_EDITORIAL.entries) {
    const slot = slots.get(entry.itemKey);
    if (entry.kind === "KANJI") {
      expect(slot).toMatchObject({
        target: { character: entry.character },
        reading: entry.reading,
      });
      referencePairs += entry.referenceMeanings?.length ?? 0;
    } else {
      expect(slot).toMatchObject({ target: { symbol: entry.symbol } });
      expect(entry.referenceMeanings).toBeUndefined();
    }
    for (const text of Object.values(entry.hints)) {
      expect(text.ru.trim().length).toBeGreaterThan(100);
      expect(text.en.trim().length).toBeGreaterThan(100);
      explanations++;
    }
  }
  expect(explanations).toBe(46);
  expect(referencePairs).toBe(5);
});

it("binds the next 37 components and 13 kanji to exact curriculum slots", () => {
  const { entries, version } = FOUNDATION_COMPONENTS_EDITORIAL;
  const slots = registeredMainEditorialSlots(entries);
  expect(slots.size).toBe(50);
  const components = entries.filter((entry) => entry.kind === "COMPONENT");
  expect(components).toHaveLength(37);
  components.forEach((entry, index) => {
    expect(slots.get(entry.itemKey)).toEqual({
      levelNumber: 1,
      sortOrder: 27 + index,
      target: { kind: "COMPONENT", symbol: entry.symbol },
    });
    expect(entry.referenceMeanings).toBeUndefined();
  });
  const kanji = entries.filter((entry) => entry.kind === "KANJI");
  expect(kanji).toHaveLength(13);
  kanji.forEach((entry, index) => {
    expect(slots.get(entry.itemKey)).toEqual({
      levelNumber: 2,
      sortOrder: 8 + index,
      target: { kind: "KANJI", character: entry.character },
      reading: entry.reading,
    });
    expect(Object.keys(entry.hints).sort()).toEqual(["MEANING", "READING"]);
  });
  for (const entry of entries) {
    for (const text of Object.values(entry.hints)) {
      expect(text.ru.trim().length).toBeGreaterThan(85);
      expect(text.en.trim().length).toBeGreaterThan(85);
    }
  }
  const [head] = components;
  expect(() =>
    registeredMainEditorialSlots([{ ...head!, sourceBatchId: "task-118-foundation-kanji-01" }]),
  ).toThrow(/does not match its source batch/u);
  expect(resolveEditorialBatch(`publish-lesson-editorial-${version}`)).toBe(
    "foundation-components",
  );
});

it("completes the registered level-one components and level-two kanji without repeating slots", () => {
  const { entries, version } = FOUNDATION_COMPLETION_EDITORIAL;
  const slots = registeredMainEditorialSlots(entries);
  const components = entries.filter((entry) => entry.kind === "COMPONENT");
  const kanji = entries.filter((entry) => entry.kind === "KANJI");
  expect(slots.size).toBe(66);
  expect(components).toHaveLength(47);
  expect(kanji).toHaveLength(19);
  for (const [index, entry] of components.entries()) {
    expect(slots.get(entry.itemKey)).toEqual({
      levelNumber: 1,
      sortOrder: 64 + index,
      target: { kind: "COMPONENT", symbol: entry.symbol },
    });
  }
  for (const [index, entry] of kanji.entries()) {
    expect(slots.get(entry.itemKey)).toEqual({
      levelNumber: 2,
      sortOrder: 22 + index,
      reading: entry.reading,
      target: { kind: "KANJI", character: entry.character },
    });
    expect(Object.keys(entry.hints).sort()).toEqual(["MEANING", "READING"]);
  }
  for (const entry of entries) {
    for (const text of Object.values(entry.hints)) {
      expect(text.ru.trim().length).toBeGreaterThan(85);
      expect(text.en.trim().length).toBeGreaterThan(85);
    }
  }
  const previous = [
    ...foundationBasicsEditorialSlots().values(),
    ...foundationEditorialSlots().values(),
    ...registeredMainEditorialSlots(FOUNDATION_COMPONENTS_EDITORIAL.entries).values(),
  ];
  const all = [...previous, ...slots.values()];
  expect(
    all.filter(({ levelNumber }) => levelNumber === 1).map(({ sortOrder }) => sortOrder),
  ).toEqual(Array.from({ length: 110 }, (_, index) => index + 1));
  const levelTwo = all
    .filter(({ levelNumber }) => levelNumber === 2)
    .map(({ sortOrder }) => sortOrder);
  expect([...levelTwo, 21].sort((a, b) => a - b)).toEqual(
    Array.from({ length: 40 }, (_, index) => index + 1),
  );
  expect(STARTER_LESSON_EDITORIAL.entries.some(({ itemKey }) => itemKey === "kanji-one")).toBe(
    true,
  );
  expect(resolveEditorialBatch(`publish-lesson-editorial-${version}`)).toBe(
    "foundation-completion",
  );
});

it.each([
  {
    batch: "foundation-level-three",
    release: FOUNDATION_LEVEL_THREE_EDITORIAL,
    length: 40,
    start: 1,
    level: 3,
    skipped: [1, 2, 3, 4, 5, 13],
  },
  {
    batch: "foundation-level-four",
    release: FOUNDATION_LEVEL_FOUR_EDITORIAL,
    length: 41,
    start: 1,
    level: 4,
    skipped: [1, 2, 3, 4, 5, 6, 13],
  },
  {
    batch: "foundation-level-five",
    release: FOUNDATION_LEVEL_FIVE_EDITORIAL,
    length: 42,
    start: 81,
    level: 5,
    skipped: [96, 97],
  },
  {
    batch: "foundation-level-six",
    release: FOUNDATION_LEVEL_SIX_EDITORIAL,
    start: 60,
    length: 54,
    level: 6,
    skipped: Array.from({ length: 14 }, (_, index) => 98 + index),
  },
  {
    batch: "foundation-level-seven",
    release: FOUNDATION_LEVEL_SEVEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 7,
    skipped: [],
  },
  {
    batch: "foundation-level-eight",
    release: FOUNDATION_LEVEL_EIGHT_EDITORIAL,
    start: 15,
    length: 54,
    level: 8,
    skipped: Array.from({ length: 14 }, (_, index) => 16 + index),
  },
  {
    batch: "foundation-level-nine",
    release: FOUNDATION_LEVEL_NINE_EDITORIAL,
    start: 1,
    length: 40,
    level: 9,
    skipped: [],
  },
  {
    batch: "foundation-level-ten",
    release: FOUNDATION_LEVEL_TEN_EDITORIAL,
    start: 46,
    length: 40,
    level: 10,
    skipped: [],
  },
  {
    batch: "foundation-level-eleven",
    release: FOUNDATION_LEVEL_ELEVEN_EDITORIAL,
    start: 1,
    length: 41,
    level: 11,
    skipped: [4],
  },
  {
    batch: "foundation-level-twelve",
    release: FOUNDATION_LEVEL_TWELVE_EDITORIAL,
    start: 24,
    length: 49,
    level: 12,
    skipped: Array.from({ length: 9 }, (_, index) => 60 + index),
  },
  {
    batch: "foundation-level-thirteen",
    release: FOUNDATION_LEVEL_THIRTEEN_EDITORIAL,
    start: 6,
    length: 40,
    level: 13,
    skipped: [],
  },
  {
    batch: "foundation-level-fourteen",
    release: FOUNDATION_LEVEL_FOURTEEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 14,
    skipped: [],
  },
  {
    batch: "foundation-level-fifteen",
    release: FOUNDATION_LEVEL_FIFTEEN_EDITORIAL,
    start: 28,
    length: 50,
    level: 15,
    skipped: Array.from({ length: 10 }, (_, index) => 52 + index),
  },
  {
    batch: "foundation-level-sixteen",
    release: FOUNDATION_LEVEL_SIXTEEN_EDITORIAL,
    start: 42,
    length: 40,
    level: 16,
    skipped: [],
  },
  {
    batch: "foundation-level-seventeen",
    release: FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 17,
    skipped: [],
  },
  {
    batch: "foundation-level-eighteen",
    release: FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 18,
    skipped: [],
  },
  {
    batch: "foundation-level-nineteen",
    release: FOUNDATION_LEVEL_NINETEEN_EDITORIAL,
    start: 1,
    length: 73,
    level: 19,
    skipped: Array.from({ length: 33 }, (_, index) => 2 + index),
  },
  {
    batch: "foundation-level-twenty",
    release: FOUNDATION_LEVEL_TWENTY_EDITORIAL,
    start: 1,
    length: 40,
    level: 20,
    skipped: [],
  },
  {
    batch: "foundation-level-twenty-one",
    release: FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL,
    start: 30,
    length: 75,
    level: 21,
    skipped: Array.from({ length: 35 }, (_, index) => 39 + index),
  },
  {
    batch: "foundation-level-twenty-two",
    release: FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL,
    start: 11,
    length: 49,
    level: 22,
    skipped: Array.from({ length: 9 }, (_, index) => 33 + index),
  },
  {
    batch: "foundation-level-twenty-three",
    release: FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL,
    start: 1,
    length: 43,
    level: 23,
    skipped: [31, 32, 33],
  },
  {
    batch: "foundation-level-twenty-four",
    release: FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL,
    start: 44,
    length: 87,
    level: 24,
    skipped: Array.from({ length: 47 }, (_, index) => 76 + index),
  },
  {
    batch: "foundation-level-twenty-five",
    release: FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL,
    start: 11,
    length: 40,
    level: 25,
    skipped: [],
  },
  {
    batch: "foundation-level-twenty-six",
    release: FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL,
    start: 1,
    length: 60,
    level: 26,
    skipped: Array.from({ length: 20 }, (_, index) => 34 + index),
  },
  {
    batch: "foundation-level-twenty-seven",
    release: FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL,
    start: 221,
    length: 40,
    level: 27,
    skipped: [],
  },
  {
    batch: "foundation-level-twenty-eight",
    release: FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL,
    start: 1,
    length: 60,
    level: 28,
    skipped: Array.from({ length: 20 }, (_, index) => 38 + index),
  },
  {
    batch: "foundation-level-twenty-nine",
    release: FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL,
    start: 1,
    length: 58,
    level: 29,
    skipped: Array.from({ length: 18 }, (_, index) => 26 + index),
  },
  {
    batch: "foundation-level-thirty",
    release: FOUNDATION_LEVEL_THIRTY_EDITORIAL,
    start: 278,
    length: 40,
    level: 30,
    skipped: [],
  },
  {
    batch: "foundation-level-thirty-one",
    release: FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL,
    start: 8,
    length: 40,
    level: 31,
    skipped: [],
  },
  {
    batch: "foundation-level-thirty-two",
    release: FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL,
    start: 1,
    length: 40,
    level: 32,
    skipped: [],
  },
  {
    batch: "foundation-level-thirty-three",
    release: FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL,
    start: 160,
    length: 153,
    level: 33,
    skipped: [
      ...Array.from({ length: 33 }, (_, index) => 163 + index),
      ...Array.from({ length: 41 }, (_, index) => 202 + index),
      ...Array.from({ length: 39 }, (_, index) => 253 + index),
    ],
  },
  {
    batch: "foundation-level-thirty-four",
    release: FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL,
    start: 64,
    length: 50,
    level: 34,
    skipped: Array.from({ length: 10 }, (_, index) => 90 + index),
  },
  {
    batch: "foundation-level-thirty-five",
    release: FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL,
    start: 1,
    length: 53,
    level: 35,
    skipped: [],
  },
  {
    batch: "foundation-level-thirty-six",
    release: FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL,
    start: 1,
    length: 53,
    level: 36,
    skipped: [],
  },
  {
    batch: "foundation-level-thirty-seven",
    release: FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL,
    start: 81,
    length: 62,
    level: 37,
    skipped: Array.from({ length: 22 }, (_, index) => 92 + index),
  },
  {
    batch: "foundation-level-thirty-eight",
    release: FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL,
    start: 111,
    length: 104,
    level: 38,
    skipped: Array.from({ length: 64 }, (_, index) => 134 + index),
  },
  {
    batch: "foundation-level-thirty-nine",
    release: FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL,
    start: 29,
    length: 93,
    level: 39,
    skipped: Array.from({ length: 53 }, (_, index) => 51 + index),
  },
  {
    batch: "foundation-level-forty",
    release: FOUNDATION_LEVEL_FORTY_EDITORIAL,
    start: 36,
    length: 61,
    level: 40,
    skipped: Array.from({ length: 21 }, (_, index) => 70 + index),
  },
  {
    batch: "foundation-level-forty-one",
    release: FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL,
    start: 40,
    length: 71,
    level: 41,
    skipped: Array.from({ length: 31 }, (_, index) => 76 + index),
  },
  {
    batch: "foundation-level-forty-two",
    release: FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL,
    start: 59,
    length: 40,
    level: 42,
    skipped: [],
  },
  {
    batch: "foundation-level-forty-three",
    release: FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL,
    start: 1,
    length: 92,
    level: 43,
    skipped: Array.from({ length: 52 }, (_, index) => 7 + index),
  },
  {
    batch: "foundation-level-forty-four",
    release: FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL,
    start: 9,
    length: 87,
    level: 44,
    skipped: Array.from({ length: 47 }, (_, index) => 30 + index),
  },
  {
    batch: "foundation-level-forty-five",
    release: FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL,
    start: 25,
    length: 40,
    level: 45,
    skipped: [],
  },
  {
    batch: "foundation-level-forty-six",
    release: FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL,
    start: 1,
    length: 40,
    level: 46,
    skipped: [],
  },
  {
    batch: "foundation-level-forty-seven",
    release: FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 47,
    skipped: [],
  },
  {
    batch: "foundation-level-forty-eight",
    release: FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL,
    start: 1,
    length: 40,
    level: 48,
    skipped: [],
  },
  {
    batch: "foundation-level-forty-nine",
    release: FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL,
    start: 1,
    length: 40,
    level: 49,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty",
    release: FOUNDATION_LEVEL_FIFTY_EDITORIAL,
    start: 41,
    length: 40,
    level: 50,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-one",
    release: FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL,
    start: 1,
    length: 40,
    level: 51,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-two",
    release: FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL,
    start: 1,
    length: 40,
    level: 52,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-three",
    release: FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL,
    start: 1,
    length: 80,
    level: 53,
    skipped: Array.from({ length: 40 }, (_, index) => 8 + index),
  },
  {
    batch: "foundation-level-fifty-four",
    release: FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL,
    start: 8,
    length: 40,
    level: 54,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-five",
    release: FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL,
    start: 1,
    length: 40,
    level: 55,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-six",
    release: FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL,
    start: 1,
    length: 40,
    level: 56,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-seven",
    release: FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL,
    start: 1,
    length: 40,
    level: 57,
    skipped: [],
  },
  {
    batch: "foundation-level-fifty-eight",
    release: FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL,
    start: 1,
    length: 33,
    level: 58,
    skipped: [],
  },
])(
  "covers the remaining level-$level kanji",
  ({ batch, release, length, start, level, skipped }) => {
    const { entries, version } = release;
    const slots = registeredMainEditorialSlots(entries);
    const excluded = new Set<number>(skipped);
    const expected = Array.from({ length }, (_, index) => start + index).filter(
      (position) => !excluded.has(position),
    );
    expect(slots.size).toBe(expected.length);
    expect(entries.map(({ itemKey }) => slots.get(itemKey)?.sortOrder)).toEqual(expected);
    for (const entry of entries) {
      expect(entry.kind).toBe("KANJI");
      expect(slots.get(entry.itemKey)?.levelNumber).toBe(level);
      expect(Object.keys(entry.hints).sort()).toEqual(["MEANING", "READING"]);
      for (const pair of Object.values(entry.hints)) {
        expect(pair.ru.trim().length).toBeGreaterThan(85);
        expect(pair.en.trim().length).toBeGreaterThan(85);
      }
    }
    expect(resolveEditorialBatch(`publish-lesson-editorial-${version}`)).toBe(batch);
  },
);

const reviewedMainReleases = [
  FOUNDATION_COMPONENTS_EDITORIAL,
  FOUNDATION_COMPLETION_EDITORIAL,
  FOUNDATION_LEVEL_THREE_EDITORIAL,
  FOUNDATION_LEVEL_FOUR_EDITORIAL,
  FOUNDATION_LEVEL_FIVE_EDITORIAL,
  FOUNDATION_LEVEL_SIX_EDITORIAL,
  FOUNDATION_LEVEL_SEVEN_EDITORIAL,
  FOUNDATION_LEVEL_EIGHT_EDITORIAL,
  FOUNDATION_LEVEL_NINE_EDITORIAL,
  FOUNDATION_LEVEL_TEN_EDITORIAL,
  FOUNDATION_LEVEL_ELEVEN_EDITORIAL,
  FOUNDATION_LEVEL_TWELVE_EDITORIAL,
  FOUNDATION_LEVEL_THIRTEEN_EDITORIAL,
  FOUNDATION_LEVEL_FOURTEEN_EDITORIAL,
  FOUNDATION_LEVEL_FIFTEEN_EDITORIAL,
  FOUNDATION_LEVEL_SIXTEEN_EDITORIAL,
  FOUNDATION_LEVEL_SEVENTEEN_EDITORIAL,
  FOUNDATION_LEVEL_EIGHTEEN_EDITORIAL,
  FOUNDATION_LEVEL_NINETEEN_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_ONE_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_TWO_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_THREE_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_FOUR_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_FIVE_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_SIX_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_SEVEN_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_EIGHT_EDITORIAL,
  FOUNDATION_LEVEL_TWENTY_NINE_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_ONE_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_TWO_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_THREE_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_FOUR_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_FIVE_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_SIX_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_SEVEN_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_EIGHT_EDITORIAL,
  FOUNDATION_LEVEL_THIRTY_NINE_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_ONE_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_TWO_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_THREE_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_FOUR_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_FIVE_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_SIX_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_SEVEN_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_EIGHT_EDITORIAL,
  FOUNDATION_LEVEL_FORTY_NINE_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_ONE_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_TWO_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_THREE_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_FOUR_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_FIVE_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_SIX_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_SEVEN_EDITORIAL,
  FOUNDATION_LEVEL_FIFTY_EIGHT_EDITORIAL,
] as const;

it("covers every kanji in the main course without duplicate notes", () => {
  const starterSlots = buildStarterCourseSeed().items;
  const covered = [
    ...STARTER_LESSON_EDITORIAL.entries.flatMap(({ itemKey }) => {
      const target = starterSlots.find(({ key }) => key === itemKey)?.target;
      return target?.kind === "KANJI" ? [target.character] : [];
    }),
    ...FOUNDATION_KANJI_EDITORIAL.entries.map(({ character }) => character),
    ...FOUNDATION_BASICS_EDITORIAL.entries.flatMap((entry) =>
      entry.kind === "KANJI" ? [entry.character] : [],
    ),
    ...reviewedMainReleases.flatMap(({ entries }) =>
      entries.flatMap((entry) => (entry.kind === "KANJI" ? [entry.character] : [])),
    ),
  ];
  const expected = buildMainCourseContentBatches()
    .flatMap(({ kanji }) => kanji)
    .map(({ character }) => character);
  expect(covered.sort()).toEqual(expected.sort());
});

it("keeps Russian and English on their own sides of each new editorial pair", () => {
  for (const { entries } of reviewedMainReleases) {
    for (const entry of entries) {
      for (const pair of [...Object.values(entry.hints), ...(entry.referenceMeanings ?? [])]) {
        expect(pair.ru, entry.itemKey).toMatch(/\p{Script=Cyrillic}/u);
        expect(pair.en, entry.itemKey).toMatch(/\p{Script=Latin}/u);
        expect(pair.en, entry.itemKey).not.toMatch(/\p{Script=Cyrillic}/u);
      }
    }
  }
});

it("selects only registered editorial names and exact immutable release tags", () => {
  expect(resolveEditorialBatch("starter")).toBe("starter");
  expect(resolveEditorialBatch("foundation-basics")).toBe("foundation-basics");
  expect(
    resolveEditorialBatch(`publish-lesson-editorial-${FOUNDATION_BASICS_EDITORIAL.version}`),
  ).toBe("foundation-basics");
  expect(resolveEditorialBatch("publish-lesson-editorial-latest")).toBeUndefined();
  expect(
    resolveEditorialBatch("publish-lesson-editorial-foundation-basics-editorial-02"),
  ).toBeUndefined();
  const tag = `publish-lesson-editorial-${FOUNDATION_BASICS_EDITORIAL.version}`;
  expect(resolveEditorialBatch(`${tag}-attempt-2`)).toBe("foundation-basics");
  expect(resolveEditorialBatch(`${tag}-attempt-20`)).toBeUndefined();
});

it("retries only a bounded read-only connection failure, never apply or a validation error", () => {
  expect(shouldRetryEditorialPlan("plan", 1, { errorCode: "P1001" })).toBe(true);
  expect(shouldRetryEditorialPlan("plan", 2, { code: "P1001" })).toBe(true);
  expect(shouldRetryEditorialPlan("plan", 3, { code: "P1001" })).toBe(false);
  expect(shouldRetryEditorialPlan("apply", 1, { code: "P1001" })).toBe(false);
  expect(shouldRetryEditorialPlan("plan", 1, new Error("Course slot mismatch"))).toBe(false);
});

const databaseUrl = process.env.INTEGRATION_DATABASE_URL;
describe.skipIf(databaseUrl === undefined)("starter editorial on seeded PostgreSQL", () => {
  it("plans without writes, publishes additively and leaves assessment untouched on repeated apply", async () => {
    const db = new PrismaClient({ datasourceUrl: databaseUrl });
    try {
      const slots = await db.courseLevelItem.findMany({
        where: { courseLevel: { course: { slug: "starter-demo" } } },
        select: { id: true, learningItemId: true },
        orderBy: { id: "asc" },
      });
      const ids = slots.map(({ learningItemId }) => learningItemId);
      expect(ids).toHaveLength(7);
      const where = { learningItemId: { in: ids } };
      const assessment = () =>
        db.learningCard.findMany({
          where,
          include: {
            answers: { orderBy: { id: "asc" } },
            blockedAnswers: { orderBy: { id: "asc" } },
          },
          orderBy: { id: "asc" },
        });
      const originalAssessment = await assessment();
      const originalHintCount = await db.hint.count({ where });
      const plan = await applyStarterLessonEditorial(db, "plan");
      expect(plan).toMatchObject({
        matchedMaterials: 7,
        newHints: 18,
        newReferenceMeanings: 4,
        alreadyApplied: false,
      });
      expect(await db.hint.count({ where })).toBe(originalHintCount);
      expect(await applyStarterLessonEditorial(db, "apply")).toEqual(plan);
      expect(await db.hint.count({ where })).toBe(originalHintCount + 18);
      expect(await assessment()).toEqual(originalAssessment);
      expect(await applyStarterLessonEditorial(db, "apply")).toMatchObject({
        matchedMaterials: 7,
        newHints: 0,
        newReferenceMeanings: 0,
        alreadyApplied: true,
      });
      expect(await db.hint.count({ where })).toBe(originalHintCount + 18);
      const references = STARTER_LESSON_EDITORIAL.entries.flatMap((entry) =>
        (entry.referenceMeanings ?? []).flatMap(({ ru, en }) => [ru, en]),
      );
      expect(
        await db.kanjiMeaning.count({
          where: { meaning: { in: references }, isPrimary: false, sourceKind: "PROJECT_AUTHORED" },
        }),
      ).toBe(4);
    } finally {
      await db.$disconnect();
    }
  });
});
