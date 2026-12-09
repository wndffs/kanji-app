import type { Prisma } from "@prisma/client";
import { normalizeMeaning, validateAnswer } from "@kanji-srs/japanese";

import type { MainCourseEditorialEntry } from "./main-course-editorial-entry";
import type { EditorialMeaningBlock } from "./starter-lesson-editorial";

function guard(
  character: string,
  reading: string,
  ...meaningBlocks: EditorialMeaningBlock[]
): MainCourseEditorialEntry & { readonly meaningBlocks: readonly EditorialMeaningBlock[] } {
  return {
    itemKey: `kanji:${character}`,
    kind: "KANJI",
    character,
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

export const MAIN_COURSE_MEANING_GUARD_EDITORIAL = {
  version: "main-course-meaning-guard-editorial-01",
  sourceSnapshotVersion: "2026-10-31",
  entries: [
    guard("熟", "じゅく", ru("согревать", "Warming is not maturing or ripening.")),
    guard("澄", "す", ru("становиться непрозрачным", "Opposite of becoming clear.")),
    guard("擬", "ぎ", en("stimulate", "Stimulation is not simulation or imitation.")),
    guard(
      "漏",
      "も",
      ru("прокачиваться", "Improving a skill is not leaking."),
      ru("просаживаться", "Sagging or subsiding is not leaking."),
      en("sweep out", "Sweeping or clearing is not leaking."),
      en("sleep out", "Sleeping away from home is not leaking."),
    ),
    guard(
      "侮",
      "あなど",
      ru("не оценивать", "Not assessing is not scorning or underestimating."),
      en("look down at", "The direction of a gaze does not imply contempt."),
    ),
    guard("膳", "ぜん", ru("поднос с водой", "A water tray does not express a meal tray.")),
    guard("綴", "つづ", ru("писать тест", "Writing a test is not the general sense of composing.")),
    guard("楼", "ろう", ru("верхний этап", "A stage of a process is not a building or storey.")),
    guard("錬", "れん", en("refine medal", "A medal is not the material in refining metal.")),
    guard("隼", "はやぶさ", en("peregrine falconry", "Falconry is an activity, not the bird.")),
    guard("渚", "なぎさ", en("water's ledge", "A ledge does not denote the water's edge.")),
    guard("雛", "ひな", en("festival ball", "A ball is not a hina doll.")),
    guard("只", "ただ", en("free of change", "Not the taught no-payment sense.")),
    guard("樫", "かし", ru("вечнозелёный бук", "A beech is not an evergreen oak.")),
    guard("爽", "さわ", ru("освещающий", "Lighting something is not refreshing it.")),
    guard("爵", "しゃく", en("title of mobility", "Mobility is not rank or nobility.")),
    guard("舷", "げん", en("side of a shop", "The side of a shop is not the side of a ship.")),
  ],
} as const;

export function planEditorialMeaningBlocks(
  entry: { readonly itemKey: string; readonly meaningBlocks: readonly EditorialMeaningBlock[] },
  acceptedAnswers: readonly string[],
  blockedAnswers: readonly string[],
) {
  const seen = new Set<string>();
  const pending = [];
  for (const { text, locale, reason } of entry.meaningBlocks) {
    const normalizedText = normalizeMeaning(text, locale);
    if (!normalizedText || seen.has(normalizedText) || !reason.trim() || /[,;|/]/u.test(text)) {
      throw new Error(`Invalid editorial meaning block: ${entry.itemKey}.`);
    }
    seen.add(normalizedText);
    const result = validateAnswer({ answerKind: "meaning", answer: text, acceptedAnswers });
    if (result.result === "correct") {
      throw new Error(
        `Editorial meaning block conflicts with an accepted answer: ${entry.itemKey}.`,
      );
    }
    if (
      validateAnswer({ answerKind: "meaning", answer: text, acceptedAnswers, blockedAnswers })
        .result === "blocked"
    ) {
      continue;
    }
    if (result.result !== "typo") {
      throw new Error(`Editorial meaning block no longer reproduces a typo: ${entry.itemKey}.`);
    }
    pending.push({ text, normalizedText, reason });
  }
  return pending;
}

type MeaningBlockTarget = {
  readonly learningItemId: string;
  readonly itemKey: string;
  readonly meaningBlocks: readonly EditorialMeaningBlock[];
};

export async function planPublishedMeaningBlocks(
  db: Pick<Prisma.TransactionClient, "learningCard">,
  targets: readonly MeaningBlockTarget[],
): Promise<Prisma.BlockedAnswerCreateManyInput[]> {
  if (targets.length === 0) return [];
  const itemIds = targets.map(({ learningItemId }) => learningItemId);
  if (new Set(itemIds).size !== targets.length) {
    throw new Error("Duplicate editorial meaning block target.");
  }
  const cards = await db.learningCard.findMany({
    where: {
      learningItemId: { in: itemIds },
      cardType: "REVIEW",
      promptType: "MEANING",
      answerType: "MEANING",
      locale: "ru-RU",
    },
    select: {
      id: true,
      learningItemId: true,
      answers: { where: { answerKind: "MEANING" }, select: { text: true } },
      blockedAnswers: { select: { text: true } },
    },
  });
  return targets.flatMap((target) => {
    const matches = cards.filter(({ learningItemId }) => learningItemId === target.learningItemId);
    const card = matches[0];
    if (matches.length !== 1 || !card || card.answers.length === 0) {
      throw new Error(
        `Editorial meaning block requires one existing review card: ${target.itemKey}.`,
      );
    }
    return planEditorialMeaningBlocks(
      target,
      card.answers.map(({ text }) => text),
      card.blockedAnswers.map(({ text }) => text),
    ).map((block) => ({ ...block, learningCardId: card.id, sourceKind: "PROJECT_AUTHORED" }));
  });
}
