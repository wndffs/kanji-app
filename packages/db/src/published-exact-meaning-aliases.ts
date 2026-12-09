import { normalizeMeaning, splitRussianMeaningList, validateAnswer } from "@kanji-srs/japanese";
import type { Prisma } from "@prisma/client";

import { loadPublishedEditorialReviewCards } from "./published-editorial-review-cards";
import type { EditorialMeaningAlias } from "./starter-lesson-editorial";

type AliasTarget = {
  readonly learningItemId: string;
  readonly itemKey: string;
  readonly exactMeaningAliases: readonly EditorialMeaningAlias[];
};
type CurrentAnswers = Awaited<
  ReturnType<typeof loadPublishedEditorialReviewCards>
>[number]["answers"];

export function planExactMeaningAliases(
  target: Pick<AliasTarget, "itemKey" | "exactMeaningAliases">,
  answers: CurrentAnswers,
  blockedAnswers: readonly string[],
) {
  const seen = new Set<string>();
  const rows = [];
  const acceptedAnswers = answers.filter(({ exactOnly }) => !exactOnly).map(({ text }) => text);
  const exactOnlyMeaningAnswers = answers
    .filter(({ exactOnly }) => exactOnly)
    .map(({ text }) => text);
  for (const { text, locale, reason } of target.exactMeaningAliases) {
    const [key, ...additional] = splitRussianMeaningList(text);
    if (
      !key ||
      additional.length > 0 ||
      seen.has(key) ||
      !reason.trim() ||
      text !== text.trim() ||
      /[,;|/]/u.test(text)
    ) {
      throw new Error(`Invalid editorial exact meaning alias: ${target.itemKey}.`);
    }
    seen.add(key);
    const normalizedText = normalizeMeaning(text, locale);
    const check = validateAnswer({
      answerKind: "meaning",
      answer: text,
      acceptedAnswers,
      blockedAnswers,
      exactOnlyMeaningAnswers,
    });
    if (check.result === "blocked") {
      throw new Error(`Editorial exact meaning alias matches a blocked answer: ${target.itemKey}.`);
    }
    if (check.result === "correct") {
      if (
        answers.some(
          (answer) =>
            answer.locale === locale &&
            answer.normalizedText === normalizedText &&
            answer.exactOnly &&
            !answer.isPrimary &&
            answer.sourceKind === "PROJECT_AUTHORED",
        )
      )
        continue;
      throw new Error(
        `Editorial exact meaning alias already has a different match: ${target.itemKey}.`,
      );
    }
    rows.push({
      text,
      locale,
      normalizedText,
      exactOnly: true,
      isPrimary: false,
      sourceKind: "PROJECT_AUTHORED",
      answerKind: "MEANING",
    } as const);
  }
  return rows;
}

export async function planPublishedExactMeaningAliases(
  db: Pick<Prisma.TransactionClient, "learningCard">,
  targets: readonly AliasTarget[],
): Promise<Prisma.LearningAnswerCreateManyInput[]> {
  if (targets.length === 0) return [];
  const itemIds = targets.map(({ learningItemId }) => learningItemId);
  if (new Set(itemIds).size !== targets.length) {
    throw new Error("Duplicate editorial exact meaning alias target.");
  }
  const cards = await loadPublishedEditorialReviewCards(db, itemIds);
  return targets.flatMap((target) => {
    const matches = cards.filter(({ learningItemId }) => learningItemId === target.learningItemId);
    const card = matches[0];
    if (matches.length !== 1 || !card || !card.answers.some(({ isPrimary }) => isPrimary)) {
      throw new Error(
        `Editorial exact meaning alias requires one existing review card: ${target.itemKey}.`,
      );
    }
    return planExactMeaningAliases(
      target,
      card.answers,
      card.blockedAnswers.map(({ text }) => text),
    ).map((row) => ({ ...row, learningCardId: card.id }));
  });
}
