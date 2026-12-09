import { EARLY_WORD_EDITORIAL_RELEASES } from "./main-course-early-word-editorial";
import {
  MAIN_COURSE_EXACT_WORD_MEANINGS,
  MAIN_COURSE_EXACT_WORD_MEANINGS_FOLLOWUP,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FIVE,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FOUR,
  MAIN_COURSE_EXACT_WORD_MEANINGS_LEVELS_TWENTY_TWO_TWENTY_THREE,
} from "./main-course-exact-word-meanings";
import { MAIN_COURSE_LEVEL_EIGHTEEN_FIRST_WORD_EDITORIAL } from "./main-course-level-eighteen-first-word-editorial";
import { MAIN_COURSE_LEVEL_EIGHTEEN_SECOND_WORD_EDITORIAL } from "./main-course-level-eighteen-second-word-editorial";
import { MAIN_COURSE_LEVEL_EIGHTEEN_THIRD_WORD_EDITORIAL } from "./main-course-level-eighteen-third-word-editorial";
import { MAIN_COURSE_LEVEL_EIGHT_WORD_EDITORIAL } from "./main-course-level-eight-word-editorial";
import { MAIN_COURSE_LEVEL_ELEVEN_WORD_EDITORIAL } from "./main-course-level-eleven-word-editorial";
import { MAIN_COURSE_LEVEL_FIFTEEN_WORD_EDITORIAL } from "./main-course-level-fifteen-word-editorial";
import { MAIN_COURSE_LEVEL_FOURTEEN_WORD_EDITORIAL } from "./main-course-level-fourteen-word-editorial";
import { MAIN_COURSE_LEVEL_NINE_WORD_EDITORIAL } from "./main-course-level-nine-word-editorial";
import { MAIN_COURSE_LEVEL_NINETEEN_FIRST_WORD_EDITORIAL } from "./main-course-level-nineteen-first-word-editorial";
import { MAIN_COURSE_LEVEL_NINETEEN_SECOND_WORD_EDITORIAL } from "./main-course-level-nineteen-second-word-editorial";
import { MAIN_COURSE_LEVEL_SEVENTEEN_WORD_EDITORIAL } from "./main-course-level-seventeen-word-editorial";
import { MAIN_COURSE_LEVEL_SEVEN_WORD_EDITORIAL } from "./main-course-level-seven-word-editorial";
import { MAIN_COURSE_LEVEL_SIXTEEN_WORD_EDITORIAL } from "./main-course-level-sixteen-word-editorial";
import { MAIN_COURSE_LEVEL_SIX_WORD_EDITORIAL } from "./main-course-level-six-word-editorial";
import { MAIN_COURSE_LEVEL_TEN_WORD_EDITORIAL } from "./main-course-level-ten-word-editorial";
import { MAIN_COURSE_LEVEL_THIRTEEN_WORD_EDITORIAL } from "./main-course-level-thirteen-word-editorial";
import { MAIN_COURSE_LEVEL_TWELVE_WORD_EDITORIAL } from "./main-course-level-twelve-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FIVE_FIRST_WORD_EDITORIAL } from "./main-course-level-twenty-five-first-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FIVE_FOURTH_WORD_EDITORIAL } from "./main-course-level-twenty-five-fourth-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FIVE_SECOND_WORD_EDITORIAL } from "./main-course-level-twenty-five-second-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FIVE_THIRD_WORD_EDITORIAL } from "./main-course-level-twenty-five-third-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_FIFTH_WORD_EDITORIAL } from "./main-course-level-twenty-four-fifth-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_FIRST_WORD_EDITORIAL } from "./main-course-level-twenty-four-first-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_FOURTH_WORD_EDITORIAL } from "./main-course-level-twenty-four-fourth-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_SECOND_WORD_EDITORIAL } from "./main-course-level-twenty-four-second-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_SIXTH_WORD_EDITORIAL } from "./main-course-level-twenty-four-sixth-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_FOUR_THIRD_WORD_EDITORIAL } from "./main-course-level-twenty-four-third-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_ONE_FIRST_WORD_EDITORIAL } from "./main-course-level-twenty-one-first-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_ONE_SECOND_WORD_EDITORIAL } from "./main-course-level-twenty-one-second-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_ONE_THIRD_WORD_EDITORIAL } from "./main-course-level-twenty-one-third-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_SIX_FIRST_WORD_EDITORIAL } from "./main-course-level-twenty-six-first-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_SIX_SECOND_WORD_EDITORIAL } from "./main-course-level-twenty-six-second-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_THREE_WORD_EDITORIAL } from "./main-course-level-twenty-three-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_TWO_FIRST_WORD_EDITORIAL } from "./main-course-level-twenty-two-first-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_TWO_FOURTH_WORD_EDITORIAL } from "./main-course-level-twenty-two-fourth-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_TWO_SECOND_WORD_EDITORIAL } from "./main-course-level-twenty-two-second-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_TWO_THIRD_WORD_EDITORIAL } from "./main-course-level-twenty-two-third-word-editorial";
import { MAIN_COURSE_LEVEL_TWENTY_WORD_EDITORIAL } from "./main-course-level-twenty-word-editorial";
import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";
import {
  MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS,
  MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS_LEVELS_TWENTY_TWO_TWENTY_FIVE,
} from "./main-course-word-example-corrections";
import {
  MAIN_COURSE_WORD_MEANING_GUARD_FOLLOWUP,
  MAIN_COURSE_WORD_MEANING_GUARD_FIFTH,
  MAIN_COURSE_WORD_MEANING_GUARD_FOURTH,
  MAIN_COURSE_WORD_MEANING_GUARD_SIXTH,
  MAIN_COURSE_WORD_MEANING_GUARD_THIRD,
} from "./main-course-word-meaning-guard-editorial";
import {
  MAIN_COURSE_WORD_READING_ALIASES,
  MAIN_COURSE_WORD_READING_ALIASES_LEVELS_TWENTY_TWO_TWENTY_FOUR,
} from "./main-course-word-reading-aliases";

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

