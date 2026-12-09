import { describe, expect, it } from "vitest";

import { resolveEditorialBatch } from "../src/apply-starter-lesson-editorial";
import {
  EARLY_WORD_EDITORIAL_RELEASES,
  MAIN_COURSE_EARLY_WORD_EDITORIAL,
} from "../src/main-course-early-word-editorial";
import { buildMainCourseWordBatches } from "../src/main-course-word-content";
import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";
import {
  NEXT_WORD_EDITORIAL_RELEASES,
  WORD_EDITORIAL_LEVELS_FIFTEEN_TO_EIGHTEEN,
  WORD_EDITORIAL_LEVELS_NINETEEN_TO_TWENTY,
  WORD_EDITORIAL_LEVELS_TEN_TO_FOURTEEN,
  WORD_EDITORIAL_LEVELS_TWENTY_TWO_TO_TWENTY_THREE,
  WORD_EDITORIAL_LEVEL_TWENTY_FIVE,
  WORD_EDITORIAL_LEVEL_TWENTY_FOUR,
  WORD_EDITORIAL_LEVEL_TWENTY_ONE,
  WORD_EDITORIAL_LEVEL_TWENTY_SIX,
  WORD_EDITORIAL_RELEASES,
  isWordEditorialBatch,
} from "../src/main-course-word-editorial-releases";

describe("reviewed early vocabulary notes", () => {
  const { entries } = MAIN_COURSE_EARLY_WORD_EDITORIAL;

  it("binds all 117 expressions and readings to their original course slots without overlap", () => {
    const expected = buildMainCourseWordBatches()
      .filter(({ levelNumber }) => levelNumber >= 3 && levelNumber <= 5)
      .flatMap(({ levelNumber, words }) => words.map((word) => ({ ...word, levelNumber })))
      .sort((a, b) => a.levelNumber - b.levelNumber || a.sortOrder - b.sortOrder);
    const slots = registeredMainWordEditorialSlots(entries);
    expect(entries).toHaveLength(117);
    expect(
      entries.map(({ itemKey }) => {
        const slot = slots.get(itemKey);
        return [slot?.levelNumber, slot?.sortOrder];
      }),
    ).toEqual(expected.map(({ sortOrder, levelNumber }) => [levelNumber, sortOrder]));
    expect(entries.map(({ expression, reading }) => [expression, reading])).toEqual(
      expected.map(({ expression, reading }) => [expression, reading]),
    );
    const releases = Object.values(EARLY_WORD_EDITORIAL_RELEASES);
    expect(releases.map((release) => release.entries.length)).toEqual([18, 50, 49]);
    expect(releases.flatMap((release) => release.entries)).toEqual(entries);
    expect(new Set(releases.map(({ version }) => version)).size).toBe(releases.length);
    for (const [batch, { version }] of Object.entries(EARLY_WORD_EDITORIAL_RELEASES)) {
      expect(resolveEditorialBatch(`publish-lesson-editorial-${version}`)).toBe(batch);
    }
  });

  it("contains substantive Russian and English texts and shows every taught reading", () => {
    const expected = new Map(
      buildMainCourseWordBatches().flatMap(({ words }) =>
        words.map((word) => [`word:${word.expression}:${word.reading}`, word] as const),
      ),
    );
    for (const entry of entries) {
      expect(entry.referenceMeanings, entry.itemKey).toBeUndefined();
      expect(entry.meaningBlocks, entry.itemKey).toBeUndefined();
      expect(Object.keys(entry.hints).sort()).toEqual(["MEANING", "READING"]);
      for (const { ru, en } of Object.values(entry.hints)) {
        expect(ru.trim().length, entry.itemKey).toBeGreaterThan(85);
        expect(en.trim().length, entry.itemKey).toBeGreaterThan(85);
        expect(ru, entry.itemKey).toMatch(/\p{Script=Cyrillic}/u);
        expect(en, entry.itemKey).toMatch(/\p{Script=Latin}/u);
        expect(en, entry.itemKey).not.toMatch(/\p{Script=Cyrillic}/u);
      }
      const word = expected.get(entry.itemKey);
      if (!word) throw new Error(`Missing course word: ${entry.itemKey}.`);
      for (const reading of [word.reading, ...(word.acceptedReadings ?? [])]) {
        for (const locale of ["ru", "en"] as const) {
          expect(entry.hints.READING?.[locale].replace(/[・\s+]/gu, ""), entry.itemKey).toContain(
            reading,
          );
        }
      }
    }
  });

  it("rejects duplicated, tampered, or unregistered expression and reading pairs", () => {
    const first = entries[0]!;
    expect(() => registeredMainWordEditorialSlots([first, first])).toThrow("Duplicate");
    expect(() => registeredMainWordEditorialSlots([{ ...first, expression: "二" }])).toThrow(
      "mismatched",
    );
    expect(() =>
      registeredMainWordEditorialSlots([{ ...first, reading: "よみ", itemKey: "word:暗に:よみ" }]),
    ).toThrow("exactly one registered course slot");
  });
});

