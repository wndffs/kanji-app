import { setTimeout as delay } from "node:timers/promises";
import { PrismaClient } from "@prisma/client";

import {
  applyFoundationBasicsEditorial,
  applyFoundationCompletionEditorial,
  applyFoundationLevelEightEditorial,
  applyFoundationLevelElevenEditorial,
  applyFoundationComponentsEditorial,
  applyFoundationKanjiEditorial,
  applyFoundationLevelFiveEditorial,
  applyFoundationLevelFourEditorial,
  applyFoundationLevelNineEditorial,
  applyFoundationLevelSevenEditorial,
  applyFoundationLevelSixEditorial,
  applyFoundationLevelTenEditorial,
  applyFoundationLevelFortyEditorial,
  applyFoundationLevelFortyOneEditorial,
  applyFoundationLevelFortyTwoEditorial,
  applyFoundationLevelFortyThreeEditorial,
  applyFoundationLevelFortyFourEditorial,
  applyFoundationLevelFortyFiveEditorial,
  applyFoundationLevelFortySixEditorial,
  applyFoundationLevelFortySevenEditorial,
  applyFoundationLevelFortyEightEditorial,
  applyFoundationLevelFortyNineEditorial,
  applyFoundationLevelFiftyEditorial,
  applyFoundationLevelFiftyOneEditorial,
  applyFoundationLevelFiftyTwoEditorial,
  applyFoundationLevelFiftyThreeEditorial,
  applyFoundationLevelThirtyNineEditorial,
  applyFoundationLevelThirtyEightEditorial,
  applyFoundationLevelThirtySevenEditorial,
  applyFoundationLevelThirtySixEditorial,
  applyFoundationLevelThirtyFiveEditorial,
  applyFoundationLevelThirtyFourEditorial,
  applyFoundationLevelThirtyThreeEditorial,
  applyFoundationLevelThirtyTwoEditorial,
  applyFoundationLevelThirtyOneEditorial,
  applyFoundationLevelThirtyEditorial,
  applyFoundationLevelTwentyNineEditorial,
  applyFoundationLevelTwentyEightEditorial,
  applyFoundationLevelTwentySevenEditorial,
  applyFoundationLevelTwentySixEditorial,
  applyFoundationLevelTwentyFiveEditorial,
  applyFoundationLevelTwentyFourEditorial,
  applyFoundationLevelTwentyThreeEditorial,
  applyFoundationLevelTwentyTwoEditorial,
  applyFoundationLevelTwentyOneEditorial,
  applyFoundationLevelTwentyEditorial,
  applyFoundationLevelNineteenEditorial,
  applyFoundationLevelEighteenEditorial,
  applyFoundationLevelSeventeenEditorial,
  applyFoundationLevelSixteenEditorial,
  applyFoundationLevelFifteenEditorial,
  applyFoundationLevelFourteenEditorial,
  applyFoundationLevelThirteenEditorial,
  applyFoundationLevelThreeEditorial,
  applyFoundationLevelTwelveEditorial,
  applyStarterLessonEditorial,
  resolveEditorialBatch,
  shouldRetryEditorialPlan,
} from "../src/apply-starter-lesson-editorial";

const mode = process.argv[2];
const batch = resolveEditorialBatch(process.argv[3] ?? "starter");
if ((mode !== "plan" && mode !== "apply") || batch === undefined || process.argv.length > 4) {
  throw new Error(
    "Usage: apply-starter-lesson-editorial.ts plan|apply [registered batch or release tag]",
  );
}

