import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";
import type { EditorialMeaningBlock } from "./starter-lesson-editorial";

function guard(
  expression: string,
  reading: string,
  ...meaningBlocks: EditorialMeaningBlock[]
): MainCourseWordEditorialEntry & { readonly meaningBlocks: readonly EditorialMeaningBlock[] } {
  return {
    itemKey: `word:${expression}:${reading}`,
    expression,
    reading,
    hints: {},
    meaningBlocks,
  };
}

function ru(text: string, reason: string): EditorialMeaningBlock {
  return { text, locale: "ru-RU", reason };
}

function en(text: string, reason: string): EditorialMeaningBlock {
  return { text, locale: "en-US", reason };
}

export const MAIN_COURSE_WORD_MEANING_GUARD_EDITORIAL = {
  version: "main-course-word-meaning-guard-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard(
      "冷水",
      "れいすい",
      ru("холодная водка", "Vodka is not water."),
      en("cold waiter", "A waiter is a person, not water."),
    ),
    guard(
      "見つかる",
      "みつかる",
      en("to be founded", "Being established is not being found."),
      en("to be bound", "Being tied or obliged is not being found."),
      en("to burn up", "Burning is not turning up or being discovered."),
    ),
    guard(
      "十日",
      "とおか",
      ru("девять дней", "Nine days is not ten days."),
      ru("девятое число", "The ninth is not the tenth."),
    ),
    guard(
      "九日",
      "ここのか",
      ru("десять дней", "Ten days is not nine days."),
      ru("десятое число", "The tenth is not the ninth."),
    ),
    guard(
      "二十日",
      "はつか",
      ru("двенадцать дней", "Twelve days is not twenty days."),
      ru("двенадцатое число", "The twelfth is not the twentieth."),
    ),
    guard("大雨", "おおあめ", en("heavy train", "A train is not rainfall.")),
    guard("不要", "ふよう", en("now required", "The item is not required.")),
    guard(
      "空く",
      "すく",
      en("to think out", "Thinking something out is not becoming less crowded."),
    ),
    guard(
      "土足",
      "どそく",
      en("with outdoor shoes off", "Here, 土足 means wearing outdoor shoes, not taking them off."),
    ),
    guard(
      "つま先",
      "つまさき",
      en("top of a shoe", "The toe is the front end of the shoe, not its upper surface."),
    ),
  ],
} as const;
