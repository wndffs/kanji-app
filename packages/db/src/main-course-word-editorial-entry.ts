import { normalizeJapaneseReading } from "@kanji-srs/japanese";

import { buildMainCourseWordBatches } from "./main-course-word-content";
import type { CourseEditorialEntry } from "./starter-lesson-editorial";

export type MainCourseWordEditorialEntry = CourseEditorialEntry & {
  readonly itemKey: `word:${string}:${string}`;
  readonly expression: string;
  readonly reading: string;
};

function wordKey(expression: string, reading: string): MainCourseWordEditorialEntry["itemKey"] {
  return `word:${expression}:${reading}`;
}

export function wordNotes(
  expression: string,
  reading: string,
  meaningRu: string,
  meaningEn: string,
  readingRu: string,
  readingEn: string,
): MainCourseWordEditorialEntry {
  return {
    itemKey: wordKey(expression, reading),
    expression,
    reading,
    hints: { MEANING: { ru: meaningRu, en: meaningEn }, READING: { ru: readingRu, en: readingEn } },
  };
}

export function registeredMainWordEditorialSlots(entries: readonly MainCourseWordEditorialEntry[]) {
  const keys = new Set(entries.map(({ itemKey }) => itemKey));
  const readingSources = new Map(
    entries.flatMap(({ itemKey, readingAliases }) =>
      readingAliases ? [[itemKey, readingAliases.jmdictEntryId] as const] : [],
    ),
  );
  const exampleCorrections = new Map(
    entries.flatMap(({ itemKey, wordExampleCorrection }) =>
      wordExampleCorrection ? [[itemKey, wordExampleCorrection] as const] : [],
    ),
  );
  if (
    keys.size !== entries.length ||
    entries.some(({ itemKey, expression, reading }) => itemKey !== wordKey(expression, reading))
  ) {
    throw new Error("Duplicate or mismatched word editorial key.");
  }
  const matches = buildMainCourseWordBatches().flatMap((batch) =>
    batch.words.flatMap((word) => {
      const { expression, reading, sortOrder } = word;
      const key = wordKey(expression, reading);
      if (!keys.has(key) || batch.courseSlug !== "japanese-ru-n2") return [];
      const source = readingSources.get(key);
      if (source !== undefined && word.jmdictEntryId !== source) {
        throw new Error(`Word editorial reading source changed: ${key}.`);
      }
      const correction = exampleCorrections.get(key);
      if (
        correction &&
        (correction.beforeSourceId !==
          `${batch.id}:example:${word.jmdictEntryId}:${expression}:${reading}` ||
          Object.keys(word.example).some((field) => {
            const name = field as keyof typeof word.example;
            return word.example[name] !== correction.before[name];
          }))
      ) {
        throw new Error(
          `Word editorial example no longer matches the registered original: ${key}.`,
        );
      }
      return [
        [
          key,
          {
            levelNumber: batch.levelNumber,
            sortOrder,
            target: { kind: "WORD" as const, expression, reading },
            reading: normalizeJapaneseReading(reading),
          },
        ] as const,
      ];
    }),
  );
  const slots = new Map(matches);
  if (matches.length !== keys.size || slots.size !== keys.size) {
    throw new Error("Word editorial does not match exactly one registered course slot per entry.");
  }
  return slots;
}
