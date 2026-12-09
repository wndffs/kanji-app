import { normalizeJapaneseReading, validateAnswer } from "@kanji-srs/japanese";
import { describe, expect, it, vi } from "vitest";

import { buildMainCourseWordBatches } from "../src/main-course-word-content";
import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";
import {
  MAIN_COURSE_WORD_READING_ALIASES,
  MAIN_COURSE_WORD_READING_ALIASES_LEVELS_TWENTY_TWO_TWENTY_FOUR,
} from "../src/main-course-word-reading-aliases";
import {
  planPublishedWordReadingAliases,
  planWordReadingAliases,
} from "../src/published-word-reading-aliases";

function answer(text: string, isPrimary: boolean) {
  return {
    text,
    normalizedText: normalizeJapaneseReading(text),
    locale: "ru-RU",
    isPrimary,
    exactOnly: false,
    sourceKind: "PROJECT_AUTHORED" as const,
  };
}

const target = { itemKey: "word:行く:いく", primaryReading: "いく", alternatives: ["ゆく"] };
const primary = answer("いく", true);

describe("same-sense editorial reading variants", () => {
  it.each([
    { ...MAIN_COURSE_WORD_READING_ALIASES, materials: 19, aliases: 20 },
    { ...MAIN_COURSE_WORD_READING_ALIASES_LEVELS_TWENTY_TWO_TWENTY_FOUR, materials: 6, aliases: 8 },
  ])(
    "$version adds variants without replacing the primary reading",
    ({ entries, materials, aliases }) => {
      const words = buildMainCourseWordBatches().flatMap(({ words }) => words);
      expect(registeredMainWordEditorialSlots(entries).size).toBe(materials);
      let count = 0;
      for (const entry of entries) {
        const { readingAliases } = entry;
        const word = words.find(
          (w) => w.expression === entry.expression && w.reading === entry.reading,
        );
        if (!word || !readingAliases)
          throw new Error(`Missing course word or variants: ${entry.itemKey}.`);
        expect(word.jmdictEntryId).toBe(readingAliases.jmdictEntryId);
        const current = [
          answer(word.reading, true),
          ...(word.acceptedReadings ?? []).map((s) => answer(s, false)),
        ];
        const target = {
          itemKey: entry.itemKey,
          primaryReading: current[0]!.normalizedText,
          alternatives: readingAliases.alternatives,
        };
        const planned = planWordReadingAliases(target, current, []);
        expect(planned, entry.itemKey).toHaveLength(readingAliases.alternatives.length);
        count += planned.length;
        const updated = [...current, ...planned.map((row) => ({ ...row, exactOnly: false }))];
        expect(updated.filter(({ isPrimary }) => isPrimary).map(({ text }) => text)).toEqual([
          word.reading,
        ]);
        for (const text of [entry.reading, ...readingAliases.alternatives]) {
          expect(
            validateAnswer({
              answerKind: "reading",
              answer: text,
              acceptedAnswers: updated.map((row) => row.text),
            }),
          ).toMatchObject({ result: "correct" });
        }
        expect(planWordReadingAliases(target, updated, [])).toEqual([]);
      }
      expect(count).toBe(aliases);
    },
  );

  it("fails closed on primary identity, invalid kana, duplicates and blocks", () => {
    expect(() => planWordReadingAliases(target, [answer("ゆく", true)], [])).toThrow(
      "exact primary",
    );
    for (const alternatives of [["いく"], ["ゆく", "ユク"], ["iku"], ["ゆく/いく"]]) {
      expect(() => planWordReadingAliases({ ...target, alternatives }, [primary], [])).toThrow(
        "Invalid or duplicated",
      );
    }
    expect(() => planWordReadingAliases(target, [primary], ["ユク"])).toThrow("blocked reading");
    expect(() =>
      registeredMainWordEditorialSlots([
        {
          ...MAIN_COURSE_WORD_READING_ALIASES.entries[0]!,
          readingAliases: { jmdictEntryId: "jmdict:42", alternatives: ["せきじつ"] },
        },
      ]),
    ).toThrow("reading source changed");
  });

  it("targets only one review reading card and is read-only during planning", async () => {
    const planTarget = { ...target, learningItemId: "item" };
    const card = {
      id: "reading-card",
      learningItemId: "item",
      answers: [primary],
      blockedAnswers: [],
    };
    const findMany = vi.fn().mockResolvedValue([card]);
    const db = { learningCard: { findMany } } as unknown as Parameters<
      typeof planPublishedWordReadingAliases
    >[0];
    await expect(planPublishedWordReadingAliases(db, [planTarget])).resolves.toEqual([
      expect.objectContaining({
        text: "ゆく",
        learningCardId: "reading-card",
        answerKind: "READING",
        isPrimary: false,
      }),
    ]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          learningItemId: { in: ["item"] },
          cardType: "REVIEW",
          answerType: "READING",
          promptType: "READING",
          locale: "ru-RU",
        },
      }),
    );
    findMany.mockResolvedValueOnce([card, card]);
    await expect(planPublishedWordReadingAliases(db, [planTarget])).rejects.toThrow(
      "one existing review card",
    );
  });
});