const vocabularyLevelsTenToFourteen = [
  MAIN_COURSE_LEVEL_TEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_ELEVEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_TWELVE_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_THIRTEEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_FOURTEEN_WORD_EDITORIAL,
];

export const WORD_EDITORIAL_LEVELS_TEN_TO_FOURTEEN = release(
  "main-course-word-editorial-releases",
  {
    version: "words-levels-ten-fourteen-editorial-01",
    sourceSnapshotVersion: "2026-10-31",
    entries: vocabularyLevelsTenToFourteen.flatMap(({ entries }) => entries),
  },
);

const vocabularyLevelsFifteenToEighteen = [
  MAIN_COURSE_LEVEL_FIFTEEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_SIXTEEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_SEVENTEEN_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_EIGHTEEN_FIRST_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_EIGHTEEN_SECOND_WORD_EDITORIAL,
  MAIN_COURSE_LEVEL_EIGHTEEN_THIRD_WORD_EDITORIAL,
];

export const WORD_EDITORIAL_LEVELS_FIFTEEN_TO_EIGHTEEN = release(
  "main-course-word-editorial-releases",
  {
    version: "words-levels-fifteen-eighteen-editorial-01",
    sourceSnapshotVersion: "2026-10-31",
    entries: vocabularyLevelsFifteenToEighteen.flatMap(({ entries }) => entries),
  },
);

export const WORD_EDITORIAL_LEVELS_NINETEEN_TO_TWENTY = release(
  "main-course-word-editorial-releases",
  {
    version: "words-levels-nineteen-twenty-editorial-01",
    sourceSnapshotVersion: "2026-10-31",
    entries: [
      ...MAIN_COURSE_LEVEL_NINETEEN_FIRST_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_NINETEEN_SECOND_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_TWENTY_WORD_EDITORIAL.entries,
    ],
  },
);

export const WORD_EDITORIAL_LEVEL_TWENTY_ONE = release("main-course-word-editorial-releases", {
  version: "words-level-twenty-one-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    ...MAIN_COURSE_LEVEL_TWENTY_ONE_FIRST_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_ONE_SECOND_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_ONE_THIRD_WORD_EDITORIAL.entries,
  ],
});

export const WORD_EDITORIAL_LEVELS_TWENTY_TWO_TO_TWENTY_THREE = release(
  "main-course-word-editorial-releases",
  {
    version: "words-levels-twenty-two-twenty-three-editorial-01",
    sourceSnapshotVersion: "2026-10-31",
    entries: [
      ...MAIN_COURSE_LEVEL_TWENTY_TWO_FIRST_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_TWENTY_TWO_SECOND_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_TWENTY_TWO_THIRD_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_TWENTY_TWO_FOURTH_WORD_EDITORIAL.entries,
      ...MAIN_COURSE_LEVEL_TWENTY_THREE_WORD_EDITORIAL.entries,
    ],
  },
);

export const WORD_EDITORIAL_LEVEL_TWENTY_FOUR = release("main-course-word-editorial-releases", {
  version: "words-level-twenty-four-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_FIRST_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_SECOND_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_THIRD_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_FOURTH_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_FIFTH_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FOUR_SIXTH_WORD_EDITORIAL.entries,
  ],
});

export const WORD_EDITORIAL_LEVEL_TWENTY_FIVE = release("main-course-word-editorial-releases", {
  version: "words-level-twenty-five-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    ...MAIN_COURSE_LEVEL_TWENTY_FIVE_FIRST_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FIVE_SECOND_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FIVE_THIRD_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_FIVE_FOURTH_WORD_EDITORIAL.entries,
  ],
});

