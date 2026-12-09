import { describe, expect, it, vi } from "vitest";

import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";
import { WORD_EDITORIAL_LEVEL_TWENTY_SIX } from "../src/main-course-word-editorial-releases";
import {
  MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS,
  MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS_LEVELS_TWENTY_TWO_TWENTY_FIVE,
} from "../src/main-course-word-example-corrections";
import {
  applyPublishedWordExampleCorrections,
  planWordExampleCorrection,
} from "../src/published-word-example-corrections";
import type { ExampleSentenceRecord } from "../src/word-examples";

const release = MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS;
const source = { dataSourceId: "source", licenseId: "license", revision: release.version };

function authoredSentence(
  id: string,
  sourceId: string,
  example: Pick<
    ExampleSentenceRecord,
    "japaneseText" | "readingText" | "translationRu" | "translationEn"
  >,
  sourceVersion = "earlier-release",
): ExampleSentenceRecord {
  const recordId = `record-${id}`;
  return {
    id,
    sourceId,
    importedRecordId: recordId,
    ...source,
    ...example,
    difficulty: 1,
    license: { id: source.licenseId, name: "Course-authored text", scope: "PROJECT_AUTHORED" },
    dataSource: {
      id: source.dataSourceId,
      licenseId: source.licenseId,
      name: "Course examples",
      homepageUrl: "https://example.test/course",
      downloadUrl: null,
      attributionText: "Original course examples",
    },
    importedRecord: {
      id: recordId,
      sourceRecordId: sourceId,
      recordType: "PROJECT_AUTHORED",
      importRun: {
        dataSourceId: source.dataSourceId,
        status: "SUCCESS",
        sourceVersion,
        checksumSha256: "a".repeat(64),
      },
    },
  };
}

function fixture(entry: (typeof release.entries)[number], revision: string = source.revision) {
  const correction = entry.wordExampleCorrection!;
  const target = {
    itemKey: entry.itemKey,
    wordId: "word-id",
    expression: entry.expression,
    reading: entry.reading,
    correction,
  };
  const sourceId = `${revision}:${entry.itemKey}`;
  const oldLink = {
    id: "original-link",
    wordId: target.wordId,
    sentence: authoredSentence("old", correction.beforeSourceId, correction.before),
  };
  const updatedLink = {
    ...oldLink,
    sentence: authoredSentence("new", sourceId, correction.after, revision),
  };
  return { target, sourceId, oldLink, updatedLink };
}

describe("published word example corrections", () => {
  it.each([
    { ...release, count: 6 },
    { ...MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS_LEVELS_TWENTY_TWO_TWENTY_FIVE, count: 17 },
    {
      ...WORD_EDITORIAL_LEVEL_TWENTY_SIX.content,
      entries: WORD_EDITORIAL_LEVEL_TWENTY_SIX.content.entries.filter(
        ({ wordExampleCorrection }) => wordExampleCorrection !== undefined,
      ),
      count: 1,
    },
  ])(
    "$version binds corrections to the original registered sentence",
    ({ entries, count, version }) => {
      const revision = { ...source, revision: version };
      expect(registeredMainWordEditorialSlots(entries).size).toBe(count);
      for (const entry of entries) {
        const { target, oldLink, updatedLink, sourceId } = fixture(entry, version);
        expect(planWordExampleCorrection(target, [oldLink], revision)).toEqual({
          linkId: oldLink.id,
          beforeSentenceId: oldLink.sentence.id,
          difficulty: 1,
          sourceId,
          after: target.correction.after,
        });
        expect(planWordExampleCorrection(target, [updatedLink], revision)).toBeNull();
      }
    },
  );

  it("refuses a stale or unrelated link, wrong kana, and mismatched attribution", () => {
    const { target, oldLink, updatedLink } = fixture(release.entries[0]!);
    expect(() => planWordExampleCorrection(target, [oldLink, updatedLink], source)).toThrow(
      "requires one original or corrected authored example",
    );
    expect(() =>
      planWordExampleCorrection(target, [{ ...oldLink, wordId: "another-word" }], source),
    ).toThrow("requires one");
    const drift = {
      ...oldLink,
      sentence: { ...oldLink.sentence, translationRu: "A changed translation" },
    };
    expect(() => planWordExampleCorrection(target, [drift], source)).toThrow("no longer matches");
    const unlicensed = { ...oldLink, sentence: { ...oldLink.sentence, importedRecord: null } };
    expect(() => planWordExampleCorrection(target, [unlicensed], source)).toThrow("requires one");
    const wrongKana = {
      ...target,
      correction: {
        ...target.correction,
        after: {
          ...target.correction.after,
          readingText: "このりょこうのもくひょうはなんですか。",
        },
      },
    };
    expect(() => planWordExampleCorrection(wrongKana, [oldLink], source)).toThrow(
      "Invalid editorial",
    );
  });

  it("creates a sourced replacement and preserves link identity and published order", async () => {
    const { target, oldLink, updatedLink, sourceId } = fixture(release.entries[0]!);
    const correction = planWordExampleCorrection(target, [oldLink], source)!;
    const findMany = vi.fn().mockResolvedValue([{ id: "record-new", sourceRecordId: sourceId }]);
    const create = vi.fn().mockResolvedValue(updatedLink.sentence);
    const update = vi.fn().mockResolvedValue(null);
    const db = {
      importedRecord: { findMany },
      sentence: { create },
      wordExample: { update },
    } as unknown as Parameters<typeof applyPublishedWordExampleCorrections>[0];
    await applyPublishedWordExampleCorrections(db, [correction], source, "run-id");
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          ...target.correction.after,
          difficulty: 1,
          dataSourceId: source.dataSourceId,
          licenseId: source.licenseId,
          sourceId,
          importedRecordId: "record-new",
        },
      }),
    );
    expect(update).toHaveBeenCalledExactlyOnceWith({
      where: { id: "original-link", sentenceId: "old", status: "PUBLISHED" },
      data: { sentenceId: "new" },
    });
    findMany.mockResolvedValueOnce([]);
    await expect(
      applyPublishedWordExampleCorrections(db, [correction], source, "run-id"),
    ).rejects.toThrow("Missing correction provenance");
    expect(create).toHaveBeenCalledTimes(1);
  });
});
