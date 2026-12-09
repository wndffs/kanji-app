import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";

function word(
  expression: string,
  reading: string,
  sequence: string,
  ...alternatives: string[]
): MainCourseWordEditorialEntry {
  return {
    itemKey: `word:${expression}:${reading}`,
    expression,
    reading,
    hints: {},
    readingAliases: { jmdictEntryId: `jmdict:${sequence}`, alternatives },
  };
}

export const MAIN_COURSE_WORD_READING_ALIASES = {
  version: "words-levels-six-twenty-reading-aliases-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word("夕日", "ゆうひ", "1542750", "せきじつ"),
    word("本当", "ほんとう", "1523060", "ほんと", "ホントー"),
    word("木の葉", "このは", "1534560", "きのは"),
    word("今年", "ことし", "1579130", "こんねん"),
    word("行く", "いく", "1578850", "ゆく"),
    word("日本語", "にほんご", "1464530", "にっぽんご"),
    word("国境", "こっきょう", "1286320", "くにざかい"),
    word("左足", "ひだりあし", "1290970", "さそく"),
    word("下山", "げざん", "1185050", "げさん"),
    word("毎月", "まいつき", "1584350", "まいげつ"),
    word("毎年", "まいとし", "1584360", "まいねん"),
    word("化学", "かがく", "1186760", "ばけがく"),
    word("日々", "ひび", "1602120", "にちにち"),
    word("軽やか", "かろやか", "1578260", "かるやか"),
    word("怒らせる", "おこらせる", "1633780", "いからせる"),
    word("入りこむ", "はいりこむ", "1465460", "いりこむ"),
    word("陸橋", "りっきょう", "1612250", "りくきょう"),
    word("外側", "そとがわ", "1577440", "がいそく"),
    word("外見", "がいけん", "1203520", "そとみ"),
  ],
} as const;

export const MAIN_COURSE_WORD_READING_ALIASES_LEVELS_TWENTY_TWO_TWENTY_FOUR = {
  version: "words-levels-twenty-two-twenty-four-reading-aliases-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word("年々", "ねんねん", "1582860", "としどし"),
    word("両端", "りょうたん", "1585170", "りょうはし", "りょうはじ"),
    word("湿る", "しめる", "1320390", "しとる"),
    word("陸", "りく", "1550980", "おか"),
    word("小島", "こじま", "1348550", "しょうとう", "おじま"),
    word("的確", "てきかく", "1437290", "てっかく"),
  ],
} as const;
