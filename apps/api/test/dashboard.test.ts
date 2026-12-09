import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listBasicKana } from "@kanji-srs/japanese";
import { DEFAULT_SRS_STAGES } from "@kanji-srs/srs";
import { DEFAULT_DASHBOARD_WIDGET_PREFERENCES } from "@kanji-srs/shared";

import { type CurrentUserDto } from "../src/auth/auth.types";
import {
  DashboardRepository,
  PrismaDashboardRepository,
} from "../src/dashboard/dashboard.repository";
import { DashboardService } from "../src/dashboard/dashboard.service";
import {
  type DashboardCourseProgressRecord,
  type DashboardKanaProgressRecord,
  type DashboardLeechSignalRecord,
  type DashboardLessonItemRecord,
  type DashboardLessonProgressRecord,
  type DashboardRecentItemRecord,
  type DashboardReviewResult,
  type DashboardReviewResultCountRecord,
  type DashboardSrsStateRecord,
  type DashboardSrsStageSpreadRecord,
  type DashboardStudyActivityDayRecord,
  type DashboardUnlockEventRecord,
} from "../src/dashboard/dashboard.types";

const NOW = new Date("2026-06-18T09:00:00.000Z");
const RECENT_SINCE = "2026-06-11T09:00:00.000Z";

describe("PrismaDashboardRepository", () => {
  it("loads availability and progress only for the resolved published course", async () => {
    const currentCourseEnrollment = {
      courseId: "course-main",
      startedAt: NOW,
      course: { slug: "japanese-ru-n2" },
    };
    const findMany = vi.fn().mockResolvedValue([currentCourseEnrollment]);
    const loadCards = vi.fn().mockResolvedValue([
      { id: "prereq-meaning", learningItemId: "prereq", promptType: "MEANING" },
      { id: "prereq-reading", learningItemId: "prereq", promptType: "READING" },
      { id: "done", learningItemId: "item", promptType: "MEANING" },
      {
        id: "unavailable-audio",
        learningItemId: "item",
        promptType: "LISTENING",
        learningItem: { kind: "KANJI" },
        audioAsset: null,
      },
      { id: "new", learningItemId: "item", promptType: "READING" },
    ]);
    const findFirst = vi.fn().mockResolvedValue({
      id: "course-main",
      titleRu: "Main",
      levels: [
        {
          id: "level",
          levelNumber: 4,
          passPolicyJson: null,
          items: [
            {
              sortOrder: 2,
              learningItem: {
                id: "item",
                kind: "KANJI",
                dependencies: [{ prerequisiteItemId: "prereq", requiredStage: null }],
                cards: [
                  { id: "done", promptType: "MEANING" },
                  { id: "new", promptType: "READING" },
                  { id: "unavailable-audio", promptType: "LISTENING" },
                ],
              },
            },
          ],
        },
      ],
    });
    const findStates = vi.fn().mockResolvedValue([
      {
        stageIndex: 9,
        burnedAt: NOW,
        createdAt: NOW,
        learningCardId: "done",
        learningCard: { learningItemId: "item" },
      },
    ]);
    const findCompletions = vi
      .fn()
      .mockResolvedValue([{ courseLevelId: "level", completedAt: NOW }]);
    const repository = new PrismaDashboardRepository({
      db: {
        userSettings: { findUnique: vi.fn().mockResolvedValue({ currentCourseId: null }) },
        userEnrollment: { findMany },
        course: { findFirst },
        userSrsState: { findMany: findStates },
        userCourseLevelCompletion: { findMany: findCompletions },
        userUnlockEvent: { findFirst: vi.fn().mockResolvedValue(null) },
        learningCard: { findMany: loadCards },
      },
    } as never);

    await expect(repository.loadCourseData("user-1")).resolves.toMatchObject({
      externalPrerequisiteCardIds: new Map([["prereq", ["prereq-meaning", "prereq-reading"]]]),
      lessonItems: [
        {
          id: "item",
          courseId: "course-main",
          courseLevelNumber: 4,
          sortOrder: 2,
          cardIds: ["done", "new"],
          dependencies: [{ prerequisiteItemId: "prereq", requiredStage: 1 }],
        },
      ],
      currentCourse: {
        id: "course-main",
        levels: [
          {
            completedAt: NOW,
            items: [
              {
                id: "item",
                cardIds: ["done", "new", "unavailable-audio"],
                startedCardIds: ["done"],
                burnedCardIds: ["done"],
                cardStages: [
                  { cardId: "done", stageIndex: 9 },
                  { cardId: "new", stageIndex: null },
                  { cardId: "unavailable-audio", stageIndex: null },
                ],
              },
            ],
          },
        ],
      },
      unlockEvents: [],
    });
    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findFirst).toHaveBeenCalledTimes(1);
    expect(findStates).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: { userId: "user-1" },
        select: expect.objectContaining({ stageIndex: true, burnedAt: true }),
      }),
    );
    expect(findCompletions).toHaveBeenCalledExactlyOnceWith({
      where: { userId: "user-1", courseLevel: { courseId: "course-main" } },
      select: { courseLevelId: true, completedAt: true },
    });

    expect(findFirst.mock.calls[0]?.[0]).toMatchObject({
      where: { id: "course-main", status: "PUBLISHED" },
      select: {
        levels: {
          select: {
            items: {
              where: { learningItem: { status: "PUBLISHED" } },
              select: {
                learningItem: {
                  select: {
                    kind: true,
                    dependencies: { where: { dependencyType: "PREREQUISITE" } },
                    cards: { select: { id: true, promptType: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
  });

  it("loads every unlock from the latest persisted review session for the current course", async () => {
    const unlockFindMany = vi.fn().mockResolvedValue([
      {
        reviewSessionId: "review-latest",
        learningItemId: "item-a",
        unlockedAt: NOW,
      },
      {
        reviewSessionId: "review-latest",
        learningItemId: "item-b",
        unlockedAt: NOW,
      },
    ]);
    const repository = new PrismaDashboardRepository({
      db: {
        userSettings: {
          findUnique: vi.fn().mockResolvedValue({ currentCourseId: "course-main" }),
        },
        userEnrollment: {
          findMany: vi.fn().mockResolvedValue([
            {
              courseId: "course-main",
              startedAt: NOW,
              course: { slug: "japanese-ru-n2" },
            },
          ]),
        },
        userUnlockEvent: {
          findFirst: vi.fn().mockResolvedValue({
            reviewSessionId: "review-latest",
          }),
          findMany: unlockFindMany,
        },
      },
    } as never);

    await expect(repository.listLatestUnlockEvents("owner")).resolves.toHaveLength(2);
    expect(unlockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "owner",
          reviewSessionId: "review-latest",
          learningItem: {
            courseLevelItems: {
              some: { courseLevel: { courseId: "course-main" } },
            },
          },
        }),
      }),
    );
  });

  it("aggregates the SRS spread by configured stage and item type", async () => {
    const groupBy = vi
      .fn()
      .mockResolvedValueOnce([{ srsSystemId: "srs-default", stageIndex: 1, _count: { _all: 2 } }])
      .mockResolvedValueOnce([{ srsSystemId: "srs-default", stageIndex: 1, _count: { _all: 3 } }])
      .mockResolvedValueOnce([{ srsSystemId: "srs-default", stageIndex: 9, _count: { _all: 4 } }])
      .mockResolvedValueOnce([]);
    const repository = new PrismaDashboardRepository({
      db: {
        srsSystem: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: "srs-default",
              title: "Default SRS",
              stages: [{ ...DEFAULT_SRS_STAGES[0] }, { ...DEFAULT_SRS_STAGES[8] }],
            },
          ]),
        },
        userSrsState: { groupBy },
      },
    } as never);

    await expect(repository.listSrsStageSpread("user-1")).resolves.toEqual([
      {
        srsSystemId: "srs-default",
        srsSystemTitle: "Default SRS",
        stages: [
          {
            stageIndex: 1,
            name: "Apprentice 1",
            isBurned: false,
            cardsByItemType: { component: 2, kanji: 3, word: 0, sentence: 0 },
          },
          {
            stageIndex: 9,
            name: "Burned",
            isBurned: true,
            cardsByItemType: { component: 0, kanji: 0, word: 4, sentence: 0 },
          },
        ],
      },
    ]);
    expect(groupBy).toHaveBeenCalledTimes(4);
    expect(groupBy.mock.calls[1]?.[0]).toMatchObject({
      where: { userId: "user-1", learningCard: { learningItem: { kind: "KANJI" } } },
    });
  });

  it("hydrates available lessons in queue order", async () => {
    const findMany = vi.fn().mockResolvedValue([
      {
        id: "item-second",
        kind: "COMPONENT",
        targetType: "COMPONENT",
        targetId: "target-second",
        levelHint: 1,
      },
      {
        id: "item-first",
        kind: "COMPONENT",
        targetType: "COMPONENT",
        targetId: "target-first",
        levelHint: 1,
      },
    ]);
    const componentFindMany = vi
      .fn()
      .mockImplementation(({ where }: { where: { id: { in: string[] } } }) =>
        where.id.in.map((id) => ({
          id,
          symbol: id === "target-first" ? "一" : "口",
          meaningRu: id,
          meaningEn: id,
          sourceKind: "PROJECT_AUTHORED",
        })),
      );
    const repository = new PrismaDashboardRepository({
      db: {
        learningItem: { findMany },
        component: { findMany: componentFindMany },
      },
    } as never);

    const records = await repository.listAvailableLessonItems(["item-first", "item-second"], 5);

    expect(records.map((record) => record.item.id)).toEqual(["item-first", "item-second"]);
    expect(records.map((record) => record.item.japanese)).toEqual(["一", "口"]);
    expect(records.every((record) => record.srs === null && record.occurredAt === null)).toBe(true);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { in: ["item-first", "item-second"] }, status: "PUBLISHED" },
      }),
    );
    expect(componentFindMany).toHaveBeenCalledOnce();
    expect(componentFindMany).toHaveBeenCalledWith({
      where: { id: { in: ["target-first", "target-second"] } },
    });
  });

  it("aggregates daily study activity with one database query", async () => {
    const $queryRaw = vi.fn().mockResolvedValue([
      { localDate: "2026-06-17", reviewCount: 2, lessonCount: 0 },
      { localDate: "2026-06-18", reviewCount: 3, lessonCount: 1 },
    ]);
    const repository = new PrismaDashboardRepository({
      db: { $queryRaw },
    } as never);

    await expect(
      repository.listStudyActivity(
        "4c44db8f-bf9f-473e-916f-d79bf65835c6",
        new Date("2025-06-18T09:00:00.000Z"),
        "Europe/Moscow",
      ),
    ).resolves.toEqual([
      { localDate: "2026-06-17", reviewCount: 2, lessonCount: 0 },
      { localDate: "2026-06-18", reviewCount: 3, lessonCount: 1 },
    ]);
    expect($queryRaw).toHaveBeenCalledOnce();
  });

  it("loads kana mastery and only treats a finished review session as the first cycle", async () => {
    const findMany = vi.fn().mockResolvedValue([
      {
        character: "あ",
        script: "HIRAGANA",
        masteredAt: NOW,
      },
      {
        character: "ア",
        script: "KATAKANA",
        masteredAt: null,
      },
    ]);
    const findFirst = vi.fn().mockResolvedValue({ id: "review-session-1" });
    const repository = new PrismaDashboardRepository({
      db: {
        userKanaProgress: { findMany },
        reviewSession: { findFirst },
      },
    } as never);

    await expect(repository.listKanaProgress("user-1")).resolves.toEqual([
      { character: "あ", script: "hiragana", masteredAt: NOW },
      { character: "ア", script: "katakana", masteredAt: null },
    ]);
    await expect(repository.hasCompletedReviewSession("user-1")).resolves.toBe(true);
    expect(findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      select: {
        character: true,
        script: true,
        masteredAt: true,
      },
    });
    expect(findFirst).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        mode: "REVIEW",
        finishedAt: { not: null },
      },
      select: { id: true },
    });
  });
});

