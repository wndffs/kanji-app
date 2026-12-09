import type { Prisma } from "@prisma/client";

export type WordEditorialBinding = {
  readonly itemKey: string;
  readonly learningItemId: string;
  readonly targetId: string;
  readonly expression: string;
  readonly reading: string;
  readonly primaryReading: string;
  readonly jmdictEntryId?: string;
};

export async function assertPublishedWordEditorialBindings(
  db: Pick<Prisma.TransactionClient, "word" | "learningAnswer">,
  bindings: readonly WordEditorialBinding[],
) {
  if (bindings.length === 0) return;

  const words = await db.word.findMany({
    where: { id: { in: bindings.map(({ targetId }) => targetId) } },
    select: { id: true, expression: true, reading: true, jmdictEntryId: true },
  });
  const byId = new Map(words.map((word) => [word.id, word]));
  for (const { itemKey, targetId, expression, reading, jmdictEntryId } of bindings) {
    const word = byId.get(targetId);
    if (word?.expression !== expression || word.reading !== reading) {
      throw new Error(`Editorial target no longer matches its course slot: ${itemKey}.`);
    }
    if (jmdictEntryId !== undefined && word.jmdictEntryId !== jmdictEntryId) {
      throw new Error(`Editorial target no longer has the expected dictionary source: ${itemKey}.`);
    }
  }

  const rows = await db.learningAnswer.findMany({
    where: {
      learningCard: {
        learningItemId: { in: bindings.map(({ learningItemId }) => learningItemId) },
        answerType: "READING",
        promptType: "READING",
      },
      isPrimary: true,
    },
    select: { normalizedText: true, learningCard: { select: { learningItemId: true } } },
  });
  const key = (itemId: string, reading: string) => `${itemId}:${reading}`;
  const primaryReadings = new Set(
    rows.map(({ learningCard, normalizedText }) =>
      key(learningCard.learningItemId, normalizedText),
    ),
  );
  for (const { itemKey, learningItemId, primaryReading } of bindings) {
    if (!primaryReadings.has(key(learningItemId, primaryReading))) {
      throw new Error(`Editorial target no longer teaches the expected reading: ${itemKey}.`);
    }
  }
}
