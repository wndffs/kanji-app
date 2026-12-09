import { validateAnswer } from "@kanji-srs/japanese";
import { describe, expect, it } from "vitest";

import { buildCuratedMeaningBlocks } from "../src/curated-meaning-blocks";
import { planEditorialMeaningBlocks } from "../src/main-course-meaning-guard-editorial";
import {
  buildMainCourseWordBatches,
  type MainCourseWordContent,
} from "../src/main-course-word-content";
import { registeredMainWordEditorialSlots } from "../src/main-course-word-editorial-entry";
import {
  MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL,
  MAIN_COURSE_WORD_MEANING_GUARD_FIFTH,
  MAIN_COURSE_WORD_MEANING_GUARD_FOLLOWUP,
  MAIN_COURSE_WORD_MEANING_GUARD_FOURTH,
  MAIN_COURSE_WORD_MEANING_GUARD_SIXTH,
  MAIN_COURSE_WORD_MEANING_GUARD_THIRD,
} from "../src/main-course-word-meaning-guard-editorial";

function answers(word: MainCourseWordContent) {
  return [...word.meanings.ru.accepted, ...word.meanings.en.accepted];
}

describe("reviewed vocabulary meaning guards", () => {
  const batches = buildMainCourseWordBatches();
  const earlyWords = batches
    .filter(({ levelNumber }) => levelNumber >= 3 && levelNumber <= 5)
    .flatMap(({ words }) => words);
  const followupWords = batches
    .filter(({ levelNumber }) => levelNumber >= 6 && levelNumber <= 10)
    .flatMap(({ words }) => words);
  const thirdWords = batches
    .filter(({ levelNumber }) => levelNumber >= 9 && levelNumber <= 20)
    .flatMap(({ words }) => words);

  it.each([
    {
      words: earlyWords,
      materialCount: 10,
      blockCount: 16,
      ...MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL,
    },
    {
      words: followupWords,
      materialCount: 12,
      blockCount: 14,
      ...MAIN_COURSE_WORD_MEANING_GUARD_FOLLOWUP,
    },
    {
      words: thirdWords,
      materialCount: 16,
      blockCount: 23,
      ...MAIN_COURSE_WORD_MEANING_GUARD_THIRD,
    },
    {
      words: batches
        .filter(({ levelNumber }) => levelNumber === 22 || levelNumber === 23)
        .flatMap(({ words }) => words),
      materialCount: 8,
      blockCount: 11,
      ...MAIN_COURSE_WORD_MEANING_GUARD_FOURTH,
    },
    {
      words: batches.filter(({ levelNumber }) => levelNumber === 24).flatMap(({ words }) => words),
      materialCount: 3,
      blockCount: 4,
      ...MAIN_COURSE_WORD_MEANING_GUARD_FIFTH,
    },
    {
      words: batches.filter(({ levelNumber }) => levelNumber === 25).flatMap(({ words }) => words),
      materialCount: 2,
      blockCount: 3,
      ...MAIN_COURSE_WORD_MEANING_GUARD_SIXTH,
    },
  ])(
    "$version blocks only reproduced semantic errors",
    ({ words, entries, materialCount, blockCount }) => {
      expect(registeredMainWordEditorialSlots(entries).size).toBe(materialCount);
      expect(entries.flatMap(({ meaningBlocks }) => meaningBlocks)).toHaveLength(blockCount);
      for (const entry of entries) {
        const word = words.find(
          ({ expression, reading }) => expression === entry.expression && reading === entry.reading,
        );
        if (!word) throw new Error(`Missing course word: ${entry.itemKey}.`);
        const acceptedAnswers = answers(word);
        const current = buildCuratedMeaningBlocks(word.meanings).map(({ text }) => text);
        const planned = planEditorialMeaningBlocks(entry, acceptedAnswers, current);
        expect(planned, entry.itemKey).toHaveLength(entry.meaningBlocks.length);
        const after = [...current, ...planned.map(({ text }) => text)];
        const check = (answer: string, blockedAnswers: readonly string[]) =>
          validateAnswer({ answerKind: "meaning", answer, acceptedAnswers, blockedAnswers });
        for (const { text } of planned) {
          expect(check(text, current), entry.itemKey).toMatchObject({ result: "typo" });
          expect(check(text, after), entry.itemKey).toMatchObject({ result: "blocked" });
        }
        for (const answer of acceptedAnswers) {
          expect(check(answer, after), entry.itemKey).toMatchObject({ result: "correct" });
        }
        const typoControls = acceptedAnswers
          .map((answer) => answer + answer.at(-1))
          .filter((answer) => check(answer, current).result === "typo");
        expect(typoControls.length, entry.itemKey).toBeGreaterThan(0);
        for (const answer of typoControls) {
          expect(check(answer, after), entry.itemKey).toMatchObject({ result: "typo" });
        }
        expect(planEditorialMeaningBlocks(entry, acceptedAnswers, after)).toEqual([]);
      }
    },
  );

  it("does not mistake another early-course number, date, month, or person count for a typo", () => {
    const { entries } = MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL;
    const number = /^[一二三四五六七八九十百千]+([日月人])?$/u;
    const numeric = earlyWords.filter(({ expression }) => number.test(expression));
    expect(numeric).toHaveLength(36);
    for (const suffix of ["", "日", "月", "人"]) {
      const group = numeric.filter(
        ({ expression }) => (number.exec(expression)?.[1] ?? "") === suffix,
      );
      for (const word of group) {
        const knownGuard = entries.find(
          ({ expression, reading }) => expression === word.expression && reading === word.reading,
        );
        const acceptedAnswers = answers(word);
        const blockedAnswers = [
          ...buildCuratedMeaningBlocks(word.meanings),
          ...(knownGuard?.meaningBlocks ?? []),
        ].map(({ text }) => text);
        for (const other of group.filter(({ expression }) => expression !== word.expression)) {
          for (const answer of answers(other)) {
            expect(
              validateAnswer({ answerKind: "meaning", answer, acceptedAnswers, blockedAnswers })
                .accepted,
              `${word.expression} should reject ${answer}`,
            ).toBe(false);
          }
        }
      }
    }
  });
});