describe("DashboardService", () => {
  it("starts independent activity reads before course data resolves", async () => {
    const { service, repository } = createHarness();
    let release!: (value: Awaited<ReturnType<DashboardRepository["loadCourseData"]>>) => void;
    vi.spyOn(repository, "loadCourseData").mockReturnValue(
      new Promise((resolve) => {
        release = resolve;
      }),
    );
    const mistakes = vi.spyOn(repository, "listRecentMistakeItems");
    const burned = vi.spyOn(repository, "listRecentBurnedItems");
    const pending = service.getDashboard(createUser("owner"));
    expect(mistakes).toHaveBeenCalledWith("owner", expect.any(Date), 5);
    expect(burned).toHaveBeenCalledWith("owner", 5);
    release({
      lessonItems: [],
      currentCourse: null,
      unlockEvents: [],
      externalPrerequisiteCardIds: new Map(),
      lessonProgress: [],
    });
    await pending;
  });

  it("keeps an external prerequisite locked until all eligible cards reach the required stage", async () => {
    const { service, repository } = createHarness();
    const lesson = {
      ...createLessonItem("word", 1),
      dependencies: [{ prerequisiteItemId: "external-kanji", requiredStage: 5 }],
    };
    const loadCourseData = repository.loadCourseData.bind(repository);
    vi.spyOn(repository, "loadCourseData").mockImplementation(async (userId) => ({
      ...(await loadCourseData(userId)),
      lessonItems: [lesson],
      currentCourse: null,
      unlockEvents: [],
      externalPrerequisiteCardIds: new Map([["external-kanji", ["meaning", "reading"]]]),
    }));
    const progress = { userId: "owner", learningItemId: "external-kanji", createdAt: NOW };
    repository.addLessonProgress({ ...progress, learningCardId: "meaning", stageIndex: 5 });
    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      counts: { availableLessons: 0 },
    });
    repository.addLessonProgress({ ...progress, learningCardId: "reading", stageIndex: 5 });
    // History from an ineligible audio card cannot block the two eligible cards.
    repository.addLessonProgress({ ...progress, learningCardId: "old-audio", stageIndex: 1 });
    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      counts: { availableLessons: 1 },
    });
  });

  it("hydrates a stable capped union once and reconstructs original order after missing records", async () => {
    const { service, repository } = createHarness();
    repository.setLessonItems(
      Array.from({ length: 8 }, (_, index) => createLessonItem(`item-${index}`, index)),
    );
    repository.setUnlockEvents([
      { reviewSessionId: "latest", learningItemId: "item-1", unlockedAt: NOW },
      { reviewSessionId: "latest", learningItemId: "item-7", unlockedAt: NOW },
    ]);
    const original = repository.listAvailableLessonItems.bind(repository);
    const hydrate = vi
      .spyOn(repository, "listAvailableLessonItems")
      .mockImplementation(async (ids, limit) =>
        (await original(ids, limit)).filter((record) => record.item.id !== "item-2").reverse(),
      );
    const result = await service.getDashboard(createUser("owner"));
    expect(hydrate).toHaveBeenCalledTimes(1);
    const ids = hydrate.mock.calls[0]![0];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, 5)).toEqual(["item-0", "item-1", "item-2", "item-3", "item-4"]);
    expect(ids).toContain("item-7");
    expect(result.recentActivity.availableLessons.map((record) => record.item.id)).toEqual([
      "item-0",
      "item-1",
      "item-3",
      "item-4",
    ]);
  });
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns a dashboard for a new user", async () => {
    const { service } = createHarness();

    await expect(service.getDashboard(createUser("new-user"))).resolves.toEqual({
      user: {
        id: "new-user",
        displayName: "new-user",
        locale: "ru-RU",
        translationDisplayMode: "ru-en",
        timezone: "Europe/Moscow",
        dashboardWidgets: DEFAULT_DASHBOARD_WIDGET_PREFERENCES,
      },
      counts: {
        dueReviews: 0,
        availableLessons: 0,
        burnedCards: 0,
        leechCandidates: 0,
      },
      newLearnerGuide: {
        kana: {
          hiragana: { masteredCount: 0, totalCount: 46 },
          katakana: { masteredCount: 0, totalCount: 46 },
        },
        firstLessonCompleted: false,
        firstReviewCompleted: false,
      },
      currentCourse: null,
      workload: {
        reviews: {
          dueNow: 0,
          next24Hours: 0,
          laterThisWeek: 0,
          budget: 20,
          pressurePercent: 0,
        },
        lessons: {
          completedToday: 0,
          remainingToday: 10,
          dailyLimit: 10,
          percent: 0,
        },
      },
      reviewForecast: [],
      srsStageSpread: [],
      leechCandidates: [],
      recentReviewStats: {
        since: RECENT_SINCE,
        total: 0,
        correct: 0,
        wrong: 0,
        typo: 0,
        reveal: 0,
        manualIgnore: 0,
        resurrect: 0,
        accuracy: null,
      },
      recentActivity: {
        mistakes: [],
        availableLessons: [],
        burned: [],
      },
      studyActivity: {
        rangeStart: "2025-06-19",
        rangeEnd: "2026-06-18",
        currentStreak: 0,
        longestStreak: 0,
        activeDays: 0,
        totalReviews: 0,
        totalLessons: 0,
        days: [],
      },
    });
  });

  it("guides a new learner through kana, the first lesson, and the first review cycle", async () => {
    const { repository, service } = createHarness();
    repository.setKanaProgress(
      "owner",
      listBasicKana("hiragana").map((item) => ({
        character: item.character,
        script: item.script,
        masteredAt: NOW,
      })),
    );

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      newLearnerGuide: {
        kana: {
          hiragana: { masteredCount: 46, totalCount: 46 },
          katakana: { masteredCount: 0, totalCount: 46 },
        },
        firstLessonCompleted: false,
        firstReviewCompleted: false,
      },
    });

    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "item-first",
      learningCardId: "card-first-meaning",
      stageIndex: 1,
      createdAt: NOW,
    });

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      newLearnerGuide: {
        firstLessonCompleted: true,
        firstReviewCompleted: false,
      },
    });

    repository.completeReviewSession("owner");

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      newLearnerGuide: {
        firstLessonCompleted: true,
        firstReviewCompleted: true,
      },
    });
  });

  it("calculates current and longest study streaks in the user timezone", async () => {
    const { repository, service } = createHarness();
    repository.setStudyActivity([
      { localDate: "2025-06-18", reviewCount: 10, lessonCount: 10 },
      { localDate: "2026-06-10", reviewCount: 1, lessonCount: 0 },
      { localDate: "2026-06-11", reviewCount: 0, lessonCount: 1 },
      { localDate: "2026-06-12", reviewCount: 2, lessonCount: 0 },
      { localDate: "2026-06-15", reviewCount: 1, lessonCount: 0 },
      { localDate: "2026-06-17", reviewCount: 0, lessonCount: 2 },
      { localDate: "2026-06-18", reviewCount: 3, lessonCount: 1 },
    ]);

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      studyActivity: {
        rangeStart: "2025-06-19",
        rangeEnd: "2026-06-18",
        currentStreak: 2,
        longestStreak: 3,
        activeDays: 6,
        totalReviews: 7,
        totalLessons: 4,
        days: [
          { localDate: "2026-06-10", reviewCount: 1, lessonCount: 0, totalCount: 1 },
          { localDate: "2026-06-11", reviewCount: 0, lessonCount: 1, totalCount: 1 },
          { localDate: "2026-06-12", reviewCount: 2, lessonCount: 0, totalCount: 2 },
          { localDate: "2026-06-15", reviewCount: 1, lessonCount: 0, totalCount: 1 },
          { localDate: "2026-06-17", reviewCount: 0, lessonCount: 2, totalCount: 2 },
          { localDate: "2026-06-18", reviewCount: 3, lessonCount: 1, totalCount: 4 },
        ],
      },
    });
  });

  it("keeps yesterday's study streak current until the user studies today", async () => {
    const { repository, service } = createHarness();
    repository.setStudyActivity([
      { localDate: "2026-06-16", reviewCount: 1, lessonCount: 0 },
      { localDate: "2026-06-17", reviewCount: 1, lessonCount: 0 },
    ]);

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      studyActivity: {
        currentStreak: 2,
        longestStreak: 2,
      },
    });
  });

  it("returns due reviews, forecast buckets, leech candidates, and recent stats", async () => {
    const { repository, service } = createHarness();
    repository.setLessonItems([createLessonItem("lesson-a", 1), createLessonItem("lesson-b", 2)]);
    repository.addState(createState("owner", "state-due", "card-due", "2026-06-17T09:00:00.000Z"));
    repository.addState(
      createState("owner", "state-leech", "card-leech", "2026-06-18T10:00:00.000Z", {
        wrongCount: 9,
        correctStreak: 1,
      }),
    );
    repository.addState(
      createState("owner", "state-burned", "card-burned", null, {
        burnedAt: "2026-06-18T08:00:00.000Z",
        stageIndex: 9,
      }),
    );
    repository.addReviewAnswer("owner", "correct", new Date("2026-06-18T08:00:00.000Z"));
    repository.addReviewAnswer("owner", "typo", new Date("2026-06-18T08:10:00.000Z"));
    repository.addReviewAnswer("owner", "wrong", new Date("2026-06-18T08:20:00.000Z"));
    repository.addReviewAnswer("owner", "wrong", new Date("2026-06-10T08:20:00.000Z"));

    const dashboard = await service.getDashboard(createUser("owner"));

    expect(dashboard.counts).toEqual({
      dueReviews: 1,
      availableLessons: 2,
      burnedCards: 1,
      leechCandidates: 1,
    });
    expect(dashboard.reviewForecast).toEqual([
      {
        bucketKey: "2026-06-18T12:00",
        localDate: "2026-06-18",
        localHour: 12,
        dueCount: 1,
      },
      {
        bucketKey: "2026-06-18T13:00",
        localDate: "2026-06-18",
        localHour: 13,
        dueCount: 1,
      },
    ]);
    expect(dashboard.workload).toEqual({
      reviews: {
        dueNow: 1,
        next24Hours: 1,
        laterThisWeek: 0,
        budget: 20,
        pressurePercent: 10,
      },
      lessons: {
        completedToday: 0,
        remainingToday: 10,
        dailyLimit: 10,
        percent: 0,
      },
    });
    expect(dashboard.srsStageSpread).toEqual([
      expect.objectContaining({
        srsSystemId: "srs-default",
        totalCards: 3,
        stages: expect.arrayContaining([
          expect.objectContaining({
            stageIndex: 1,
            totalCards: 2,
            cardsByItemType: {
              component: 0,
              kanji: 2,
              word: 0,
              sentence: 0,
            },
          }),
          expect.objectContaining({
            stageIndex: 9,
            totalCards: 1,
            cardsByItemType: {
              component: 0,
              kanji: 1,
              word: 0,
              sentence: 0,
            },
          }),
        ]),
      }),
    ]);
    expect(dashboard.leechCandidates).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({
          japanese: "card-leech",
          srs: expect.objectContaining({
            leech: expect.objectContaining({
              score: 16,
              isCandidate: true,
            }),
          }),
        }),
        leech: expect.objectContaining({
          score: 16,
          wrongCount: 9,
          correctStreak: 1,
        }),
      }),
    ]);
    expect(dashboard.recentReviewStats).toMatchObject({
      since: RECENT_SINCE,
      total: 3,
      correct: 1,
      wrong: 1,
      typo: 1,
      accuracy: 0.667,
    });
    expect(dashboard.recentActivity).toMatchObject({
      mistakes: [
        {
          item: expect.objectContaining({ id: "item-card-leech", japanese: "card-leech" }),
        },
      ],
      availableLessons: [
        { item: expect.objectContaining({ id: "lesson-a" }) },
        { item: expect.objectContaining({ id: "lesson-b" }) },
      ],
      burned: [
        {
          item: expect.objectContaining({ id: "item-card-burned", japanese: "card-burned" }),
        },
      ],
    });
  });

  it("returns current course and level progress after completed lessons", async () => {
    const { repository, service } = createHarness();
    repository.setLessonItems([
      createLessonItem("item-burned", 1),
      createLessonItem("item-started", 2),
      createLessonItem("item-open", 3),
      {
        ...createLessonItem("item-locked", 4),
        dependencies: [{ prerequisiteItemId: "missing-prerequisite", requiredStage: 5 }],
      },
    ]);
    repository.setCourse({
      id: "course-demo",
      title: "Demo course",
      levels: [
        {
          id: "level-1",
          levelNumber: 1,
          passPolicy: {
            version: 1,
            itemKind: "KANJI",
            passStageIndex: 5,
            requiredPercentage: 100,
          },
          completedAt: null,
          items: [
            {
              id: "item-burned",
              itemType: "component",
              cardIds: ["card-burned"],
              startedCardIds: ["card-burned"],
              burnedCardIds: ["card-burned"],
              cardStages: [{ cardId: "card-burned", stageIndex: 9 }],
            },
            {
              id: "item-started",
              itemType: "kanji",
              cardIds: ["card-started-meaning", "card-started-reading"],
              startedCardIds: ["card-started-meaning", "card-started-reading"],
              burnedCardIds: [],
              cardStages: [
                { cardId: "card-started-meaning", stageIndex: 4 },
                { cardId: "card-started-reading", stageIndex: 4 },
              ],
            },
            {
              id: "item-open",
              itemType: "word",
              cardIds: ["card-open"],
              startedCardIds: [],
              burnedCardIds: [],
              cardStages: [{ cardId: "card-open", stageIndex: null }],
            },
            {
              id: "item-locked",
              itemType: "sentence",
              cardIds: ["card-locked"],
              startedCardIds: [],
              burnedCardIds: [],
              cardStages: [{ cardId: "card-locked", stageIndex: null }],
            },
          ],
        },
        {
          id: "level-2",
          levelNumber: 2,
          passPolicy: {
            version: 1,
            itemKind: "KANJI",
            passStageIndex: 5,
            requiredPercentage: 100,
          },
          completedAt: null,
          items: [
            {
              id: "item-next",
              itemType: "kanji",
              cardIds: ["card-next"],
              startedCardIds: [],
              burnedCardIds: [],
              cardStages: [{ cardId: "card-next", stageIndex: null }],
            },
          ],
        },
      ],
    });

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      currentCourse: {
        id: "course-demo",
        title: "Demo course",
        currentLevel: 1,
        levelProgress: {
          level: 1,
          completedItems: 2,
          totalItems: 4,
          completedCards: 3,
          totalCards: 5,
          percent: 50,
          cardPercent: 60,
          pass: {
            policyVersion: 1,
            itemType: "kanji",
            stageIndex: 5,
            stageName: "Stage 5",
            requiredPercentage: 100,
            passedItems: 0,
            requiredItems: 1,
            totalItems: 1,
            percent: 0,
            currentlyPassed: false,
            completedAt: null,
          },
          itemsByType: [
            {
              itemType: "component",
              totalItems: 1,
              locked: 0,
              available: 0,
              inProgress: 0,
              passed: 0,
              burned: 1,
            },
            {
              itemType: "kanji",
              totalItems: 1,
              locked: 0,
              available: 0,
              inProgress: 1,
              passed: 0,
              burned: 0,
            },
            {
              itemType: "word",
              totalItems: 1,
              locked: 0,
              available: 1,
              inProgress: 0,
              passed: 0,
              burned: 0,
            },
            {
              itemType: "sentence",
              totalItems: 1,
              locked: 1,
              available: 0,
              inProgress: 0,
              passed: 0,
              burned: 0,
            },
          ],
        },
      },
    });
  });

  it("keeps historical level completion while reporting the current demoted stage", async () => {
    const { repository, service } = createHarness();
    repository.setCourse({
      id: "course-demo",
      title: "Demo course",
      levels: [
        {
          id: "level-1",
          levelNumber: 1,
          passPolicy: {
            version: 1,
            itemKind: "KANJI",
            passStageIndex: 5,
            requiredPercentage: 100,
          },
          completedAt: NOW,
          items: [
            {
              id: "kanji-one",
              itemType: "kanji",
              cardIds: ["card-kanji-one"],
              startedCardIds: ["card-kanji-one"],
              burnedCardIds: [],
              cardStages: [{ cardId: "card-kanji-one", stageIndex: 4 }],
            },
          ],
        },
      ],
    });

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      currentCourse: {
        currentLevel: 1,
        levelProgress: {
          pass: {
            passedItems: 0,
            requiredItems: 1,
            currentlyPassed: false,
            completedAt: NOW.toISOString(),
          },
        },
      },
    });
  });

  it("preserves latest unlock groups and explains the shortest locked path", async () => {
    const { repository, service } = createHarness();
    repository.setLessonItems([
      createLessonItem("component-a", 1),
      createLessonItem("kanji-b", 2),
      {
        ...createLessonItem("chain-only", 3),
        dependencies: [{ prerequisiteItemId: "off-course", requiredStage: 5 }],
      },
      {
        ...createLessonItem("word-longer-path", 4),
        dependencies: [{ prerequisiteItemId: "chain-only", requiredStage: 5 }],
      },
      {
        ...createLessonItem("word-locked", 5),
        dependencies: [
          { prerequisiteItemId: "component-a", requiredStage: 5 },
          { prerequisiteItemId: "kanji-b", requiredStage: 4 },
        ],
      },
      {
        ...createLessonItem("word-tied-later", 6),
        dependencies: [{ prerequisiteItemId: "kanji-b", requiredStage: 4 }],
      },
    ]);
    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "chain-only",
      learningCardId: "card-chain-only",
      stageIndex: 2,
      createdAt: NOW,
    });
    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "component-a",
      learningCardId: "card-component-a",
      stageIndex: 4,
      createdAt: NOW,
    });
    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "kanji-b",
      learningCardId: "card-kanji-b",
      stageIndex: 2,
      createdAt: NOW,
    });
    repository.setUnlockEvents([
      {
        reviewSessionId: "review-latest",
        learningItemId: "component-unlocked",
        unlockedAt: NOW,
      },
      {
        reviewSessionId: "review-latest",
        learningItemId: "word-unlocked",
        unlockedAt: NOW,
      },
    ]);
    repository.setCourse({
      id: "course-demo",
      title: "Demo course",
      levels: [
        {
          id: "level-1",
          levelNumber: 1,
          passPolicy: {
            version: 1,
            itemKind: "KANJI",
            passStageIndex: 5,
            requiredPercentage: 100,
          },
          completedAt: null,
          items: [],
        },
      ],
    });

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      currentCourse: {
        journey: {
          newlyUnlocked: {
            reviewSessionId: "review-latest",
            unlockedAt: NOW.toISOString(),
            groups: [
              {
                itemType: "component",
                items: [expect.objectContaining({ id: "component-unlocked" })],
              },
              {
                itemType: "word",
                items: [expect.objectContaining({ id: "word-unlocked" })],
              },
            ],
          },
          nextLocked: {
            target: expect.objectContaining({ id: "word-locked" }),
            unmetPrerequisites: [
              {
                item: expect.objectContaining({ id: "component-a" }),
                currentStage: 4,
                requiredStage: 5,
              },
              {
                item: expect.objectContaining({ id: "kanji-b" }),
                currentStage: 2,
                requiredStage: 4,
              },
            ],
            shortestPath: [
              {
                item: expect.objectContaining({ id: "component-a" }),
                currentStage: 4,
                requiredStage: 5,
              },
            ],
          },
          nextAction: { kind: "wait", availableAt: null },
        },
      },
    });
  });

  it("summarizes today's lesson capacity using distinct completed items", async () => {
    const { repository, service } = createHarness();
    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "item-today",
      learningCardId: "card-today-meaning",
      stageIndex: 1,
      createdAt: NOW,
    });
    repository.addLessonProgress({
      userId: "owner",
      learningItemId: "item-today",
      learningCardId: "card-today-reading",
      stageIndex: 1,
      createdAt: NOW,
    });

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      workload: {
        lessons: {
          completedToday: 1,
          remainingToday: 9,
          dailyLimit: 10,
          percent: 10,
        },
      },
    });
  });

  it("uses the user's timezone for forecast buckets", async () => {
    vi.setSystemTime(new Date("2026-01-01T10:00:00.000Z"));

    const { repository, service } = createHarness();
    repository.addState(
      createState("owner", "state-night", "card-night", "2026-01-01T21:30:00.000Z"),
    );

    await expect(service.getDashboard(createUser("owner"))).resolves.toMatchObject({
      reviewForecast: [
        {
          bucketKey: "2026-01-02T00:00",
          localDate: "2026-01-02",
          localHour: 0,
          dueCount: 1,
        },
      ],
    });
  });
});

