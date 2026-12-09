import { describe, expect, it } from "vitest";

import { resolveEditorialBatch } from "../src/apply-starter-lesson-editorial";
import {
  EARLY_WORD_EDITORIAL_RELEASES,
  MAIN_COURSE_EARLY_WORD_EDITORIAL,
} from "../src/main-course-early-word-editorial";
import { buildMainCourseWordBatches } from "../src/main-course-word-content";
import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";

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
