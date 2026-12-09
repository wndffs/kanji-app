import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";
import type { EditorialWordExampleCorrection } from "./starter-lesson-editorial";

function correction(
  expression: string,
  reading: string,
  beforeSourceId: string,
  before: readonly [string, string, string, string],
  after: readonly [string, string, string, string],
): MainCourseWordEditorialEntry {
  const example = ([
    japaneseText,
    readingText,
    translationRu,
    translationEn,
  ]: typeof before): EditorialWordExampleCorrection["before"] => ({
    japaneseText,
    readingText,
    translationRu,
    translationEn,
  });
  return {
    itemKey: `word:${expression}:${reading}`,
    expression,
    reading,
    hints: {},
    wordExampleCorrection: { beforeSourceId, before: example(before), after: example(after) },
  };
}

export const MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS = {
  version: "words-levels-six-twenty-example-corrections-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    correction(
      "目的",
      "もくてき",
      "full-course-vocabulary-expansion-04:example:jmdict:1535560:目的:もくてき",
      [
        "このたびの目的はなんですか。",
        "このたびのもくてきはなんですか。",
        "Какова цель этой поездки?",
        "What is the purpose of this trip?",
      ],
      [
        "この旅行の目的は何ですか。",
        "このりょこうのもくてきはなんですか。",
        "Какова цель этой поездки?",
        "What is the purpose of this trip?",
      ],
    ),
    correction(
      "言わば",
      "いわば",
      "full-course-vocabulary-expansion-06:example:jmdict:1264380:言わば:いわば",
      [
        "かれは言わばチームのこころだ。",
        "かれはいわばちーむのこころだ。",
        "Он, можно сказать, душа команды.",
        "He is, so to speak, the heart of the team.",
      ],
      [
        "彼は、言わばチームの柱だ。",
        "かれは、いわばちーむのはしらだ。",
        "Он, можно сказать, опора команды.",
        "He is, so to speak, the team's mainstay.",
      ],
    ),
    correction(
      "突破",
      "とっぱ",
      "full-course-vocabulary-followthrough-11:example:jmdict:1457100:突破:とっぱ",
      [
        "目標の突破をみんなで祝った。",
        "もくひょうのとっぱをみんなでいわった。",
        "Мы все вместе отметили, что превысили целевой показатель.",
        "We all celebrated exceeding our target.",
      ],
      [
        "来場者数が一万人を突破したことを、みんなで祝った。",
        "らいじょうしゃすうがいちまんにんをとっぱしたことを、みんなでいわった。",
        "Мы вместе отметили, что число посетителей превысило десять тысяч.",
        "We all celebrated that the visitor count had passed ten thousand.",
      ],
    ),
    correction(
      "深刻",
      "しんこく",
      "full-course-vocabulary-deepening-12:example:jmdict:1362730:深刻:しんこく",
      [
        "水不足が深刻だ。",
        "みずぶそくがしんこくだ。",
        "С водой серьёзные перебои.",
        "The water shortage is serious.",
      ],
      [
        "水不足が深刻だ。",
        "みずぶそくがしんこくだ。",
        "Наблюдается острая нехватка воды.",
        "The water shortage is serious.",
      ],
    ),
    correction(
      "否定",
      "ひてい",
      "full-course-vocabulary-deepening-13:example:jmdict:1482990:否定:ひてい",
      [
        "うわさの否定だけでは足りない。",
        "うわさのひていだけではたりない。",
        "Недостаточно просто опровергнуть слух.",
        "It is not enough merely to deny the rumour.",
      ],
      [
        "うわさの否定だけでは足りない。",
        "うわさのひていだけではたりない。",
        "Одного заявления, что слух неверен, недостаточно.",
        "It is not enough merely to deny the rumour.",
      ],
    ),
    correction(
      "呼び出し",
      "よびだし",
      "full-course-vocabulary-supplemental-third-13:example:jmdict:1605990:呼び出し:よびだし",
      [
        "受付から呼び出しがあった。",
        "うけつけからよびだしがあった。",
        "Меня вызвали к стойке регистрации.",
        "There was a call for me at reception.",
      ],
      [
        "受付から呼び出しがあった。",
        "うけつけからよびだしがあった。",
        "Со стойки регистрации кого-то вызвали.",
        "Reception called for someone.",
      ],
    ),
  ],
} as const;