class InMemoryDashboardRepository extends DashboardRepository {
  private readonly states: InMemoryDashboardSrsStateRecord[] = [];
  private lessonItems: readonly DashboardLessonItemRecord[] = [];
  private lessonProgress: InMemoryDashboardLessonProgressRecord[] = [];
  private kanaProgress: InMemoryDashboardKanaProgressRecord[] = [];
  private readonly completedReviewSessionUserIds = new Set<string>();
  private studyActivity: readonly DashboardStudyActivityDayRecord[] = [];
  private unlockEvents: readonly DashboardUnlockEventRecord[] = [];
  private readonly reviewAnswers: {
    readonly userId: string;
    readonly result: DashboardReviewResult;
    readonly answeredAt: Date;
  }[] = [];
  private course: DashboardCourseProgressRecord | null = null;

  async loadCourseData(userId: string): ReturnType<DashboardRepository["loadCourseData"]> {
    return {
      lessonItems: this.lessonItems,
      currentCourse: this.course,
      unlockEvents: this.unlockEvents,
      externalPrerequisiteCardIds: new Map<string, readonly string[]>(),
      lessonProgress: this.lessonProgress
        .filter((record) => record.userId === userId)
        .map(({ userId: _userId, burnedAt = null, ...record }) => ({ ...record, burnedAt })),
    };
  }

