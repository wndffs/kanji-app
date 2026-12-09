import type { Prisma } from "@prisma/client";

export function loadPublishedEditorialReviewCards(
  db: Pick<Prisma.TransactionClient, "learningCard">,
  itemIds: readonly string[],
  kind: "MEANING" | "READING" = "MEANING",
) {
  return db.learningCard.findMany({
    where: {
      learningItemId: { in: [...itemIds] },
      cardType: "REVIEW",
      promptType: kind,
      answerType: kind,
      locale: "ru-RU",
    },
    select: {
      id: true,
      learningItemId: true,
      answers: {
        where: { answerKind: kind },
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