it.each([
  {
    firstLevel: 6,
    lastLevel: 9,
    counts: [30, 33, 26, 46, 8],
    releases: Object.values(NEXT_WORD_EDITORIAL_RELEASES),
  },
  {
    firstLevel: 10,
    lastLevel: 14,
    counts: [142],
    releases: [WORD_EDITORIAL_LEVELS_TEN_TO_FOURTEEN],
  },
  {
    firstLevel: 15,
    lastLevel: 18,
    counts: [185],
    releases: [WORD_EDITORIAL_LEVELS_FIFTEEN_TO_EIGHTEEN],
  },
  {
    firstLevel: 19,
    lastLevel: 20,
    counts: [225],
    releases: [WORD_EDITORIAL_LEVELS_NINETEEN_TO_TWENTY],
  },
  {
    firstLevel: 21,
    lastLevel: 21,
    counts: [160],
    releases: [WORD_EDITORIAL_LEVEL_TWENTY_ONE],
  },
  {
    firstLevel: 22,
    lastLevel: 23,
    counts: [184],
    releases: [WORD_EDITORIAL_LEVELS_TWENTY_TWO_TO_TWENTY_THREE],
  },
  {
    firstLevel: 24,
    lastLevel: 24,
    counts: [169],
    releases: [WORD_EDITORIAL_LEVEL_TWENTY_FOUR],
  },
  {
    firstLevel: 25,
    lastLevel: 25,
    counts: [112],
    releases: [WORD_EDITORIAL_LEVEL_TWENTY_FIVE],
  },
  {
    firstLevel: 26,
    lastLevel: 26,
    counts: [49],
    releases: [WORD_EDITORIAL_LEVEL_TWENTY_SIX],
  },
])(
  "releases levels $firstLevel–$lastLevel in exact, bilingual word selections",
  ({ firstLevel, lastLevel, counts, releases }) => {
    const expected = buildMainCourseWordBatches()
      .filter(({ levelNumber }) => levelNumber >= firstLevel && levelNumber <= lastLevel)
      .flatMap(({ levelNumber, words }) => words.map((word) => ({ ...word, levelNumber })))
      .sort((a, b) => a.levelNumber - b.levelNumber || a.sortOrder - b.sortOrder);
    expect(releases.map(({ content }) => content.entries.length)).toEqual(counts);
    const entries = releases.flatMap(({ content }) => content.entries);
    const slots = registeredMainWordEditorialSlots(entries);
    expect(entries).toHaveLength(expected.length);
    expect(
      entries.map(({ expression, reading, itemKey }) => {
        const slot = slots.get(itemKey);
        return [expression, reading, slot?.levelNumber, slot?.sortOrder];
      }),
    ).toEqual(
      expected.map(({ expression, reading, levelNumber, sortOrder }) => [
        expression,
        reading,
        levelNumber,
        sortOrder,
      ]),
    );
    for (const [index, entry] of entries.entries()) {
      const word = expected[index]!;
      expect(entry.referenceMeanings, entry.itemKey).toBeUndefined();
      expect(entry.meaningBlocks, entry.itemKey).toBeUndefined();
      expect(entry.exactMeaningAliases, entry.itemKey).toBeUndefined();
      expect(entry.readingAliases, entry.itemKey).toBeUndefined();
      if (firstLevel === 26 && entry.itemKey === "word:とび上がる:とびあがる") {
        expect(entry.wordExampleCorrection, entry.itemKey).toBeDefined();
      } else {
        expect(entry.wordExampleCorrection, entry.itemKey).toBeUndefined();
      }
      expect(Object.keys(entry.hints).sort()).toEqual(["MEANING", "READING"]);
      for (const { ru, en } of Object.values(entry.hints)) {
        expect(ru.trim().length, entry.itemKey).toBeGreaterThan(85);
        expect(en.trim().length, entry.itemKey).toBeGreaterThan(85);
        expect(ru, entry.itemKey).toMatch(/\p{Script=Cyrillic}/u);
        expect(en, entry.itemKey).toMatch(/\p{Script=Latin}/u);
        expect(en, entry.itemKey).not.toMatch(/\p{Script=Cyrillic}/u);
      }
      for (const reading of [word.reading, ...(word.acceptedReadings ?? [])]) {
        for (const locale of ["ru", "en"] as const) {
          expect(entry.hints.READING?.[locale].replace(/[・\s+]/gu, ""), entry.itemKey).toContain(
            reading,
          );
        }
      }
    }
  },
);

it("keeps unique selectors for all note releases", () => {
  const versions = Object.values(WORD_EDITORIAL_RELEASES).map(({ content }) => content.version);
  expect(new Set(versions).size).toBe(versions.length);
  for (const [batch, { content }] of Object.entries(WORD_EDITORIAL_RELEASES)) {
    expect(isWordEditorialBatch(batch)).toBe(true);
    expect(resolveEditorialBatch(`publish-lesson-editorial-${content.version}`)).toBe(batch);
  }
  expect(isWordEditorialBatch("main-course-word-meaning-guard")).toBe(false);
  expect(isWordEditorialBatch("constructor")).toBe(false);
});
