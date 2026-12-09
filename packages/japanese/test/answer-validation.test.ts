import { describe, expect, it } from "vitest";

import {
  answerValidationPackageStatus,
  BASIC_KANA,
  calculateStringDistance,
  isConservativeTypo,
  findBasicKana,
  findKana,
  isMeaningAccepted,
  isReadingAccepted,
  katakanaToHiragana,
  normalizeEnglishMeaning,
  normalizeJapaneseReading,
  normalizeKana,
  normalizeMeaning,
  normalizeRomaji,
  normalizeRussianMeaning,
  splitRussianMeaningList,
  listBasicKana,
  listKana,
  isKanaRomajiAccepted,
  validateAnswer,
} from "../src";

describe("answer validation package status", () => {
  it("marks answer validation behavior as implemented", () => {
    expect(answerValidationPackageStatus).toEqual({
      packageName: "@kanji-srs/japanese",
      implemented: true,
    });
  });
});

describe("Japanese reading normalization", () => {
  it("converts katakana to hiragana", () => {
    expect(katakanaToHiragana("アイウエオヴヶ")).toBe("あいうえおゔゖ");
    expect(normalizeKana(" カン ジ ")).toBe("かん じ");
  });

  it("normalizes whitespace for reading comparison", () => {
    expect(normalizeJapaneseReading("　カ ン\tジ\n")).toBe("かんじ");
    expect(
      isReadingAccepted({
        answer: "　カ ン\tジ\n",
        acceptedAnswers: ["かんじ"],
      }),
    ).toBe(true);
  });

  it("supports user private accepted readings", () => {
    const result = validateAnswer({
      answerKind: "reading",
      answer: "じっぷん",
      acceptedAnswers: ["じゅっぷん"],
      userAcceptedAnswers: ["じっぷん"],
    });

    expect(result).toMatchObject({
      accepted: true,
      result: "correct",
      matchSource: "user",
      reason: "user-exact-match",
    });
  });

  it("rejects blocked readings before accepted answers", () => {
    const result = validateAnswer({
      answerKind: "reading",
      answer: "にほん",
      acceptedAnswers: ["にほん"],
      blockedAnswers: ["ニホン"],
    });

    expect(result).toMatchObject({
      accepted: false,
      result: "blocked",
      matchedAnswer: "ニホン",
    });
  });
});

describe("basic kana catalogue", () => {
  it("contains the 46 modern basic characters for each script", () => {
    expect(BASIC_KANA).toHaveLength(92);
    expect(listBasicKana("hiragana")).toHaveLength(46);
    expect(listBasicKana("katakana")).toHaveLength(46);
  });

  it("keeps modified and combined sounds as independent learning targets", () => {
    expect(listKana("hiragana")).toHaveLength(115);
    expect(listKana("katakana")).toHaveLength(113);
    expect(findKana("ひ")).toMatchObject({ romaji: "hi", variant: "basic" });
    expect(findKana("び")).toMatchObject({
      romaji: "bi",
      variant: "dakuten",
      baseCharacter: "ひ",
    });
    expect(findKana("ぴ")).toMatchObject({
      romaji: "pi",
      variant: "handakuten",
      baseCharacter: "ひ",
    });
    expect(findBasicKana("び")).toBeNull();
    expect(findKana("きゃ")).toMatchObject({
      romaji: "kya",
      variant: "yoon",
      baseCharacter: "き",
    });
    expect(isKanaRomajiAccepted(findKana("しゃ")!, "sya")).toBe(true);
    expect(findKana("っか")).toMatchObject({
      romaji: "kka",
      variant: "sokuon",
      baseCharacter: "っ",
    });
    expect(findKana("おう")).toMatchObject({
      romaji: "ou",
      variant: "long-vowel",
      baseCharacter: "お",
    });
    expect(findKana("オー")).toMatchObject({
      romaji: "oo",
      variant: "long-vowel",
      baseCharacter: "オ",
    });
    expect(isKanaRomajiAccepted(findKana("おう")!, "ō")).toBe(true);
  });

  it("accepts canonical and common alternative romaji", () => {
    const shi = findBasicKana("し");
    const tsu = findBasicKana("ツ");

    expect(shi).not.toBeNull();
    expect(tsu).not.toBeNull();
    expect(isKanaRomajiAccepted(shi!, " SHI ")).toBe(true);
    expect(isKanaRomajiAccepted(shi!, "si")).toBe(true);
    expect(isKanaRomajiAccepted(tsu!, "tu")).toBe(true);
    expect(isKanaRomajiAccepted(tsu!, "su")).toBe(false);
    expect(normalizeRomaji(" t-su ")).toBe("tsu");
  });
});

