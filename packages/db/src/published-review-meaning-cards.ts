import type { Prisma } from "@prisma/client";

export function loadPublishedReviewMeaningCards(
  db: Pick<Prisma.TransactionClient, "learningCard">,
  itemIds: readonly string[],
) {
  return db.learningCard.findMany({
    where: {
      learningItemId: { in: [...itemIds] },
      cardType: "REVIEW",
      promptType: "MEANING",
      answerType: "MEANING",
      locale: "ru-RU",
    },
    select: {
      id: true,
      learningItemId: true,
      answers: {
        where: { answerKind: "MEANING" },
        select: {
          text: true,
          normalizedText: true,
          locale: true,
          exactOnly: true,
          isPrimary: true,
          sourceKind: true,
        },
      },
      blockedAnswers: { select: { text: true } },
    },
  });
}
