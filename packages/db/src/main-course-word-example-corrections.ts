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

export const MAIN_COURSE_WORD_EXAMPLE_CORRECTIONS_LEVELS_TWENTY_TWO_TWENTY_FIVE = {
  version: "words-levels-twenty-two-twenty-five-example-corrections-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    correction(
      "合併",
      "がっぺい",
      "full-course-vocabulary-supplemental-first-13:example:jmdict:1578970:合併:がっぺい",
      [
        "二つの会社の合併が決まった。",
        "ふたつのかいしゃのがっぺいがきまった。",
        "Две компании решили объединиться.",
        "The two companies decided to merge.",
      ],
      [
        "二つの会社の合併が決まった。",
        "ふたつのかいしゃのがっぺいがきまった。",
        "Было решено, что две компании объединятся.",
        "It was decided that the two companies would merge.",
      ],
    ),
    correction(
      "合流",
      "ごうりゅう",
      "full-course-vocabulary-supplemental-third-14:example:jmdict:1285390:合流:ごうりゅう",
      [
        "駅前で友人と合流した。",
        "えきまえでゆうじんとごうりゅうした。",
        "Я встретился с другом у станции, и дальше мы пошли вместе.",
        "I met up with a friend in front of the station.",
      ],
      [
        "駅前で友人と合流した。",
        "えきまえでゆうじんとごうりゅうした。",
        "Я встретился с другом у станции.",
        "I met up with a friend in front of the station.",
      ],
    ),
    correction(
      "順当",
      "じゅんとう",
      "full-course-vocabulary-consolidation-11:example:jmdict:1615530:順当:じゅんとう",
      [
        "この結果は順当だと思う。",
        "このけっかはじゅんとうだとおもう。",
        "Думаю, это закономерный результат.",
        "I think this is the expected outcome.",
      ],
      [
        "この結果は順当だと思う。",
        "このけっかはじゅんとうだとおもう。",
        "Думаю, это закономерный результат.",
        "I think this outcome is about what you would expect.",
      ],
    ),
    correction(
      "意志",
      "いし",
      "full-course-vocabulary-supplemental-second-15:example:jmdict:1156560:意志:いし",
      [
        "本人の意志を確かめてから決めよう。",
        "ほんにんのいしをたしかめてからきめよう。",
        "Давайте сначала выясним, чего хочет сам человек, и потом решим.",
        "Let's decide after confirming what the person themselves wants.",
      ],
      [
        "彼の意志は固い。",
        "かれのいしはかたい。",
        "Он твёрд в своём решении.",
        "He is firm in his resolve.",
      ],
    ),
    correction(
      "治す",
      "なおす",
      "full-course-vocabulary-expansion-15:example:jmdict:2856318:治す:なおす",
      [
        "まずかぜを治すことが大切だ。",
        "まずかぜをなおすことがたいせつだ。",
        "Прежде всего важно вылечить простуду.",
        "First, it is important to cure the cold.",
      ],
      [
        "まずかぜを治すことが大切だ。",
        "まずかぜをなおすことがたいせつだ。",
        "Прежде всего важно вылечить простуду.",
        "The first priority is to get over the cold.",
      ],
    ),
    correction(
      "切ない",
      "せつない",
      "full-course-vocabulary-expansion-15:example:jmdict:1383770:切ない:せつない",
      [
        "このうたを聞くと切ない。",
        "このうたをきくとせつない。",
        "Когда слышу эту песню, мне щемяще грустно.",
        "Hearing this song makes my heart ache.",
      ],
      [
        "このうたを聞くと切ない。",
        "このうたをきくとせつない。",
        "Когда я слышу эту песню, у меня щемит сердце.",
        "Hearing this song makes my heart ache.",
      ],
    ),
    correction(
      "描写",
      "びょうしゃ",
      "full-course-vocabulary-deepening-18:example:jmdict:1490140:描写:びょうしゃ",
      [
        "この小説は描写が細かい。",
        "このしょうせつはびょうしゃがこまかい。",
        "В этом романе подробные описания.",
        "This novel is rich in detail.",
      ],
      [
        "この小説は描写が細かい。",
        "このしょうせつはびょうしゃがこまかい。",
        "В этом романе подробные описания.",
        "The descriptions in this novel are detailed.",
      ],
    ),
    correction(
      "生存",
      "せいぞん",
      "full-course-vocabulary-deepening-18:example:jmdict:1379230:生存:せいぞん",
      [
        "全員の生存が確認された。",
        "ぜんいんのせいぞんがかくにんされた。",
        "Подтвердилось, что все выжили.",
        "Everyone was confirmed to be alive.",
      ],
      [
        "全員の生存が確認された。",
        "ぜんいんのせいぞんがかくにんされた。",
        "Подтвердилось, что все живы.",
        "Everyone was confirmed to be alive.",
      ],
    ),
    correction(
      "著作権",
      "ちょさくけん",
      "full-course-vocabulary-followthrough-20:example:jmdict:1427100:著作権:ちょさくけん",
      [
        "写真の著作権を確認した。",
        "しゃしんのちょさくけんをかくにんした。",
        "Я проверил, кому принадлежат авторские права на фотографию.",
        "I checked the copyright status of the photo.",
      ],
      [
        "写真の著作権を確認した。",
        "しゃしんのちょさくけんをかくにんした。",
        "Я уточнил статус авторских прав на фотографию.",
        "I checked the copyright status of the photo.",
      ],
    ),
    correction(
      "視線",
      "しせん",
      "full-course-vocabulary-consolidation-12:example:jmdict:1312060:視線:しせん",
      [
        "子どもの視線は窓の外に向いていた。",
        "こどものしせんはまどのそとにむいていた。",
        "Ребёнок смотрел в окно.",
        "The child was looking out the window.",
      ],
      [
        "子どもの視線は窓の外に向いていた。",
        "こどものしせんはまどのそとにむいていた。",
        "Ребёнок смотрел на улицу через окно.",
        "The child was looking out the window.",
      ],
    ),
    correction(
      "主観的",
      "しゅかんてき",
      "full-course-vocabulary-extension-15:example:jmdict:1325210:主観的:しゅかんてき",
      [
        "色の評価は主観的になりやすい。",
        "いろのひょうかはしゅかんてきになりやすい。",
        "Оценка цвета легко оказывается субъективной.",
        "Judgments about color tend to be subjective.",
      ],
      [
        "色の評価は主観的になりやすい。",
        "いろのひょうかはしゅかんてきになりやすい。",
        "Оценка цвета часто бывает субъективной.",
        "Judgments about color tend to be subjective.",
      ],
    ),
    correction(
      "重み",
      "おもみ",
      "full-course-vocabulary-extension-15:example:jmdict:1589410:重み:おもみ",
      [
        "先生の言葉には重みがあった。",
        "せんせいのことばにはおもみがあった。",
        "В словах преподавателя чувствовался вес.",
        "The teacher's words carried weight.",
      ],
      [
        "先生の言葉には重みがあった。",
        "せんせいのことばにはおもみがあった。",
        "Слова преподавателя имели вес.",
        "The teacher's words carried weight.",
      ],
    ),
    correction(
      "本土",
      "ほんど",
      "full-course-vocabulary-supplemental-first-15:example:jmdict:1627340:本土:ほんど",
      [
        "島から本土へ船で渡った。",
        "しまからほんどへふねでわたった。",
        "С острова мы переправились на основную землю на пароме.",
        "We took a ferry from the island to the mainland.",
      ],
      [
        "島から本土へ船で渡った。",
        "しまからほんどへふねでわたった。",
        "Мы переправились на судне с острова на большую землю.",
        "We went by boat from the island to the mainland.",
      ],
    ),
    correction(
      "全速力",
      "ぜんそくりょく",
      "full-course-vocabulary-supplemental-second-16:example:jmdict:1395640:全速力:ぜんそくりょく",
      [
        "駅まで全速力で走った。",
        "えきまでぜんそくりょくではしった。",
        "Я бежал до станции изо всех сил.",
        "I ran to the station at full speed.",
      ],
      [
        "駅まで全速力で走った。",
        "えきまでぜんそくりょくではしった。",
        "Я бежал до станции так быстро, как только мог.",
        "I ran to the station at full speed.",
      ],
    ),
    correction(
      "間柄",
      "あいだがら",
      "full-course-vocabulary-supplemental-second-16:example:jmdict:1215660:間柄:あいだがら",
      [
        "困ったときは助け合う間柄だ。",
        "こまったときはたすけあうあいだがらだ。",
        "У нас такие отношения, что в трудную минуту мы выручаем друг друга.",
        "We're close enough to help each other when things get difficult.",
      ],
      [
        "困ったときは助け合う間柄だ。",
        "こまったときはたすけあうあいだがらだ。",
        "У нас такие отношения, что в трудную минуту мы выручаем друг друга.",
        "We have the kind of relationship where we help each other when things get tough.",
      ],
    ),
    correction(
      "重症",
      "じゅうしょう",
      "full-course-vocabulary-supplemental-second-16:example:jmdict:1336310:重症:じゅうしょう",
      [
        "記事には重症の患者が増えたと書いてあった。",
        "きじにはじゅうしょうのかんじゃがふえたとかいてあった。",
        "В статье говорилось, что тяжёлых пациентов стало больше.",
        "The article said there were more patients in serious condition.",
      ],
      [
        "記事には重症の患者が増えたと書いてあった。",
        "きじにはじゅうしょうのかんじゃがふえたとかいてあった。",
        "В статье говорилось, что пациентов в тяжёлом состоянии стало больше.",
        "The article said there were more patients in serious condition.",
      ],
    ),
    correction(
      "連名",
      "れんめい",
      "full-course-vocabulary-supplemental-third-16:example:jmdict:1781740:連名:れんめい",
      [
        "住民の連名で要望書を出した。",
        "じゅうみんのれんめいでようぼうしょをだした。",
        "Жители подписали и подали коллективное обращение.",
        "Residents submitted a jointly signed request.",
      ],
      [
        "住民の連名で要望書を出した。",
        "じゅうみんのれんめいでようぼうしょをだした。",
        "Обращение подали за подписями жителей.",
        "A written request was submitted with the residents' signatures.",
      ],
    ),
  ],
} as const;