  async listKanaProgress(userId: string): Promise<readonly DashboardKanaProgressRecord[]> {
    return this.kanaProgress
      .filter((record) => record.userId === userId)
      .map(({ userId: _userId, ...record }) => record);
  }

  async hasCompletedReviewSession(userId: string): Promise<boolean> {
    return this.completedReviewSessionUserIds.has(userId);
  }

  async countDueReviews(userId: string, now: Date): Promise<number> {
    return this.states.filter(
      (state) =>
        state.userId === userId &&
        state.burnedAt === null &&
        state.availableAt !== null &&
        state.availableAt.getTime() <= now.getTime(),
    ).length;
  }

  async countBurnedCards(userId: string): Promise<number> {
    return this.states.filter((state) => state.userId === userId && state.burnedAt !== null).length;
  }

  async listLeechSignals(
    userId: string,
    _since: Date,
  ): Promise<readonly DashboardLeechSignalRecord[]> {
    return this.states.filter(
      (state) =>
        state.userId === userId &&
        state.burnedAt === null &&
        (state.wrongCount > 0 || state.recentWrongCount > 0),
    );
  }

  async listRecentMistakeItems(
    userId: string,
    _since: Date,
    limit: number,
  ): Promise<readonly DashboardRecentItemRecord[]> {
    return this.states
      .filter(
        (state) => state.userId === userId && (state.wrongCount > 0 || state.recentWrongCount > 0),
      )
      .slice(0, limit)
      .map((state) => toRecentItemRecord(state, NOW));
  }

