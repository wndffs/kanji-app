import type { MainCourseWordEditorialEntry } from "./main-course-word-editorial-entry";
import type { EditorialMeaningAlias } from "./starter-lesson-editorial";

function word(
  expression: string,
  reading: string,
  ...exactMeaningAliases: EditorialMeaningAlias[]
): MainCourseWordEditorialEntry {
  return {
    itemKey: `word:${expression}:${reading}`,
    expression,
    reading,
    hints: {},
    exactMeaningAliases,
  };
}

function ru(text: string, reason: string): EditorialMeaningAlias {
  return { text, locale: "ru-RU", reason };
}

function en(text: string, reason: string): EditorialMeaningAlias {
  return { text, locale: "en-US", reason };
}

export const MAIN_COURSE_EXACT_WORD_MEANINGS = {
  version: "words-levels-six-fourteen-exact-meanings-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word(
      "王",
      "おう",
      ru("монарх", "A sovereign ruler, consistent with the king of a country."),
      en("monarch", "A synonym for the ruler in the example."),
    ),
    word("現在", "げんざい", ru("сейчас", "The current moment."), en("now", "The current moment.")),
    word("手提げ", "てさげ", en("handbag", "A bag with a handle carried in the hand.")),
    word("呼ぶ", "よぶ", ru("окликнуть", "One way to call out to another person.")),
    word(
      "構う",
      "かまう",
      ru(
        "уделять внимание",
        "Attending to a matter, as in そんなことに構う, not looking after someone.",
      ),
    ),
    word("育てる", "そだてる", ru("воспитывать", "The transitive action of raising a child.")),
    word(
      "喜んで",
      "よろこんで",
      ru("с радостью", "A willing and glad response to an offer."),
      en("willingly", "A willing response to an offer."),
    ),
    word(
      "若年",
      "じゃくねん",
      en("young age", "The age of a young person, the sense used in the example."),
    ),
    word(
      "再生",
      "さいせい",
      en("recovery", "Restoration to a viable state, as in forest recovery."),
    ),
    word(
      "望む",
      "のぞむ",
      ru("надеяться", "Hoping for an outcome, as in the example of a prompt solution."),
      en("to hope for", "Hoping for a particular outcome."),
    ),
    word(
      "要するに",
      "ようするに",
      ru("суть в том что", "Introduces a concise statement of the main point."),
      en("in essence", "Introduces a concise statement of the main point."),
    ),
    word(
      "育児",
      "いくじ",
      ru("уход за детьми", "Caring for children in daily life."),
      en("child-rearing", "Raising children, including their everyday care."),
    ),
    word(
      "高音",
      "こうおん",
      ru("высокий тон", "A high-pitched sound."),
      en("high-pitched tone", "A high-pitched sound."),
    ),
    word(
      "花",
      "はな",
      en("flowers", "The noun has no marked singular or plural; the example gives flowers."),
    ),
    word(
      "何で",
      "なんで",
      ru(
        "зачем",
        "Casual 'what for' when asking about a reason or purpose, not the means of travel.",
      ),
    ),
    word(
      "復興",
      "ふっこう",
      ru("восстановление", "Recovering or rebuilding after damage or decline."),
      en("rebuilding", "Reconstruction, as in the example about the town."),
      en("recovery", "Recovering from damage or decline, as in the town's recovery."),
    ),
    word("満了", "まんりょう", en("expiry", "The scheduled end of the contract term.")),
    word(
      "会う",
      "あう",
      ru(
        "встретить",
        "Meeting the teacher, the same event as встречаться or встретиться in context.",
      ),
    ),
    word(
      "国境",
      "こっきょう",
      en("border", "Ordinary short form for the national border in the example."),
    ),
    word("行", "ぎょう", en("line", "A line of text, as in writing a name on the next line.")),
    word("不仲", "ふなか", ru("разлад", "Being on bad terms with someone.")),
    word(
      "契約書",
      "けいやくしょ",
      en("contract", "A contract as the written document that is read or signed."),
    ),
    word(
      "突破",
      "とっぱ",
      ru("превышение порога", "Passing a numerical threshold, one of the selected senses."),
      en("exceeding a threshold", "Passing a numerical threshold, one of the selected senses."),
    ),
  ],
} as const;
