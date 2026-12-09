# Starter lesson editorial

The first release covers the seven existing `starter-demo` materials: two
components, two kanji, two words and one request. It adds nine original
bilingual explanations and two bilingual reference meanings. It does not change
teaching answers, blocked answers, card IDs, course membership or progress.

## Evidence

Two independent AI reviews checked the pinned 2026-10-31
[KANJIDIC2](https://www.edrdg.org/wiki/KANJIDIC_Project.html) and
[JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) data. This is not human
linguistic certification. Only original educational wording is shipped; the
dictionary and its license information stay in the source layer.

- 一 (U+4E00): count いち versus complete words 一つ（ひとつ, JMdict 1160820）
  and 一人（ひとり, 1576150）. Ordinal use is supported by JMdict 1160790 and
  第一（だいいち, 1415270）; it is not an answer on the quantity card.
- 口 (U+53E3): mouth versus an opening people pass through (JMdict 1275640).
  入口（いりぐち, 1582820） and 出口（でぐち, 1338850） illustrate the
  compound use. 一口（ひとくち, 1162370） illustrates a bite or sip.
  囗 (U+56D7) is a different, enclosing component.
- 一つください is an original usage example based on 一つ and
  ください (JMdict 1184270), not a copied dictionary sentence.

## Apply

The starter release was [applied on 2026-11-26](https://github.com/wndffs/kanji-app/actions/runs/45823331608):
seven materials, 18 language-specific hint rows and four reference rows.

On an already seeded database, run
`npm exec -- tsx packages/db/prisma/apply-starter-lesson-editorial.ts plan`.
The plan only reads and prints aggregate counts. The same command with
`apply` checks the exact published slots again and writes atomically.
Repeated application verifies the receipt and does not duplicate texts.

For Neon, use **Deploy staging database** on `main` with only
`starter_editorial` enabled. Leave the seed and rollback fields blank/off.
This mode does not migrate or reseed the database. After a successful run,
check the two open starter lessons and both kanji detail pages without
starting a session or changing progress.

## Early main-course kanji

The follow-up covers 日, 人, 大, 十, 二, 三, 月, 本 and 田. It adds nine
bilingual meaning explanations and nine bilingual reading explanations plus
four bilingual reference pairs. The material explains differences between a
kanji's taught reading and the readings of particular words, including
calendar dates, counters and compound readings. No assessed answer is changed.
Independent reviews matched all nine taught readings and 33 scoped word-pair
checks against the pinned source and existing course. Compositional phrases
were checked as phrases, not counted as dictionary headword matches.

The same transaction runs with `plan foundation` or `apply foundation`.
It additionally verifies the existing level slot, the published item and
the actual primary reading card. The `foundation_editorial` workflow option
requires the published main course and cannot run alongside migration or seed.
The first foundation batch [applied on 2026-11-26](https://github.com/wndffs/kanji-app/actions/runs/45825229127):
nine materials, 36 language-specific hint rows and eight reference rows.

## First main-course component block

`foundation-basics-editorial-01` covers the original 26 components at
level 1 and the ten early kanji 中, 出, 分, 見, 国, 会, 年, 長, 行 and 社.
It adds 46 bilingual explanations and five bilingual reference pairs. The
component notes explain recognition and visual contrasts, not historical
etymology. The kanji notes distinguish the card's reading from the reading of
actual words. Assessment, prerequisites, level placements and SRS stay intact.

Shapes were checked against the pinned
[KanjiVG](https://kanjivg.tagaini.net/svg-format.html) geometry/group data.
Readings and sense boundaries were checked against the same 2026-10-31
[JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) and KANJIDIC2 snapshot.
Only the project's new explanations and teaching labels go into the release.

Use `plan foundation-basics` and `apply foundation-basics` with the same
command. **Deploy staging database** accepts an explicit `editorial_batch`
name on `main` or a `publish-lesson-editorial-<exact registered version>`
tag on the current `main` commit. The editor rejects unknown versions,
validates the existing published slots and taught readings in a read-only
plan, then applies only that package in a serializable transaction. Editorial
and migration/seed modes are mutually exclusive.
Use the same exact version with `-attempt-2` through `-attempt-5` when a
new attempt is required without moving the original tag. The resulting
receipt still identifies the same editorial payload. The CLI retries only
read-only connection failures (`P1001`), not writes or failed scope checks.

## Completing the first two levels

The next two reviewed main-course releases finish the 84 remaining
level-one shapes and the 32 remaining level-two kanji:

| Batch                   | Existing slots                            | Bilingual notes | Reference pairs | Apply receipt                                                                  |
| ----------------------- | ----------------------------------------- | --------------: | --------------: | ------------------------------------------------------------------------------ |
| `foundation-components` | Level 1 slots 27–63; level 2 slots 8–20   |              63 |               2 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/45883505031) |
| `foundation-completion` | Level 1 slots 64–110; level 2 slots 22–40 |              85 |              10 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/45884225557) |

Every component note points to an existing shape in a specific curriculum
source batch. The shape examples were reviewed against KanjiVG and distinguish
exact forms, positional variants and visual comparisons. The 32 kanji target
readings and the examples were reviewed against the local pinned KANJIDIC2
and JMdict data. Extra senses such as 金 “money” or 両 as a counter for
railcars are references, not global accepted answers. 一 already has the
bilingual starter explanation on its shared learning item.

## Continuing through levels 3 and 4

The follow-up at level 3 covers all 34 previously unedited kanji; six
kanji already have bilingual editorial notes from the starter and first
foundation releases. It adds 68 original bilingual notes and nine
bilingual reference pairs. The [publication receipt](https://github.com/wndffs/kanji-app/actions/runs/45885727338)
contains aggregate counts only.

The next level-4 block covers 34 kanji, leaving the notes on the seven
already edited materials intact. It keeps the exact curriculum readings,
including 夕・せき and 糸・し, with attested examples and more common
standalone readings clearly separated. None of these releases changes any
teaching answer, course placement or SRS state.
The [level-4 publication receipt](https://github.com/wndffs/kanji-app/actions/runs/45886952068)
records 34 matched items, 136 language-specific hint rows and 16
reference rows.

## Levels 5 and 6

The [level-5 release](https://github.com/wndffs/kanji-app/actions/runs/45888041973)
covers all 40 kanji in curriculum order, with 80 bilingual notes and eight
bilingual reference meanings. The new examples distinguish readings in
words such as 治療 and 政治. The level-6 release continues with 40 kanji,
including the existing standalone readings of 神, 命 and 松. Both releases
skip vocabulary and other material in the same level; they do not replace
existing cards or introduce new accepted answers.
The [level-6 publication receipt](https://github.com/wndffs/kanji-app/actions/runs/45889020237)
records 40 matches, 160 language-specific hint rows and 14 reference rows.

## Levels 7 and 8

The [level-7 release](https://github.com/wndffs/kanji-app/actions/runs/45890033458)
adds 80 bilingual notes and nine reference pairs to all 40 existing kanji.
It distinguishes everyday readings from compounds such as 新聞, 列島 and
奥義. The next release applies the same review to all 40 level-8 kanji,
including the variant readings illustrated by 省略 and 反省, 規模 and
模型, or 生存 and 存在. The content applies only to the exact kanji
placements in the existing course.
The [level-8 publication receipt](https://github.com/wndffs/kanji-app/actions/runs/45890989501)
records 40 matches, 160 language-specific hint rows and six reference rows.

## Levels 9 and 10

The [level-9 release](https://github.com/wndffs/kanji-app/actions/runs/45891917428)
adds new meaning and reading notes to all 40 kanji. It distinguishes
everyday family terms from compound readings such as 兄 in 実兄 and
keeps 何 in 幾何学 apart from the kana particle in 何か.
The level-10 release continues the same editorial scope for all 40
kanji. Contextual senses, such as forgiveness in 許す and an idea
coming to mind in 浮かぶ, remain reference-only.
The [level-10 publication receipt](https://github.com/wndffs/kanji-app/actions/runs/45892778880)
records 40 matches, 160 language-specific hints and eight reference rows.

## Levels 11 and 12

The [level-11 release](https://github.com/wndffs/kanji-app/actions/runs/45893923297)
covers 40 kanji, including the overlap and difference
between かく and えがく in 描く, and the distinction between the reading of
同伴 and that of 伴奏. Contextual senses are not added to grading.
The [level-12 release](https://github.com/wndffs/kanji-app/actions/runs/45894561499)
adds the same bilingual coverage to its 40 kanji, including concrete
reading examples for 甘, 詰, 津 and 甲.

## Level 13 and cumulative coverage

The [level-13 release](https://github.com/wndffs/kanji-app/actions/runs/45895092413)
adds notes for its 40 kanji, including the different uses of 御 in 制御
and 御飯 and context-specific readings of 旬.

Across the 13 follow-up releases, 84 components and 460 existing kanji
received 1,004 bilingual notes and 75 bilingual reference meanings. The
public item API matched every published text in both languages. Checks
also confirmed that the 47 earlier materials still return their texts.
Together these cover all 110 level-1 components and all 481 kanji at
levels 2–13, without duplicates or gaps against the course registry.

## Levels 14 through 27

Each release below covers all 40 kanji in that level, including both
meaning and reading notes. Course placement, accepted answers and
progress are unchanged. The examples are project-authored and were
checked against the pinned KANJIDIC2 and JMdict snapshots.

| Level | Publication                                                                    | Reference pairs |
| ----- | ------------------------------------------------------------------------------ | --------------: |
| 14    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47797264335) |               3 |
| 15    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47797971647) |              14 |
| 16    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47798881803) |              10 |
| 17    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47800007780) |              14 |
| 18    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47801174730) |              15 |
| 19    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47802524335) |              19 |
| 20    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47803394557) |              14 |
| 21    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47804402343) |              16 |
| 22    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47805292885) |               9 |
| 23    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47806188517) |               7 |
| 24    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47807136819) |               4 |
| 25    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47808294074) |               4 |
| 26    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47809223084) |               8 |
| 27    | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47810349502) |               3 |

