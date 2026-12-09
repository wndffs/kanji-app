import { normalizeMeaning, validateAnswer, type MeaningLocale } from "@kanji-srs/japanese";
import { describe, expect, it, vi } from "vitest";

import { buildCuratedMeaningBlocks } from "../src/curated-meaning-blocks";
import {
  MAIN_COURSE_EXACT_WORD_MEANINGS,
  MAIN_COURSE_EXACT_WORD_MEANINGS_FOLLOWUP,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FIVE,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FOUR,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVELS_TWENTY_TWO_TWENTY_THREE,
} from "../src/main-course-exact-word-meanings";
import { buildMainCourseWordBatches } from "../src/main-course-word-content";
import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";
import {
  planExactMeaningAliases,
  planPublishedExactMeaningAliases,
} from "../src/published-exact-meaning-aliases";

function answer(text: string, locale: MeaningLocale = "en-US", isPrimary = false) {
  return {
    text,
    locale,
    normalizedText: normalizeMeaning(text, locale),
    isPrimary,
    exactOnly: false,
    sourceKind: "PROJECT_AUTHORED" as const,
  };
}

const example = {
  itemKey: "word:復興:ふっこう",
  exactMeaningAliases: [
    { text: "rebuilding", locale: "en-US" as const, reason: "Reconstruction." },
  ],
};
const primary = answer("reconstruction", "en-US", true);

describe("editorially reviewed exact meanings", () => {
  it.each([
    { ...MAIN_COURSE_EXACT_WORD_MEANINGS, materialCount: 23, aliasCount: 33 },
    { ...MAIN_COURSE_EXACT_WORD_MEANINGS_FOLLOWUP, materialCount: 42, aliasCount: 65 },
    {
      ...MAIN_COURSE_EXACT_WORD_MEANINGS_LEVELS_TWENTY_TWO_TWENTY_THREE,
      materialCount: 12,
      aliasCount: 17,
    },
    { ...MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FOUR, materialCount: 13, aliasCount: 17 },
    { ...MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FIVE, materialCount: 13, aliasCount: 24 },
  ])(
    "$version adds exact aliases without widening fuzzy acceptance",
    ({ entries, materialCount, aliasCount }) => {
      expect(registeredMainWordEditorialSlots(entries).size).toBe(materialCount);
      expect(entries.flatMap(({ exactMeaningAliases }) => exactMeaningAliases ?? [])).toHaveLength(
        aliasCount,
      );
      const words = buildMainCourseWordBatches().flatMap(({ words }) => words);
      for (const entry of entries) {
        if (!entry.exactMeaningAliases) throw new Error(`Missing aliases for ${entry.itemKey}.`);
        const word = words.find(
          (w) => w.expression === entry.expression && w.reading === entry.reading,
        );
        if (!word) throw new Error(`Missing course word: ${entry.itemKey}.`);
        const base = [
          ...word.meanings.ru.accepted.map((s) =>
            answer(s, "ru-RU", s === word.meanings.ru.primary),
          ),
          ...word.meanings.en.accepted.map((s) =>
            answer(s, "en-US", s === word.meanings.en.primary),
          ),
        ];
        const blockedAnswers = buildCuratedMeaningBlocks(word.meanings).map(({ text }) => text);
        const target = { ...entry, exactMeaningAliases: entry.exactMeaningAliases };
        const rows = planExactMeaningAliases(target, base, blockedAnswers);
        expect(rows, entry.itemKey).toHaveLength(entry.exactMeaningAliases.length);
        const acceptedAnswers = base.map(({ text }) => text);
        const aliases = rows.map(({ text }) => text);
        const check = (text: string, exactOnlyMeaningAnswers: readonly string[] = []) =>
          validateAnswer({
            answerKind: "meaning",
            answer: text,
            acceptedAnswers,
            exactOnlyMeaningAnswers,
            blockedAnswers,
          }).result;
        for (const text of aliases) {
          expect(check(text), entry.itemKey).not.toBe("correct");
          expect(check(text, aliases), entry.itemKey).toBe("correct");
          const near = text + text.at(-1);
          expect(check(near, aliases), entry.itemKey).toBe(check(near));
        }
        for (const text of [...acceptedAnswers, ...blockedAnswers]) {
          expect(check(text, aliases), entry.itemKey).toBe(check(text));
        }
        expect(planExactMeaningAliases(target, [...base, ...rows], blockedAnswers)).toEqual([]);
      }
    },
  );

  it("rejects collisions with blocked, regular, mis-attributed and duplicate answers", () => {
    expect(() => planExactMeaningAliases(example, [primary], ["Rebuilding!"])).toThrow(
      "matches a blocked answer",
    );
    expect(() => planExactMeaningAliases(example, [primary, answer("Rebuilding")], [])).toThrow(
      "already has a different match",
    );
    const [alias] = planExactMeaningAliases(example, [primary], []);
    expect(() =>
      planExactMeaningAliases(example, [primary, { ...alias!, sourceKind: "IMPORTED" }], []),
    ).toThrow("already has a different match");
    const [entry] = example.exactMeaningAliases;
    for (const text of ["rebuilding", "rebuilding; reconstruction", ""]) {
      expect(() =>
        planExactMeaningAliases(
          {
            ...example,
            exactMeaningAliases: [entry!, { ...entry!, text }],
          },
          [primary],
          [],
        ),
      ).toThrow("Invalid editorial exact meaning alias");
    }
  });

  it("requires exactly one existing review meaning card with a primary label", async () => {
    const target = { ...example, learningItemId: "word-item" };
    const card = {
      id: "card",
      learningItemId: "word-item",
      answers: [primary],
      blockedAnswers: [],
    };
    const findMany = vi.fn().mockResolvedValue([card]);
    const db = { learningCard: { findMany } } as unknown as Parameters<
      typeof planPublishedExactMeaningAliases
    >[0];
    await expect(planPublishedExactMeaningAliases(db, [target])).resolves.toEqual([
      expect.objectContaining({
        text: "rebuilding",
        exactOnly: true,
        isPrimary: false,
        learningCardId: "card",
      }),
    ]);
    for (const cards of [[], [card, card], [{ ...card, answers: [answer("reconstruction")] }]]) {
      findMany.mockResolvedValueOnce(cards);
      await expect(planPublishedExactMeaningAliases(db, [target])).rejects.toThrow(
        "requires one existing review card",
      );
    }
  });
});