const run = {
  starter: applyStarterLessonEditorial,
  foundation: applyFoundationKanjiEditorial,
  "foundation-basics": applyFoundationBasicsEditorial,
  "foundation-components": applyFoundationComponentsEditorial,
  "foundation-completion": applyFoundationCompletionEditorial,
  "foundation-level-three": applyFoundationLevelThreeEditorial,
  "foundation-level-four": applyFoundationLevelFourEditorial,
  "foundation-level-five": applyFoundationLevelFiveEditorial,
  "foundation-level-six": applyFoundationLevelSixEditorial,
  "foundation-level-seven": applyFoundationLevelSevenEditorial,
  "foundation-level-eight": applyFoundationLevelEightEditorial,
  "foundation-level-nine": applyFoundationLevelNineEditorial,
  "foundation-level-ten": applyFoundationLevelTenEditorial,
  "foundation-level-eleven": applyFoundationLevelElevenEditorial,
  "foundation-level-twelve": applyFoundationLevelTwelveEditorial,
  "foundation-level-thirteen": applyFoundationLevelThirteenEditorial,
  "foundation-level-fourteen": applyFoundationLevelFourteenEditorial,
  "foundation-level-fifteen": applyFoundationLevelFifteenEditorial,
  "foundation-level-sixteen": applyFoundationLevelSixteenEditorial,
  "foundation-level-seventeen": applyFoundationLevelSeventeenEditorial,
  "foundation-level-eighteen": applyFoundationLevelEighteenEditorial,
  "foundation-level-nineteen": applyFoundationLevelNineteenEditorial,
  "foundation-level-twenty": applyFoundationLevelTwentyEditorial,
  "foundation-level-twenty-one": applyFoundationLevelTwentyOneEditorial,
  "foundation-level-twenty-two": applyFoundationLevelTwentyTwoEditorial,
  "foundation-level-twenty-three": applyFoundationLevelTwentyThreeEditorial,
  "foundation-level-twenty-four": applyFoundationLevelTwentyFourEditorial,
  "foundation-level-twenty-five": applyFoundationLevelTwentyFiveEditorial,
  "foundation-level-twenty-six": applyFoundationLevelTwentySixEditorial,
  "foundation-level-twenty-seven": applyFoundationLevelTwentySevenEditorial,
  "foundation-level-twenty-eight": applyFoundationLevelTwentyEightEditorial,
  "foundation-level-twenty-nine": applyFoundationLevelTwentyNineEditorial,
  "foundation-level-thirty": applyFoundationLevelThirtyEditorial,
  "foundation-level-thirty-one": applyFoundationLevelThirtyOneEditorial,
  "foundation-level-thirty-two": applyFoundationLevelThirtyTwoEditorial,
  "foundation-level-thirty-three": applyFoundationLevelThirtyThreeEditorial,
  "foundation-level-thirty-four": applyFoundationLevelThirtyFourEditorial,
  "foundation-level-thirty-five": applyFoundationLevelThirtyFiveEditorial,
  "foundation-level-thirty-six": applyFoundationLevelThirtySixEditorial,
  "foundation-level-thirty-seven": applyFoundationLevelThirtySevenEditorial,
  "foundation-level-thirty-eight": applyFoundationLevelThirtyEightEditorial,
  "foundation-level-thirty-nine": applyFoundationLevelThirtyNineEditorial,
  "foundation-level-forty": applyFoundationLevelFortyEditorial,
  "foundation-level-forty-one": applyFoundationLevelFortyOneEditorial,
  "foundation-level-forty-two": applyFoundationLevelFortyTwoEditorial,
  "foundation-level-forty-three": applyFoundationLevelFortyThreeEditorial,
  "foundation-level-forty-four": applyFoundationLevelFortyFourEditorial,
  "foundation-level-forty-five": applyFoundationLevelFortyFiveEditorial,
  "foundation-level-forty-six": applyFoundationLevelFortySixEditorial,
  "foundation-level-forty-seven": applyFoundationLevelFortySevenEditorial,
  "foundation-level-forty-eight": applyFoundationLevelFortyEightEditorial,
  "foundation-level-forty-nine": applyFoundationLevelFortyNineEditorial,
  "foundation-level-fifty": applyFoundationLevelFiftyEditorial,
  "foundation-level-fifty-one": applyFoundationLevelFiftyOneEditorial,
  "foundation-level-fifty-two": applyFoundationLevelFiftyTwoEditorial,
  "foundation-level-fifty-three": applyFoundationLevelFiftyThreeEditorial,
}[batch];
for (let attempt = 1; ; attempt++) {
  const prisma = new PrismaClient();
  try {
    console.log(JSON.stringify(await run(prisma, mode)));
    break;
  } catch (error) {
    if (!shouldRetryEditorialPlan(mode, attempt, error)) throw error;
    console.warn("Neon was unreachable during the read-only plan; retrying.");
  } finally {
    await prisma.$disconnect();
  }
  await delay(attempt * 2_500);
}
