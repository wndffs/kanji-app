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

export const MAIN_COURSE_EXACT_WORD_MEANINGS_FOLLOWUP = {
  version: "words-levels-fifteen-twenty-exact-meanings-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word(
      "繰る",
      "くる",
      ru("наматывать", "Reeling thread in the example."),
      en("to reel in", "Reeling thread in the example."),
    ),
    word(
      "曇る",
      "くもる",
      ru("запотевать", "Condensation makes a window cloudy in the usage note."),
      en("to fog up", "A window becoming foggy is the usage taught in the note."),
    ),
    word(
      "暇",
      "ひま",
      ru("свободен", "Having spare time in the scheduling context."),
      en("not busy", "Having time free in the scheduling context."),
    ),
    word(
      "薄弱",
      "はくじゃく",
      ru("неубедительный", "A weak basis or evidence does not convince."),
      en("weak", "The kind of weakness described in the context."),
    ),
    word(
      "不安",
      "ふあん",
      ru("тревожно", "Feeling anxiety or unease."),
      en("uneasy", "Anxious or not at ease."),
    ),
    word("困難", "こんなん", ru("трудно", "The example says something is difficult to do alone.")),
    word(
      "当局",
      "とうきょく",
      ru("органы власти", "The authorities concerned in the example."),
      en("authorities", "The authorities in charge of the matter."),
    ),
    word(
      "産業",
      "さんぎょう",
      ru("отрасль экономики", "An industry or economic sector, not limited to manufacturing."),
    ),
    word(
      "急増",
      "きゅうぞう",
      ru("резкий рост", "A sharp, rapid increase."),
      en("sharp rise", "A rapid increase in quantity."),
    ),
    word("近く", "ちかく", ru("недалеко", "A location nearby.")),
    word("会員", "かいいん", ru("член клуба", "A club member in the example.")),
    word("社長", "しゃちょう", ru("руководитель компании", "The head of the company.")),
    word(
      "高める",
      "たかめる",
      ru("повысить", "To raise a level or improve a quality."),
      en("to improve a quality", "To raise the level of a quality, as in the example."),
    ),
    word(
      "濡れる",
      "ぬれる",
      en("to get wet", "Becoming wet, rather than making something else wet."),
    ),
    word(
      "曲げる",
      "まげる",
      ru("согнуть", "Transitive bending of an object."),
      en("to bend", "The action of bending an object."),
    ),
    word(
      "口ごもる",
      "くちごもる",
      ru("замяться", "Hesitating in one's speech."),
      en("to falter", "Falters while trying to speak."),
    ),
    word(
      "不意",
      "ふい",
      ru("внезапно", "The adverbial use 不意に in the example."),
      ru("неожиданно", "The adverbial use 不意に in the example."),
      en("suddenly", "Without warning, the adverbial use taught in the example."),
      en("unexpected", "The adjective for the same surprise sense."),
    ),
    word(
      "安易",
      "あんい",
      ru(
        "необдуманный",
        "The critical sense in the lesson: an overly easy approach without due thought.",
      ),
      en("ill-considered", "The critical sense used about choices or conclusions."),
    ),
    word("給与", "きゅうよ", ru("зарплата", "Pay from employment.")),
    word("貸す", "かす", ru("дать на время", "Lending something for a limited time.")),
    word("間", "あいだ", ru("пространство между", "The space between the objects in the example.")),
    word("賃金", "ちんぎん", ru("зарплата", "Wages or pay received for work.")),
    word("庭", "にわ", ru("сад", "The garden by the house in the example.")),
    word("当てる", "あてる", ru("приложить", "Bringing the hand into contact with the window.")),
    word("怒らせる", "おこらせる", ru("рассердить", "Causing another person to become angry.")),
    word(
      "陸上",
      "りくじょう",
      ru("суша", "The ground or land sense, distinct from the athletics abbreviation."),
    ),
    word(
      "振り返る",
      "ふりかえる",
      ru("оглянуться", "The physical action of turning to look back."),
    ),
    word(
      "抱える",
      "かかえる",
      ru("иметь проблему", "The figurative 問題を抱える use taught in the note."),
      en("have a problem", "The figurative use of the verb for carrying a problem."),
      en("to have a problem", "The same figurative use in infinitive form."),
    ),
    word(
      "滑る",
      "すべる",
      ru("быть скользким", "The condition of the floor in the example."),
      en("be slippery", "The condition of the floor in the example."),
      en("to be slippery", "The same condition of a surface in infinitive form."),
    ),
    word(
      "煙る",
      "けむる",
      ru("быть в дымке", "The hazy appearance of the mountains in the example."),
    ),
    word(
      "土器",
      "どき",
      ru("глиняный сосуд", "A specific earthenware vessel, matching the example."),
    ),
    word("確認", "かくにん", en("checking", "Checking or verifying the reservation.")),
    word(
      "団体",
      "だんたい",
      ru("группа", "A group or organization of people."),
      en("group", "An organized group of people."),
    ),
    word("違う", "ちがう", ru("быть другим", "The two things differ in color in the example.")),
    word(
      "優しい",
      "やさしい",
      ru("мягкий в обращении", "Kind or gentle in attitude toward others."),
    ),
    word("改札", "かいさつ", ru("проверка билетов", "The ticket-checking process or its gates.")),
    word(
      "払う",
      "はらう",
      ru("оплатить", "To pay the fee in the example."),
      en("to pay", "The infinitive of the taught payment action."),
    ),
    word(
      "優遇",
      "ゆうぐう",
      ru(
        "предоставление льгот",
        "Preferential treatment in the form of benefits or favorable terms.",
      ),
      en("favorable treatment", "Treating an eligible group more favorably."),
    ),
    word(
      "満たす",
      "みたす",
      ru("соответствовать требованиям", "Meeting the stated conditions to apply."),
    ),
    word(
      "割",
      "わり",
      ru("десять процентов", "One 割 is one tenth, or ten percent."),
      en("ten percent", "One 割 is one tenth, or ten percent."),
    ),
    word(
      "報いる",
      "むくいる",
      ru("отплатить", "Repaying a person's kindness or support."),
      ru("отблагодарить", "Repaying a person's kindness or support."),
    ),
    word(
      "断り",
      "ことわり",
      ru("предварительное уведомление", "Prior notice, the sense of 断りもなく in the example."),
    ),
  ],
} as const;

