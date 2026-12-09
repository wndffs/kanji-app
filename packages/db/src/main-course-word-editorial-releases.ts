import { EARLY_WORD_EDITORIAL_RELEASES } from "./main-course-early-word-editorial";
import { MAIN_COURSE_LEVEL_EIGHT_WORD_EDITORIAL } from "./main-course-level-eight-word-editorial";
import { MAIN_COURSE_LEVEL_NINE_WORD_EDITORIAL } from "./main-course-level-nine-word-editorial";
import { MAIN_COURSE_LEVEL_SEVEN_WORD_EDITORIAL } from "./main-course-level-seven-word-editorial";
import { MAIN_COURSE_LEVEL_SIX_WORD_EDITORIAL } from "./main-course-level-six-word-editorial";
import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";

type WordEditorialContent = {
  readonly version: string;
  readonly sourceSnapshotVersion: string;
  readonly entries: readonly MainCourseWordEditorialEntry[];
};

function release(
  file: string,
  content: WordEditorialContent,
): { readonly sourceFileName: string; readonly content: WordEditorialContent } {
  return { sourceFileName: `packages/db/src/${file}.ts`, content };
}

const six = MAIN_COURSE_LEVEL_SIX_WORD_EDITORIAL;

export const NEXT_WORD_EDITORIAL_RELEASES = {
  "words-level-six-first": release("main-course-level-six-word-editorial", {
    ...six,
    version: "words-level-six-first-editorial-01",
    entries: six.entries.slice(0, 30),
  }),
  "words-level-six-second": release("main-course-level-six-word-editorial", {
    ...six,
    version: "words-level-six-second-editorial-01",
    entries: six.entries.slice(30),
  }),
  "words-level-seven": release(
    "main-course-level-seven-word-editorial",
    MAIN_COURSE_LEVEL_SEVEN_WORD_EDITORIAL,
  ),
  "words-level-eight": release(
    "main-course-level-eight-word-editorial",
    MAIN_COURSE_LEVEL_EIGHT_WORD_EDITORIAL,
  ),
  "words-level-nine": release(
    "main-course-level-nine-word-editorial",
    MAIN_COURSE_LEVEL_NINE_WORD_EDITORIAL,
  ),
} as const;

export const WORD_EDITORIAL_RELEASES = {
  "words-level-three-four": release(
    "main-course-early-word-editorial",
    EARLY_WORD_EDITORIAL_RELEASES["words-level-three-four"],
  ),
  "words-level-five-first": release(
    "main-course-early-word-editorial",
    EARLY_WORD_EDITORIAL_RELEASES["words-level-five-first"],
  ),
  "words-level-five-second": release(
    "main-course-early-word-editorial",
    EARLY_WORD_EDITORIAL_RELEASES["words-level-five-second"],
  ),
  ...NEXT_WORD_EDITORIAL_RELEASES,
} as const;

export type WordEditorialBatch = keyof typeof WORD_EDITORIAL_RELEASES;

export function isWordEditorialBatch(value: string): value is WordEditorialBatch {
  return Object.hasOwn(WORD_EDITORIAL_RELEASES, value);
}

export const WORD_EDITORIAL_VERSIONS = Object.fromEntries(
  Object.entries(WORD_EDITORIAL_RELEASES).map(([key, { content }]) => [key, content.version]),
) as Readonly<Record<WordEditorialBatch, string>>;