The public kanji API returned exact matches for all 2,240 language-specific
note rows and 280 reference rows. The new notes distinguish, for example,
the readings of 脚本 and 脚立, the two documented variants of 細胞, the
readings of 壇 in 土壇場 and 祭壇, and the floor and bed senses of 床.
Cumulative editorial coverage reached all 110 level-1 components and all
1,041 kanji at levels 2–27.

## Levels 28 through 36

The releases cover every kanji in these levels and preserve the course
order, accepted answers and learner progress. Reference meanings are
contextual notes, not additional answers. The public item API matched
all 1,544 language-specific hint rows and 70 reference rows.

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 28    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47811595176) |               2 |
| 29    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47812707710) |               7 |
| 30    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47813684488) |               5 |
| 31    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47814747169) |               5 |
| 32    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47815566354) |               6 |
| 33    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47816749826) |               2 |
| 34    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47817899912) |               3 |
| 35    |    53 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47819227045) |               3 |
| 36    |    53 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47854606597) |               2 |

For example, the notes distinguish 雨や雪が降る（ふる）from compounds
such as 降雨（こうう）, and contrast 頭部（とうぶ）with 頭上（ずじょう）.
Cumulative editorial coverage reached all 110 level-1 components and
1,427 kanji at levels 2–36.

## Levels 37 through 40