describe("Russian meaning normalization", () => {
  it("normalizes case, punctuation, and whitespace", () => {
    expect(normalizeRussianMeaning("  БОЛЬШОЙ!!\tдом  ")).toBe("большой дом");
  });

  it("normalizes е and ё", () => {
    expect(normalizeRussianMeaning("Ёлка")).toBe("елка");
    expect(isMeaningAccepted({ answer: "елка", acceptedAnswers: ["ёлка"] })).toBe(true);
  });

  it("can split the learner's alternatives without splitting global meaning labels", () => {
    expect(splitRussianMeaningList("дом, жилище; хата")).toEqual(["дом", "жилище", "хата"]);
    expect(isMeaningAccepted({ answer: "дом, жилище", acceptedAnswers: ["жилище"] })).toBe(true);
    expect(isMeaningAccepted({ answer: "жилище", acceptedAnswers: ["дом, жилище"] })).toBe(false);
    expect(isMeaningAccepted({ answer: "дом, жилище", acceptedAnswers: ["дом, жилище"] })).toBe(
      true,
    );
  });

  it.each([
    ["больше, чем остальные", ["больше", "чем остальные", "больше, чем вчера"]],
    ["clothing, food, and shelter", ["clothing", "food", "and shelter"]],
  ])("preserves a curated phrase as one answer: %s", (label, fragments) => {
    const check = (answer: string) =>
      validateAnswer({ answerKind: "meaning", answer, acceptedAnswers: [label] });
    expect(check(label)).toMatchObject({ result: "correct" });
    expect(check(label.replaceAll(",", ""))).toMatchObject({ result: "correct" });
    expect(check(`unused alternative; ${label}`)).toMatchObject({ result: "correct" });
    for (const fragment of fragments) {
      expect(check(fragment)).toMatchObject({ result: "wrong" });
    }
  });

  it("still rejects a blocked alternative when a valid phrase is present", () => {
    expect(
      validateAnswer({
        answerKind: "meaning",
        answer: "больше, чем остальные; меньше",
        acceptedAnswers: ["больше, чем остальные"],
        blockedAnswers: ["меньше"],
      }),
    ).toMatchObject({ result: "blocked" });
  });

  it("accepts global synonyms", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "жилище",
      acceptedAnswers: ["дом", "жилище"],
    });

    expect(result).toMatchObject({
      accepted: true,
      result: "correct",
      matchedAnswer: "жилище",
      matchSource: "global",
    });
  });

  it("accepts user private meanings", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "хата",
      acceptedAnswers: ["дом"],
      userAcceptedAnswers: ["хата"],
    });

    expect(result).toMatchObject({
      accepted: true,
      result: "correct",
      matchedAnswer: "хата",
      matchSource: "user",
      reason: "user-exact-match",
    });
  });

  it("rejects blocked meanings before exact or fuzzy acceptance", () => {
    const exactBlocked = validateAnswer({
      answerKind: "meaning",
      answer: "дом",
      acceptedAnswers: ["дом"],
      blockedAnswers: ["дом"],
    });
    const typoBlocked = validateAnswer({
      answerKind: "meaning",
      answer: "электричетво",
      acceptedAnswers: ["электричество"],
      blockedAnswers: ["электричетво"],
    });

    expect(exactBlocked).toMatchObject({
      accepted: false,
      result: "blocked",
      matchedAnswer: "дом",
    });
    expect(typoBlocked).toMatchObject({
      accepted: false,
      result: "blocked",
      matchedAnswer: "электричетво",
    });
  });
});