export const MAIN_COURSE_EXACT_WORD_MEANINGS_LEVELS_TWENTY_TWO_TWENTY_THREE = {
  version: "words-levels-twenty-two-twenty-three-exact-meanings-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word(
      "守備",
      "しゅび",
      ru("защита", "Protection as defense, the function illustrated by guarding the castle."),
      en("defence", "British spelling of the primary answer."),
    ),
    word(
      "型",
      "かた",
      ru("форма", "The mold or form used to shape the chocolate in the example."),
      en("mould", "British spelling of the primary answer."),
    ),
    word("典型的", "てんけいてき", ru("характерный", "Characteristic of its type; typical.")),
    word(
      "接する",
      "せっする",
      ru("примыкать", "The park abuts the river."),
      en("to adjoin", "The park lies directly alongside the river."),
    ),
    word("一杯", "いっぱい", ru("один бокал", "One glassful of a drink.")),
    word("手洗い", "てあらい", en("washing hands", "Washing one's hands before eating.")),
    word("合流", "ごうりゅう", en("meeting up", "Joining someone at the station in the example.")),
    word(
      "写生",
      "しゃせい",
      en("sketching from life", "Drawing the actual tree rather than a copy."),
    ),
    word(
      "告白",
      "こくはく",
      ru("признание в любви", "A declaration of romantic feelings, one of the selected senses."),
      en("declaration of love", "A declaration of romantic feelings, not a generic announcement."),
    ),
    word(
      "救い",
      "すくい",
      ru("облегчение", "Relief or solace offered by the friend's words."),
      en("comfort", "Solace offered by the friend's words in the example."),
    ),
    word(
      "口径",
      "こうけい",
      ru("внутренний диаметр", "The internal opening diameter of the tube."),
    ),
    word("勤め", "つとめ", ru("работа", "Employment or the work one is returning home from.")),
  ],
} as const;

