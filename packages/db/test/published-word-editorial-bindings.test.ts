import { describe, expect, it, vi } from "vitest";

import {
  assertPublishedWordEditorialBindings,
  type WordEditorialBinding,
} from "../src/published-word-editorial-bindings";

const bindings = [
  {
    itemKey: "word:run:one",
    learningItemId: "item-a",
    targetId: "word-a",
    expression: "run",
    reading: "one",
    primaryReading: "one",
  },
  {
    itemKey: "word:run:two",
    learningItemId: "item-b",
    targetId: "word-b",
    expression: "run",
    reading: "two",
    primaryReading: "two",
  },
] as const satisfies readonly WordEditorialBinding[];

const words = bindings.map(({ targetId, expression, reading }) => ({
  id: targetId,
  expression,
  reading,
}));
const primaryReadings = bindings.map(({ learningItemId, primaryReading }) => ({
  normalizedText: primaryReading,
  learningCard: { learningItemId },
}));

function data(
  wordRows: { id: string; expression: string; reading: string }[] = words,
  answerRows: {
    normalizedText: string;
    learningCard: { learningItemId: string };
  }[] = primaryReadings,
) {
  const word = { findMany: vi.fn().mockResolvedValue(wordRows) };
  const learningAnswer = { findMany: vi.fn().mockResolvedValue(answerRows) };
  const db = { word, learningAnswer } as unknown as Parameters<
    typeof assertPublishedWordEditorialBindings
  >[0];
  return { db, word, learningAnswer };
}

describe("published word editorial bindings", () => {
  it("uses two scoped reads for a release even when homographs occur in different slots", async () => {
    const { db, word, learningAnswer } = data();
    await assertPublishedWordEditorialBindings(db, bindings);
    expect(word.findMany).toHaveBeenCalledExactlyOnceWith({
      where: { id: { in: ["word-a", "word-b"] } },
      select: { id: true, expression: true, reading: true, jmdictEntryId: true },
    });
    expect(learningAnswer.findMany).toHaveBeenCalledExactlyOnceWith({
      where: {
        learningCard: {
          learningItemId: { in: ["item-a", "item-b"] },
          answerType: "READING",
          promptType: "READING",
        },
        isPrimary: true,
      },
      select: { normalizedText: true, learningCard: { select: { learningItemId: true } } },
    });
  });

  it.each([
    [
      ["word-a", "run", "two"],
      ["word-b", "run", "one"],
    ],
    [
      ["word-a", "walk", "one"],
      ["word-b", "run", "two"],
    ],
    [["word-b", "run", "two"]],
  ])("rejects a replaced or missing dictionary identity: %j", async (...rows) => {
    const { db, learningAnswer } = data(
      rows.map(([id, expression, reading]) => ({
        id: id!,
        expression: expression!,
        reading: reading!,
      })),
    );
    await expect(assertPublishedWordEditorialBindings(db, bindings)).rejects.toThrow(
      "no longer matches its course slot: word:run:one",
    );
    expect(learningAnswer.findMany).not.toHaveBeenCalled();
  });

  it("does not accept an unrelated card's primary answer for a homograph", async () => {
    const { db } = data(words, [
      { normalizedText: "two", learningCard: { learningItemId: "item-a" } },
      { normalizedText: "one", learningCard: { learningItemId: "item-b" } },
    ]);
    await expect(assertPublishedWordEditorialBindings(db, bindings)).rejects.toThrow(
      "no longer teaches the expected reading: word:run:one",
    );
  });

  it("does not publish aliases against a replaced JMdict entry", async () => {
    const { db, learningAnswer } = data();
    await expect(
      assertPublishedWordEditorialBindings(db, [{ ...bindings[0], jmdictEntryId: "jmdict:42" }]),
    ).rejects.toThrow("no longer has the expected dictionary source");
    expect(learningAnswer.findMany).not.toHaveBeenCalled();
  });

  it("does not query the word tables for a non-word release", async () => {
    const { db, word, learningAnswer } = data();
    await assertPublishedWordEditorialBindings(db, []);
    expect(word.findMany).not.toHaveBeenCalled();
    expect(learningAnswer.findMany).not.toHaveBeenCalled();
  });
});