The public item API confirmed both language versions of each new note
for every verified release listed below. No course items or accepted
answers were replaced.

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 37    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47856049384) |               0 |
| 38    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47857298674) |               0 |
| 39    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47858728739) |               1 |
| 40    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47859856913) |               1 |

These four releases cover 160 kanji, with 640 matching language-specific
hint rows and four matching reference rows. Across levels 14–40, the
public API confirmed 1,106 kanji, 4,424 hint rows and 354 reference rows.
Cumulative editorial coverage reached all 110 level-1 components and
1,587 of the course's 2,300 kanji (levels 2–40). The remaining kanji are
at levels 41–58; levels 59 and 60 introduce no new kanji.

## Levels 41 through 45

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 41    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47901609401) |               0 |
| 42    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47903817339) |               3 |
| 43    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47904960981) |               0 |
| 44    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47905743745) |               2 |
| 45    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47906508486) |               2 |

The public item API confirmed 200 kanji, 800 language-specific hint rows and
14 reference rows. The notes distinguish `駄` in 無駄（むだ）and 下駄（げた）,
show the omitted kana in 漬物（つけもの）, and separate the readings and
senses of 縁（ふち・えん）. No answers, progress, or scheduling changed.
Cumulative coverage reached 1,787 kanji at levels 2–45.

## Levels 46 through 49

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 46    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47908052597) |               2 |
| 47    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47909617483) |               2 |
| 48    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47911317838) |               2 |
| 49    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/47912731392) |               1 |