  async listAvailableLessonItems(
    itemIds: readonly string[],
    limit: number,
  ): Promise<readonly DashboardRecentItemRecord[]> {
    return itemIds.slice(0, limit).map((itemId) => ({
      occurredAt: null,
      item: {
        id: itemId,
        itemType: itemId.startsWith("component")
          ? "component"
          : itemId.startsWith("word")
            ? "word"
            : itemId.startsWith("sentence")
              ? "sentence"
              : "kanji",
        japanese: itemId,
        reading: null,
        translations: {
          ru: [{ locale: "ru-RU", text: itemId, isPrimary: true, sourceKind: "curated" }],
          en: [{ locale: "en-US", text: itemId, isPrimary: true, sourceKind: "curated" }],
        },
        level: 1,
        jlptLevel: "N5",
      },
      srs: null,
    }));
  }

  async listLatestUnlockEvents(_userId: string): Promise<readonly DashboardUnlockEventRecord[]> {
    return this.unlockEvents;
  }

  async listRecentBurnedItems(
    userId: string,
    limit: number,
  ): Promise<readonly DashboardRecentItemRecord[]> {
    return this.states
      .filter((state) => state.userId === userId && state.burnedAt !== null)
      .slice(0, limit)
      .map((state) => toRecentItemRecord(state, state.burnedAt));
  }

