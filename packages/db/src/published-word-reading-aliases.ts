import { normalizeJapaneseReading } from "@kanji-srs/japanese";
import type { Prisma } from "@prisma/client";

import { loadPublishedEditorialReviewCards } from "./published-editorial-review-cards";

type ReadingTarget = {
  readonly learningItemId: string;
  readonly itemKey: string;
  readonly primaryReading: string;
  readonly alternatives: readonly string[];
};
type CurrentAnswers = Awaited<
  ReturnType<typeof loadPublishedEditorialReviewCards>
>[number]["answers"];

export function planWordReadingAliases(
  target: Omit<ReadingTarget, "learningItemId">,
  answers: CurrentAnswers,
  blockedAnswers: readonly string[],
) {
  const primary = answers.filter(({ isPrimary }) => isPrimary);
  if (primary.length !== 1 || primary[0]?.normalizedText !== target.primaryReading) {
    throw new Error(
      `Editorial reading alias requires the exact primary course reading: ${target.itemKey}.`,
    );
  }
  const seen = new Set([target.primaryReading]);
  const blocked = new Set(blockedAnswers.map(normalizeJapaneseReading));
  const rows = [];
  for (const text of target.alternatives) {
    const normalizedText = normalizeJapaneseReading(text);
    if (
      !/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(text) ||
      !normalizedText ||
      seen.has(normalizedText)
    ) {
      throw new Error(`Invalid or duplicated editorial reading alias: ${target.itemKey}.`);
    }
    seen.add(normalizedText);
    if (blocked.has(normalizedText)) {
      throw new Error(`Editorial reading alias matches a blocked reading: ${target.itemKey}.`);
    }
    const current = answers.filter((answer) => answer.normalizedText === normalizedText);
    if (current.length > 0) {
      const answer = current[0];
      if (
        current.length !== 1 ||
        answer?.locale !== "ru-RU" ||
        answer.isPrimary ||
        answer.sourceKind !== "PROJECT_AUTHORED" ||
        normalizeJapaneseReading(answer.text) !== normalizedText
      ) {
        throw new Error(
          `Editorial reading alias already has a different match: ${target.itemKey}.`,
        );
      }
      continue;
    }
    rows.push({
      text,
      normalizedText,
      locale: "ru-RU",
      isPrimary: false,
      answerKind: "READING",
      sourceKind: "PROJECT_AUTHORED",
    } as const);
  }
  return rows;
}

export async function planPublishedWordReadingAliases(
  db: Pick<Prisma.TransactionClient, "learningCard">,
  targets: readonly ReadingTarget[],
): Promise<Prisma.LearningAnswerCreateManyInput[]> {
  if (targets.length === 0) return [];
  const itemIds = targets.map(({ learningItemId }) => learningItemId);
  if (new Set(itemIds).size !== targets.length) {
    throw new Error("Duplicate editorial reading alias target.");
  }
  const cards = await loadPublishedEditorialReviewCards(db, itemIds, "READING");
  return targets.flatMap((target) => {
    const matches = cards.filter(({ learningItemId }) => learningItemId === target.learningItemId);
    const card = matches[0];
    if (matches.length !== 1 || !card) {
      throw new Error(
        `Editorial reading alias requires one existing review card: ${target.itemKey}.`,
      );
    }
    return planWordReadingAliases(
      target,
      card.answers,
      card.blockedAnswers.map(({ text }) => text),
    ).map((row) => ({ ...row, learningCardId: card.id }));
  });
}
