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

export const MAIN_COURSE_WORD_MEANING_GUARD_FOLLOWUP = {
  version: "main-course-word-meaning-guard-editorial-02",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard("白", "しろ", ru("белый свет", "White light is not the name of the color itself.")),
    guard("校長", "こうちょう", en("school principle", "A principle is a rule, not a principal.")),
    guard("押印", "おういん", ru("представление печати", "Presenting a seal is not affixing it.")),
    guard(
      "相談",
      "そうだん",
      en("consolation", "Consoling someone does not mean consulting them."),
    ),
    guard("借りる", "かりる", en("to burrow", "Burrowing is not borrowing.")),
    guard(
      "記す",
      "しるす",
      en("to tone down", "Reducing intensity is not writing something down."),
    ),
    guard(
      "株価",
      "かぶか",
      en("share prize", "A prize is an award, not the price of a share."),
      en("stock prize", "A prize is an award, not the price of stock."),
    ),
    guard(
      "生きかえる",
      "いきかえる",
      en("to relive", "Experiencing something again is not coming back to life."),
      en("to feel alone again", "Feeling alone again is not feeling revived."),
    ),
    guard("極める", "きわめる", en("to muster", "Gathering something is not mastering a skill.")),
    guard(
      "厚生年金",
      "こうせいねんきん",
      en("employers’ pension", "Employees' Pension Insurance is for employees, not employers."),
    ),
    guard("本書", "ほんしょ", en("the present value", "A value is not a book or volume.")),
    guard("高音", "こうおん", ru("высокая норма", "A high standard does not denote a high note.")),
  ],
} as const;

export const MAIN_COURSE_WORD_MEANING_GUARD_THIRD = {
  version: "main-course-word-meaning-guard-editorial-03",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard("高音", "こうおん", ru("высокий стук", "A knock is not the taught high note.")),
    guard(
      "腰かける",
      "こしかける",
      ru("пересаживаться", "Changing seats or transport is not sitting down."),
      ru("просачиваться", "Seeping through is not sitting down."),
    ),
    guard(
      "開く",
      "あく",
      ru("отказываться", "Refusing is not opening."),
      ru("отрываться", "Becoming detached is not opening."),
      ru("откалываться", "Breaking off is not opening."),
    ),
    guard("変化", "へんか", ru("измерение", "Measuring something is not a change.")),
    guard(
      "再開",
      "さいかい",
      ru("повторное закрытие", "Closing again is the opposite of reopening."),
    ),
    guard("業", "ぎょう", ru("процессия", "A procession is not a profession.")),
    guard(
      "化ける",
      "ばける",
      ru(
        "превращать",
        "The studied verb is intransitive: to transform oneself or turn into something.",
      ),
      ru("отворачиваться", "Turning away is not turning into something."),
    ),
    guard("曲げる", "まげる", en("to mend something", "Repairing something is not bending it.")),
    guard("日々", "ひび", en("every way", "A manner of doing something is not a frequency.")),
    guard(
      "追う",
      "おう",
      ru("преследователь", "This verb means pursuing, not the person who pursues."),
    ),
    guard("寝顔", "ねがお", en("sleeping place", "A place to sleep is not the face of a sleeper.")),
    guard("寝床", "ねどこ", en("sleeping face", "A face is not a place to sleep.")),
    guard(
      "陸橋",
      "りっきょう",
      ru("наземный переход", "This crossing goes over a road or railway."),
    ),
    guard(
      "割る",
      "わる",
      ru("раскалываться", "The taught action is transitive, unlike 割れる."),
      ru("раскаливать", "Heating something is not splitting it."),
    ),
    guard("孤独", "こどく", en("loveliness", "Attractiveness is not loneliness.")),
    guard(
      "割",
      "わり",
      ru("девятая доля", "This unit counts tenths, not ninths."),
      ru("девятая часть", "This unit is one tenth."),
      en("two percent unit", "One 割 is ten percent, not two percent."),
    ),
  ],
} as const;

export const MAIN_COURSE_WORD_MEANING_GUARD_FOURTH = {
  version: "main-course-word-meaning-guard-editorial-04",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard(
      "見守る",
      "みまもる",
      ru("присматриваться", "Looking something over is not keeping watch over someone."),
    ),
    guard("非難", "ひなん", ru("обсуждение", "Discussion need not express criticism.")),
    guard(
      "一杯",
      "いっぱい",
      en("one class", "A class is not a serving of a drink."),
      en("one grass", "Grass is not a glass or serving of a drink."),
      en("one drunk", "A drunk person is not a serving of a drink."),
    ),
    guard(
      "差額",
      "さがく",
      en("price indifference", "Indifference toward price is not the difference between prices."),
    ),
    guard(
      "若葉",
      "わかば",
      en("new leases", "Leases are contracts, not leaves."),
      en("young lives", "Lives are not leaves."),
    ),
    guard(
      "人前",
      "ひとまえ",
      en("in front of mother", "The word does not specify that one's mother is present."),
    ),
    guard("救命", "きゅうめい", en("saving a file", "The activity saves a life, not a document.")),
    guard(
      "共著",
      "きょうちょ",
      ru("совместная забота", "Caring for something together is not writing a work together."),
    ),
  ],
} as const;

export const MAIN_COURSE_WORD_MEANING_GUARD_FIFTH = {
  version: "main-course-word-meaning-guard-editorial-05",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard(
      "定まる",
      "さだまる",
      en("to become unsettled", "Becoming unsettled is the opposite of becoming settled."),
      en("to be mixed", "Being mixed does not mean that a plan is fixed."),
    ),
    guard(
      "解ける",
      "ほどける",
      ru("развязывать", "The knot comes untied; the verb does not describe untying it."),
    ),
    guard(
      "重なる",
      "かさなる",
      ru("накладывать друг на друга", "The plans or objects overlap; no one is stacking them."),
    ),
  ],
} as const;

export const MAIN_COURSE_WORD_MEANING_GUARD_SIXTH = {
  version: "main-course-word-meaning-guard-editorial-06",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard(
      "線路",
      "せんろ",
      en("railway truck", "A rail vehicle is not the tracks it runs on."),
      en("railway tract", "A tract of land is not a railway track."),
    ),
    guard("上層", "じょうそう", en("upper lawyer", "A legal professional is not an upper layer.")),
  ],
} as const;