export const WORD_EDITORIAL_LEVEL_TWENTY_SIX = release("main-course-word-editorial-releases", {
  version: "words-level-twenty-six-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    ...MAIN_COURSE_LEVEL_TWENTY_SIX_FIRST_WORD_EDITORIAL.entries,
    ...MAIN_COURSE_LEVEL_TWENTY_SIX_SECOND_WORD_EDITORIAL.entries,
  ],
});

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
  "words-levels-ten-fourteen": WORD_EDITORIAL_LEVELS_TEN_TO_FOURTEEN,
  "words-levels-fifteen-eighteen": WORD_EDITORIAL_LEVELS_FIFTEEN_TO_EIGHTEEN,
  "words-levels-nineteen-twenty": WORD_EDITORIAL_LEVELS_NINETEEN_TO_TWENTY,
  "words-level-twenty-one": WORD_EDITORIAL_LEVEL_TWENTY_ONE,
  "words-levels-twenty-two-twenty-three": WORD_EDITORIAL_LEVELS_TWENTY_TWO_TO_TWENTY_THREE,
  "words-level-twenty-four": WORD_EDITORIAL_LEVEL_TWENTY_FOUR,
  "words-level-twenty-five": WORD_EDITORIAL_LEVEL_TWENTY_FIVE,
  "words-level-twenty-six": WORD_EDITORIAL_LEVEL_TWENTY_SIX,
  "words-level-six-ten-meaning-guard": release(
    "main-course-word-meaning-guard-editorial",
    MAIN_COURSE_WORD_MEANING_GUARD_FOLLOWUP,
  ),
  "words-levels-six-fourteen-exact-meanings": release(
    "main-course-exact-word-meanings",
    MAIN_COURSE_EXACT_WORD_MEANINGS,
  ),
  "words-levels-fifteen-twenty-exact-meanings": release(
    "main-course-exact-word-meanings",
    MAIN_COURSE_EXACT_WORD_MEANINGS_FOLLOWUP,
  ),
  "words-levels-nine-twenty-meaning-guard": release(
    "main-course-word-meaning-guard-editorial",
    MAIN_COURSE_WORD_MEANING_GUARD_THIRD,
  ),
  "words-levels-twenty-two-twenty-three-meaning-guard": release(
    "main-course-word-meaning-guard-editorial",
    MAIN_COURSE_WORD_MEANING_GUARD_FOURTH,
  ),
  "words-levels-twenty-two-twenty-three-exact-meanings": release(
    "main-course-exact-word-meanings",
    MAIN_COURSE_EXACT_WORD_MEANINGS_LEVELS_TWENTY_TWO_TWENTY_THREE,
  ),
  "words-level-twenty-four-meaning-guard": release(
    "main-course-word-meaning-guard-editorial",
    MAIN_COURSE_WORD_MEANING_GUARD_FIFTH,
  ),
  "words-level-twenty-four-exact-meanings": release(
    "main-course-exact-word-meanings",
    MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FOUR,
  ),
  "words-level-twenty-five-meaning-guard": release(
    "main-course-word-meaning-guard-editorial",
    MAIN_COURSE_WORD_MEANING_GUARD_SIXTH,
  ),
  "words-level-twenty-five-exact-meanings": release(
    "main-course-exact-word-meanings",
    MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FIVE,
  ),
  "words-levels-six-twenty-reading-aliases": release(
    "main-course-word-reading-aliases",
    MAIN_COURSE_WORD_READING_ALIASES,
  ),
  "words-levels-twenty-two-twenty-four-reading-aliases": release(
    "main-course-word-reading-aliases",
    MAIN_COURSE_WORD_READING_ALIASES_LEVELS_TWENTY_TWO_TWENTY_FOUR,
  ),
  "words-levels-six-twenty-example-corrections": release(
    "main-course-word-example-corrections",
    MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS,
  ),
  "words-levels-twenty-two-twenty-five-example-corrections": release(
    "main-course-word-example-corrections",
    MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS_LEVELS_TWENTY_TWO_TWENTY_FIVE,
  ),
} as const;

export type WordEditorialBatch = keyof typeof WORD_EDITORIAL_RELEASES;

export function isWordEditorialBatch(value: string): value is WordEditorialBatch {
  return Object.hasOwn(WORD_EDITORIAL_RELEASES, value);
}

export const WORD_EDITORIAL_VERSIONS = Object.fromEntries(
  Object.entries(WORD_EDITORIAL_RELEASES).map(([key, { content }]) => [key, content.version]),
) as Readonly<Record<WordEditorialBatch, string>>;