export const MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FOUR = {
  version: "words-level-twenty-four-exact-meanings-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word(
      "渡航",
      "とこう",
      ru("поездка за границу", "Travel to another country, including travel by sea."),
      en("travel abroad", "Going overseas, not necessarily by ship."),
    ),
    word("治す", "なおす", ru("вылечить", "The completed action of curing the illness.")),
    word(
      "異国",
      "いこく",
      ru("иностранная страна", "A foreign country, referred to as a foreign land."),
    ),
    word("互いに", "たがいに", ru("друг другу", "The reciprocal action of helping each other.")),
    word("船", "ふね", en("vessel", "A boat or ship, as in the journey to the island.")),
    word(
      "駅",
      "えき",
      ru("станция метро", "A station on an urban railway."),
      en("subway station", "A station on an urban railway."),
    ),
    word("区", "く", ru("район", "The administrative district or ward in the example.")),
    word(
      "事典",
      "じてん",
      ru("энциклопедический словарь", "A reference arranged around subjects and concepts."),
    ),
    word("組合", "くみあい", ru("кооператив", "A cooperative, one of the selected associations.")),
    word("住居", "じゅうきょ", ru("место жительства", "The dwelling or place where one lives.")),
    word(
      "的確",
      "てきかく",
      ru("уместный", "Well judged and suitable, as in apt advice."),
      en("appropriate", "Well judged and suited to the circumstances."),
    ),
    word(
      "聞こえる",
      "きこえる",
      ru("слышно", "Something is audible, as the birds in the example."),
    ),
    word(
      "千切れる",
      "ちぎれる",
      ru("рваться", "To tear apart, said of the cord rather than the person pulling it."),
      ru("порваться", "To snap apart, said of the cord itself."),
    ),
  ],
} as const;

export const MAIN_COURSE_EXACT_WORD_MEANINGS_LEVEL_TWENTY_FIVE = {
  version: "words-level-twenty-five-exact-meanings-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    word("歌う", "うたう", en("sing", "The base form of the verb to sing.")),
    word(
      "解析",
      "かいせき",
      ru("анализ", "Analysis of the results in the example."),
      ru("разбор данных", "Examination of the data or results."),
    ),
    word(
      "線路",
      "せんろ",
      ru("рельсы", "The railway tracks visible in the example."),
      ru("железнодорожный путь", "The physical track used by trains."),
      en("railway line", "The physical railway line, not a particular service."),
    ),
    word(
      "小切手",
      "こぎって",
      ru("чек", "A check payable by a bank; a store receipt is excluded."),
    ),
    word(
      "予断",
      "よだん",
      ru("прогноз", "A prediction made before the outcome is known."),
      en("prediction", "An advance judgment about an outcome."),
    ),
    word(
      "祭日",
      "さいじつ",
      ru("государственный праздник", "An everyday use referring to a public holiday."),
    ),
    word(
      "市政",
      "しせい",
      ru("муниципальное управление", "Administration at city level."),
      en("municipal administration", "Administration at city level."),
    ),
    word("切り口", "きりくち", ru("срез", "The exposed cut surface of the wood in the example.")),
    word(
      "既定",
      "きてい",
      ru("уже установленный", "Already set, as with the procedure in the example."),
      ru("определённый заранее", "Fixed before the work begins."),
    ),
    word(
      "重症",
      "じゅうしょう",
      ru("тяжёлая болезнь", "A severe illness or case."),
      en("serious illness", "A severe illness or case."),
    ),
    word(
      "甘やかす",
      "あまやかす",
      ru("избаловать", "To spoil a child through indulgence."),
      en("to spoil", "The infinitive of the taught verb."),
      en("to pamper", "To overindulge a child."),
    ),
    word(
      "住まい",
      "すまい",
      ru("жилище", "A place where one lives."),
      en("place to live", "A house, apartment, or other dwelling."),
    ),
    word(
      "連名",
      "れんめい",
      ru("за совместной подписью", "With the signatures of multiple people."),
      en("jointly signed", "Signed by multiple people."),
    ),
  ],
} as const;