describe("English meaning normalization", () => {
  it("normalizes case, punctuation, and whitespace", () => {
    expect(normalizeEnglishMeaning("  Big... HOUSE!! ")).toBe("big house");
    expect(normalizeMeaning("SCHOOL", "en-US")).toBe("school");
  });

  it("accepts English user private meanings", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "single stroke",
      acceptedAnswers: ["one"],
      userAcceptedAnswers: ["single stroke"],
    });

    expect(result).toMatchObject({
      accepted: true,
      result: "correct",
      matchedAnswer: "single stroke",
      matchSource: "user",
      reason: "user-exact-match",
    });
  });

  it("rejects global blocked answers before exact private answers", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "line",
      acceptedAnswers: ["one"],
      userAcceptedAnswers: ["line"],
      blockedAnswers: ["line"],
    });

    expect(result).toMatchObject({
      accepted: false,
      result: "blocked",
      matchedAnswer: "line",
    });
  });
});

describe("conservative typo handling", () => {
  it("accepts normalized bilingual exact aliases without making them typo candidates", () => {
    const check = (answer: string, blockedAnswers: string[] = []) =>
      validateAnswer({
        answerKind: "meaning",
        answer,
        acceptedAnswers: ["reconstruction"],
        exactOnlyMeaningAnswers: ["реставрация здания", "building restoration"],
        blockedAnswers,
      });

    expect(check("  РЕСТАВРАЦИЯ   здания! ")).toMatchObject({ result: "correct" });
    expect(check("Building restoration.")).toMatchObject({
      result: "correct",
      matchSource: "global",
    });
    expect(check("building restorationn")).toMatchObject({ result: "wrong" });
    expect(check("реставрация заданий")).toMatchObject({ result: "wrong" });
    expect(check("reconstructon")).toMatchObject({ result: "typo" });
    expect(check("building restoration", ["Building restoration"])).toMatchObject({
      result: "blocked",
    });
  });

  it.each([
    ["входить", "выходить"],
    ["immoral", "immortal"],
    ["causal", "casual"],
  ])(
    "requires exact short meanings instead of accepting semantic near-words: %s",
    (answer, accepted) => {
      expect(
        validateAnswer({ answerKind: "meaning", answer, acceptedAnswers: [accepted] }).accepted,
      ).toBe(false);
    },
  );
  it("calculates string distance", () => {
    expect(calculateStringDistance("кот", "кит")).toBe(1);
    expect(calculateStringDistance("электричество", "электричетво")).toBe(1);
  });

  it("accepts conservative typos for long meanings", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "электричетво",
      acceptedAnswers: ["электричество"],
    });

    expect(result).toMatchObject({
      accepted: true,
      result: "typo",
      matchedAnswer: "электричество",
      distance: 1,
      reason: "conservative-typo",
    });
  });

  it("rejects typos for short or ambiguous meanings", () => {
    expect(isConservativeTypo("дым", "дом")).toBe(false);

    const result = validateAnswer({
      answerKind: "meaning",
      answer: "дым",
      acceptedAnswers: ["дом"],
    });

    expect(result).toMatchObject({
      accepted: false,
      result: "wrong",
      matchedAnswer: null,
    });
  });

  it("can disable typo tolerance", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "электричетво",
      acceptedAnswers: ["электричество"],
      typoTolerance: {
        enabled: false,
      },
    });

    expect(result.accepted).toBe(false);
    expect(result.result).toBe("wrong");
  });
});

describe("validateAnswer", () => {
  it("validates reading and meaning cards through one API", () => {
    const reading = validateAnswer({
      answerKind: "reading",
      answer: "ガク",
      acceptedAnswers: ["がく"],
    });
    const meaning = validateAnswer({
      answerKind: "meaning",
      answer: "учеба",
      acceptedAnswers: ["учёба"],
    });

    expect(reading).toMatchObject({
      answerKind: "reading",
      accepted: true,
      normalizedAnswer: "がく",
    });
    expect(meaning).toMatchObject({
      answerKind: "meaning",
      accepted: true,
      normalizedAnswer: "учеба",
    });
  });

  it("rejects wrong meanings", () => {
    const result = validateAnswer({
      answerKind: "meaning",
      answer: "река",
      acceptedAnswers: ["дом"],
    });

    expect(result).toMatchObject({
      accepted: false,
      result: "wrong",
      reason: "no-match",
    });
  });
});
