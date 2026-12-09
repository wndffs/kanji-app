import { validateAnswer } from "@kanji-srs/japanese";
import type { Prisma } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";

import { buildCuratedMeaningBlocks } from "../src/curated-meaning-blocks";
import { buildMainCourseContentBatches } from "../src/main-course-content";
import {
  MAIN_COURSE_MEANING_GUARD_EDITORIAL,
  planEditorialMeaningBlocks,
  planPublishedMeaningBlocks,
} from "../src/main-course-meaning-guard-editorial";

describe("reviewed kanji meaning guards", () => {
  const { entries } = MAIN_COURSE_MEANING_GUARD_EDITORIAL;

  it("blocks only the reproduced mistakes and preserves exact and plausible typo answers", () => {
    const curriculum = buildMainCourseContentBatches().flatMap(({ kanji }) => kanji);
    expect(entries).toHaveLength(17);
    expect(new Set(entries.map(({ itemKey }) => itemKey)).size).toBe(entries.length);
    expect(entries.flatMap(({ meaningBlocks }) => meaningBlocks)).toHaveLength(21);
    for (const entry of entries) {
      if (entry.kind !== "KANJI") throw new Error("Expected a kanji guard.");
      const target = curriculum.find(({ character }) => character === entry.character);
      expect(target?.reading.primary).toBe(entry.reading);
      if (!target) throw new Error("Missing registered kanji.");

      const acceptedAnswers = [...target.meanings.ru.accepted, ...target.meanings.en.accepted];
      const currentBlocks = buildCuratedMeaningBlocks(target.meanings).map(({ text }) => text);
      const planned = planEditorialMeaningBlocks(entry, acceptedAnswers, currentBlocks);
      expect(planned, entry.itemKey).toHaveLength(entry.meaningBlocks.length);
      const blockedAnswers = [...currentBlocks, ...planned.map(({ text }) => text)];
      const check = (answer: string, blocks: readonly string[]) =>
        validateAnswer({ answerKind: "meaning", answer, acceptedAnswers, blockedAnswers: blocks });
      for (const { text } of planned) {
        expect(check(text, currentBlocks), entry.itemKey).toMatchObject({ result: "typo" });
        expect(check(text, blockedAnswers), entry.itemKey).toMatchObject({ result: "blocked" });
      }
      for (const answer of acceptedAnswers) {
        expect(check(answer, blockedAnswers), entry.itemKey).toMatchObject({ result: "correct" });
      }
      const typoControls = acceptedAnswers
        .map((answer) => answer + answer.at(-1))
        .filter((answer) => check(answer, currentBlocks).result === "typo");
      expect(typoControls.length, entry.itemKey).toBeGreaterThan(0);
      for (const answer of typoControls) {
        expect(check(answer, blockedAnswers), entry.itemKey).toMatchObject({ result: "typo" });
      }
      expect(planEditorialMeaningBlocks(entry, acceptedAnswers, blockedAnswers)).toEqual([]);
    }
  });

  it("stops on an exact accepted answer even when an existing block would mask it", () => {
    const entry = entries[0]!;
    expect(() => planEditorialMeaningBlocks(entry, ["Согревать!"], ["согревать"])).toThrow(
      "conflicts with an accepted answer",
    );
    expect(() => planEditorialMeaningBlocks(entry, ["прибывать"], [])).toThrow(
      "no longer reproduces a typo",
    );
  });

  it("rejects duplicate or multi-answer labels rather than applying a broader block", () => {
    const entry = entries[0]!;
    const first = entry.meaningBlocks[0]!;
    for (const text of ["СОГРЕВАТЬ!", "согревать, созревать", ""]) {
      expect(() =>
        planEditorialMeaningBlocks(
          { ...entry, meaningBlocks: [first, { ...first, text }] },
          ["созревать"],
          ["согревать"],
        ),
      ).toThrow("Invalid editorial meaning block");
    }
  });

  it("plans only the exact existing review meaning card and refuses ambiguous matches", async () => {
    const entry = entries[0]!;
    const liveCard = {
      id: "meaning-card",
      learningItemId: "kanji-item",
      answers: [{ text: "созревать" }],
      blockedAnswers: [],
    };
    const findMany = vi.fn().mockResolvedValue([liveCard]);
    const db = { learningCard: { findMany } } as unknown as Pick<
      Prisma.TransactionClient,
      "learningCard"
    >;
    const targets = [{ ...entry, learningItemId: liveCard.learningItemId }];
    await expect(planPublishedMeaningBlocks(db, targets)).resolves.toEqual([
      expect.objectContaining({
        learningCardId: liveCard.id,
        normalizedText: "согревать",
        sourceKind: "PROJECT_AUTHORED",
      }),
    ]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          learningItemId: { in: [liveCard.learningItemId] },
          cardType: "REVIEW",
          promptType: "MEANING",
          answerType: "MEANING",
          locale: "ru-RU",
        },
      }),
    );
    for (const result of [[], [liveCard, { ...liveCard, id: "another-card" }]]) {
      findMany.mockResolvedValueOnce(result);
      await expect(planPublishedMeaningBlocks(db, targets)).rejects.toThrow(
        "requires one existing review card",
      );
    }
    await expect(planPublishedMeaningBlocks(db, [...targets, ...targets])).rejects.toThrow(
      "Duplicate editorial meaning block target",
    );
  });
});