  async listStudyActivity(
    _userId: string,
    _since: Date,
    _timezone: string,
  ): Promise<readonly DashboardStudyActivityDayRecord[]> {
    return this.studyActivity;
  }

  async listForecastStates(
    userId: string,
    horizonEnd: Date,
  ): Promise<readonly DashboardSrsStateRecord[]> {
    return this.states.filter(
      (state) =>
        state.userId === userId &&
        state.burnedAt === null &&
        state.availableAt !== null &&
        state.availableAt.getTime() <= horizonEnd.getTime(),
    );
  }

  async listSrsStageSpread(userId: string): Promise<readonly DashboardSrsStageSpreadRecord[]> {
    const states = this.states.filter((state) => state.userId === userId);
    const systemIds = [...new Set(states.map((state) => state.srsSystemId))].sort();

    return systemIds.map((srsSystemId) => {
      const systemStates = states.filter((state) => state.srsSystemId === srsSystemId);
      const stages = systemStates[0]?.stages ?? [];

      return {
        srsSystemId,
        srsSystemTitle: "Default SRS",
        stages: stages.map((stage) => {
          const stageStates = systemStates.filter((state) => state.stageIndex === stage.stageIndex);

          return {
            stageIndex: stage.stageIndex,
            name: stage.name,
            isBurned: stage.isBurned ?? false,
            cardsByItemType: {
              component: countStatesByItemType(stageStates, "component"),
              kanji: countStatesByItemType(stageStates, "kanji"),
              word: countStatesByItemType(stageStates, "word"),
              sentence: countStatesByItemType(stageStates, "sentence"),
            },
          };
        }),
      };
    });
  }