The public item API confirmed 160 kanji, 640 language-specific hint rows and
14 reference rows. Across levels 41–49, it confirmed 360 kanji, 1,440 hint
rows and 28 reference rows. Cumulative editorial coverage reached 1,947
of the course's 2,300 kanji (levels 2–49); 353 kanji remain at levels 50–58.

## Levels 50 through 55

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 50    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48331008508) |               0 |
| 51    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48331716304) |               0 |
| 52    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48332309848) |               0 |
| 53    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48332909471) |               0 |
| 54    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48334070859) |               0 |
| 55    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48334704716) |               3 |

The public item API confirmed 240 materials, 960 language-specific hint rows
and six reference rows. The notes distinguish `へん` and `ぺん` in 長篇 and
短篇, the reading `わだち` from `てつ` in the idiom 轍を踏む, and the
counter reading `わ` of 羽 from its use as a word for a feather or wing.
Cumulative editorial coverage reached 2,187 kanji.

## Levels 56 through 58

| Level | Kanji | Publication                                                                    | Reference pairs |
| ----- | ----: | ------------------------------------------------------------------------------ | --------------: |
| 56    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48336082386) |               3 |
| 57    |    40 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48336873139) |               2 |
| 58    |    33 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48337871668) |               3 |

The public item API confirmed 113 materials, 452 language-specific hint rows
and sixteen reference rows. Across levels 50–58, it confirmed **353 kanji,
1,412 hint rows and 22 reference rows**. This brings reviewed Russian and
English meaning and reading notes to **all 2,300 kanji** in the published
main course, alongside the 110 enriched initial components. Levels 59–60
introduce vocabulary, not new kanji. These releases did not change accepted
answers, item placement, learner progress, or scheduling.

## Vocabulary Levels 3 Through 5

| Selection       | Words | Publication                                                                    |
| --------------- | ----: | ------------------------------------------------------------------------------ |
| Levels 3–4      |    18 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48342528603) |
| Level 5, first  |    50 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48343028557) |
| Level 5, second |    49 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48343872870) |

The public item API confirmed 117 exact expression–reading pairs and 468
language-specific hint rows. The notes explain the difference between dates
and durations, introduce reading variants such as ふたり and ににん without
changing the grading keys, and contrast related forms such as 見つかる and
見つける. No course words were added or moved.

### Separate grading follow-up

Editorial reviewers reproduced false positives in the current typo
validator, including `доставлять` on 届 (the card's intransitive target),
`согревать` on 熟, `становиться непрозрачным` on 澄, and `stimulate`
on 擬. Further examples include `прокачиваться` and `sleep out` on 漏,
and `не оценивать` and `look down at` on 侮. Separately, the current
answers for 尿 include "urination", a meaning associated with 排尿 rather
than urine itself. Some findings have since been addressed with a separate
[kanji meaning-guard release](https://github.com/wndffs/kanji-app/actions/runs/48339480914):
21 precise RU/EN blocks on 17 meaning review cards. Neither
`доставлять` on 届 nor `недооцениваться` on 侮 was blocked; those strings
can express a related dictionary sense when the prompt shows only a bare
character. The release neither rewrites accepted meanings nor changes the
global typo policy. Test any further card-specific blocks against both the
unintended forms and intended exact and typo-tolerant answers.

The [vocabulary meaning-guard release](https://github.com/wndffs/kanji-app/actions/runs/48344678136)
added 16 narrowly scoped blocks on ten early word cards. It rejects the
registered nine- and ten-day meanings on each other's cards and the reviewed
twelve-day meanings on the twenty-day card. The local matrix checks all 36
early number, count and date words against the other registered meanings of
the same kind. The guards are exact normalized labels, not a broader rule
that rejects every additional typo of an incorrect date.

## Vocabulary Levels 6 Through 20

| Selection       | Words | RU/EN hint rows | Publication                                                                    |
| --------------- | ----: | --------------: | ------------------------------------------------------------------------------ |
| Level 6, first  |    30 |             120 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48349143028) |
| Level 6, second |    33 |             132 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48349631059) |
| Level 7         |    26 |             104 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48350366119) |
| Level 8         |    46 |             184 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48351009672) |
| Level 9         |     8 |              32 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48352048529) |
| Levels 10–14    |   142 |             568 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48352704328) |
| Levels 15–18    |   185 |             740 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48358609285) |
| Levels 19–20    |   225 |             900 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48362223552) |

