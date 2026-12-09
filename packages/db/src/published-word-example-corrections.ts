import type { Prisma } from "@prisma/client";

import { matchesAuthoredExampleReading } from "./curated-example-reading";
import type { EditorialWordExampleCorrection } from "./starter-lesson-editorial";
import {
  EXAMPLE_SENTENCE_SELECT,
  isEligibleExampleSentence,
  type ExampleSentenceRecord,
} from "./word-examples";

type ExampleSource = {
  readonly dataSourceId: string;
  readonly licenseId: string;
  readonly revision: string;
};
type ExampleTarget = {
  readonly itemKey: string;
  readonly wordId: string;
  readonly expression: string;
  readonly reading: string;
  readonly correction: EditorialWordExampleCorrection;
};
type PublishedLink = {
  readonly id: string;
  readonly wordId: string;
  readonly sentence: ExampleSentenceRecord;
};

function sameText(
  a: Pick<
    ExampleSentenceRecord,
    "japaneseText" | "readingText" | "translationRu" | "translationEn"
  >,
  b: EditorialWordExampleCorrection["before"],
) {
  return (
    a.japaneseText === b.japaneseText &&
    a.readingText === b.readingText &&
    a.translationRu === b.translationRu &&
    a.translationEn === b.translationEn
  );
}

export function planWordExampleCorrection(
  target: ExampleTarget,
  links: readonly PublishedLink[],
  source: ExampleSource,
) {
  const {
    itemKey,
    wordId,
    expression,
    reading,
    correction: { before, after, beforeSourceId },
  } = target;
  if (
    sameText(before, after) ||
    Object.values(after).some((text) => !text.trim() || text !== text.trim()) ||
    !matchesAuthoredExampleReading(expression, reading, after.japaneseText, after.readingText)
  ) {
    throw new Error(`Invalid editorial word example correction: ${itemKey}.`);
  }
  const sourceId = `${source.revision}:${itemKey}`;
  const matches = links.filter(
    ({ wordId: id, sentence }) =>
      id === wordId && (sentence.sourceId === beforeSourceId || sentence.sourceId === sourceId),
  );
  const link = matches[0];
  if (
    matches.length !== 1 ||
    !link ||
    link.sentence.dataSourceId !== source.dataSourceId ||
    link.sentence.licenseId !== source.licenseId ||
    link.sentence.license.scope !== "PROJECT_AUTHORED" ||
    link.sentence.importedRecord?.sourceRecordId !== link.sentence.sourceId ||
    !isEligibleExampleSentence(link.sentence)
  ) {
    throw new Error(
      `Editorial correction requires one original or corrected authored example: ${itemKey}.`,
    );
  }
  const alreadyCorrected = link.sentence.sourceId === sourceId;
  if (
    !sameText(link.sentence, alreadyCorrected ? after : before) ||
    (alreadyCorrected && link.sentence.importedRecord?.importRun.sourceVersion !== source.revision)
  ) {
    throw new Error(
      `Editorial word example no longer matches the expected text and source: ${itemKey}.`,
    );
  }
  if (alreadyCorrected) return null;
  return {
    linkId: link.id,
    beforeSentenceId: link.sentence.id,
    difficulty: link.sentence.difficulty,
    sourceId,
    after,
  };
}

export async function planPublishedWordExampleCorrections(
  db: Pick<Prisma.TransactionClient, "wordExample">,
  targets: readonly ExampleTarget[],
  source: ExampleSource,
) {
  if (targets.length === 0) return [];
  const wordIds = targets.map(({ wordId }) => wordId);
  if (new Set(wordIds).size !== targets.length) {
    throw new Error("Duplicate editorial word example target.");
  }
  const links = await db.wordExample.findMany({
    where: { wordId: { in: wordIds }, status: "PUBLISHED" },
    select: { id: true, wordId: true, sentence: { select: EXAMPLE_SENTENCE_SELECT } },
  });
  return targets.flatMap((target) => {
    const planned = planWordExampleCorrection(target, links, source);
    return planned ? [planned] : [];
  });
}

export async function applyPublishedWordExampleCorrections(
  db: Pick<Prisma.TransactionClient, "importedRecord" | "sentence" | "wordExample">,
  corrections: Awaited<ReturnType<typeof planPublishedWordExampleCorrections>>,
  source: ExampleSource,
  importRunId: string,
) {
  if (corrections.length === 0) return;
  const records = await db.importedRecord.findMany({
    where: {
      importRunId,
      recordType: "PROJECT_AUTHORED",
      sourceRecordId: { in: corrections.map(({ sourceId }) => sourceId) },
    },
    select: { id: true, sourceRecordId: true },
  });
  const recordIds = new Map(records.map(({ id, sourceRecordId }) => [sourceRecordId, id]));
  for (const { linkId, beforeSentenceId, difficulty, sourceId, after } of corrections) {
    const importedRecordId = recordIds.get(sourceId);
    if (!importedRecordId) throw new Error(`Missing correction provenance for ${sourceId}.`);
    const sentence = await db.sentence.create({
      data: {
        ...after,
        difficulty,
        sourceId,
        importedRecordId,
        dataSourceId: source.dataSourceId,
        licenseId: source.licenseId,
      },
      select: EXAMPLE_SENTENCE_SELECT,
    });
    if (!isEligibleExampleSentence(sentence)) {
      throw new Error(`Editorial correction could not produce a licensed example: ${sourceId}.`);
    }
    // Keep the published link and its order; the original sentence remains in the source history.
    await db.wordExample.update({
      where: { id: linkId, sentenceId: beforeSentenceId, status: "PUBLISHED" },
      data: { sentenceId: sentence.id },
    });
  }
}