  async countRecentReviewResults(
    userId: string,
    since: Date,
    now: Date,
  ): Promise<readonly DashboardReviewResultCountRecord[]> {
    const countByResult = new Map<DashboardReviewResult, number>();

    for (const answer of this.reviewAnswers) {
      if (
        answer.userId !== userId ||
        answer.answeredAt.getTime() < since.getTime() ||
        answer.answeredAt.getTime() > now.getTime()
      ) {
        continue;
      }

      countByResult.set(answer.result, (countByResult.get(answer.result) ?? 0) + 1);
    }

    return [...countByResult.entries()].map(([result, count]) => ({ result, count }));
  }

  addState(state: InMemoryDashboardSrsStateRecord): void {
    this.states.push(state);
  }

  setLessonItems(items: readonly DashboardLessonItemRecord[]): void {
    this.lessonItems = items;
  }

  addLessonProgress(progress: InMemoryDashboardLessonProgressRecord): void {
    this.lessonProgress.push(progress);
  }

  setKanaProgress(userId: string, progress: readonly DashboardKanaProgressRecord[]): void {
    this.kanaProgress = progress.map((record) => ({ ...record, userId }));
  }

  completeReviewSession(userId: string): void {
    this.completedReviewSessionUserIds.add(userId);
  }

  addReviewAnswer(userId: string, result: DashboardReviewResult, answeredAt: Date): void {
    this.reviewAnswers.push({ userId, result, answeredAt });
  }