Across levels 3–20, the public API confirmed **812 vocabulary items and
3,248 language-specific hint rows**. This is coverage by the newer authored
notes, not the total course size. The releases preserve word identity,
placement, learner progress, and scheduling. Word identity and the primary
review reading are checked in batches so servers do not need a round trip
for every card.

Separate review releases added [14 precise meaning blocks](https://github.com/wndffs/kanji-app/actions/runs/48353117073),
[33 exact-only bilingual synonyms](https://github.com/wndffs/kanji-app/actions/runs/48357664546)
and [20 reading variants for 19 words](https://github.com/wndffs/kanji-app/actions/runs/48363190072).
The public item API confirmed all new synonyms and reading variants; the
protected database job verified the exact policy and unchanged primary readings.
The [compatible schema migration](https://github.com/wndffs/kanji-app/actions/runs/48354314700)
ran before switching the API to exact-only synonyms. These new synonyms do
not become fuzzy candidates. Curated phrases with punctuation are now
graded as whole labels; a fragment of a stored translation does not become
a synonym merely because it was separated by a comma. The learner can
still enter multiple alternatives, and existing blocks take priority.

## Vocabulary Levels 21 Through 26

| Selection    | Words | RU/EN hint rows | Publication                                                                    |
| ------------ | ----: | --------------: | ------------------------------------------------------------------------------ |
| Level 21     |   160 |             640 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48366059391) |
| Levels 22–23 |   184 |             736 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48370323135) |
| Level 24     |   169 |             676 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48374503422) |
| Level 25     |   112 |             448 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48376700059) |
| Level 26     |    49 |             196 | [GitHub Actions](https://github.com/wndffs/kanji-app/actions/runs/48377237581) |

Through level 26, the public item API confirmed **1,486 vocabulary items
and 5,944 language-specific meaning and reading hint rows**. The notes
distinguish 切る from 切れる and general housing 住宅 from a large residence
邸宅. They also scope the taught reading of 解ける to the example. Neither
course memberships nor learner progress changed.

The public API also confirmed 65 exact-only aliases from
[levels 15–20](https://github.com/wndffs/kanji-app/actions/runs/48366744792),
17 from [levels 22–23](https://github.com/wndffs/kanji-app/actions/runs/48371513227),
17 from [level 24](https://github.com/wndffs/kanji-app/actions/runs/48373680919),
and 24 from [level 25](https://github.com/wndffs/kanji-app/actions/runs/48375696960).
[Eight same-entry reading variants](https://github.com/wndffs/kanji-app/actions/runs/48373296380)
preserve the primary kana and card identities. Protected database checks
confirmed 23, 11, four and three targeted wrong-answer blocks, respectively, in
[levels 9–20](https://github.com/wndffs/kanji-app/actions/runs/48367336018),
[levels 22–23](https://github.com/wndffs/kanji-app/actions/runs/48371042985),
[level 24](https://github.com/wndffs/kanji-app/actions/runs/48372672027)
and [level 25](https://github.com/wndffs/kanji-app/actions/runs/48375104632).
These blocks do not change global typo tolerance.

[Six revised examples](https://github.com/wndffs/kanji-app/actions/runs/48367992773)
and [17 further revisions](https://github.com/wndffs/kanji-app/actions/runs/48376069837)
also matched exactly via the public item API. They correct wording,
translation or context while preserving the original sourced sentence and
the position of its publication link. The level 26 release also revised and
verified one example, for a total of 24 revised examples in these releases.

## Next Vocabulary Block

Level 27 has 319 registered expression–reading pairs. All 319 matched the
pinned JMdict snapshot in local preflight. The registry includes four
alternate reading rows and 14 spellings tagged search-only by that snapshot.
Review the ordinary written forms independently before teaching a spelling
preference; the tag alone is not a reason to migrate a card or claim it is
incorrect. Preserve every established slot, item ID and primary reading.
Review the level in four ordered groups (80, 80, 80 and 79 words) to keep
the independent passes bounded. This is a preparation audit, not a release.
Continue to review meaning scope and reading variants separately from adding
explanations. In particular, a same-spelling reading with its own dictionary
entry requires separate licensed source evidence, even when the senses
overlap (for example ほどける and とける for 解ける).