  setStudyActivity(records: readonly DashboardStudyActivityDayRecord[]): void {
    this.studyActivity = records;
  }

  setCourse(course: DashboardCourseProgressRecord): void {
    this.course = course;
  }

  setUnlockEvents(events: readonly DashboardUnlockEventRecord[]): void {
    this.unlockEvents = events;
  }
}

type InMemoryDashboardSrsStateRecord = DashboardSrsStateRecord & {
  readonly userId: string;
  readonly recentWrongCount: number;
  readonly stageDropCount: number;
  readonly stageDropMagnitude: number;
  readonly item: DashboardLeechSignalRecord["item"];
};

type InMemoryDashboardLessonProgressRecord = Omit<DashboardLessonProgressRecord, "burnedAt"> & {
  readonly userId: string;
  readonly burnedAt?: Date | null;
};

type InMemoryDashboardKanaProgressRecord = DashboardKanaProgressRecord & {
  readonly userId: string;
};

function createHarness(): {
  readonly repository: InMemoryDashboardRepository;
  readonly service: DashboardService;
} {
  const repository = new InMemoryDashboardRepository();

  return {
    repository,
    service: new DashboardService(repository),
  };
}

function countStatesByItemType(
  states: readonly InMemoryDashboardSrsStateRecord[],
  itemType: DashboardLeechSignalRecord["item"]["itemType"],
): number {
  return states.filter((state) => state.item.itemType === itemType).length;
}

function toRecentItemRecord(
  state: InMemoryDashboardSrsStateRecord,
  occurredAt: Date | null,
): DashboardRecentItemRecord {
  return {
    occurredAt,
    item: state.item,
    srs: {
      stageIndex: state.stageIndex,
      availableAt: state.availableAt,
      burnedAt: state.burnedAt,
      wrongCount: state.wrongCount,
      correctStreak: state.correctStreak,
      stages: state.stages,
    },
  };
}

function createLessonItem(id: string, sortOrder: number): DashboardLessonItemRecord {
  return {
    courseId: "course-demo",
    courseLevelNumber: 1,
    sortOrder,
    id,
    cardIds: [`card-${id}`],
    dependencies: [],
  };
}

function createState(
  userId: string,
  stateId: string,
  cardId: string,
  availableAt: string | null,
  options: {
    readonly stageIndex?: number;
    readonly srsSystemId?: string;
    readonly burnedAt?: string | null;
    readonly wrongCount?: number;
    readonly correctStreak?: number;
    readonly recentWrongCount?: number;
    readonly stageDropCount?: number;
    readonly stageDropMagnitude?: number;
  } = {},
): InMemoryDashboardSrsStateRecord {
  return {
    id: stateId,
    userId,
    learningCardId: cardId,
    srsSystemId: options.srsSystemId ?? "srs-default",
    stageIndex: options.stageIndex ?? 1,
    availableAt: availableAt === null ? null : new Date(availableAt),
    burnedAt:
      options.burnedAt === undefined || options.burnedAt === null
        ? null
        : new Date(options.burnedAt),
    wrongCount: options.wrongCount ?? 0,
    correctStreak: options.correctStreak ?? 0,
    recentWrongCount: options.recentWrongCount ?? 0,
    stageDropCount: options.stageDropCount ?? 0,
    stageDropMagnitude: options.stageDropMagnitude ?? 0,
    stages: DEFAULT_SRS_STAGES,
    item: {
      id: `item-${cardId}`,
      itemType: "kanji",
      japanese: cardId,
      reading: null,
      translations: {
        ru: [{ locale: "ru-RU", text: cardId, isPrimary: true, sourceKind: "curated" }],
        en: [{ locale: "en-US", text: cardId, isPrimary: true, sourceKind: "curated" }],
      },
      level: 1,
      jlptLevel: "N5",
    },
  };
}

function createUser(id: string): CurrentUserDto {
  return {
    id,
    email: `${id}@example.test`,
    displayName: id,
    role: "USER",
    settings: {
      locale: "ru-RU",
      translationDisplayMode: "ru-en",
      timezone: "Europe/Moscow",
      dailyLessonLimit: 10,
      reviewBudget: 20,
      strictMode: false,
      dashboardWidgets: DEFAULT_DASHBOARD_WIDGET_PREFERENCES,
    },
  };
}
