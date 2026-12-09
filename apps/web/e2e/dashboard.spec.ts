import { expect, type Page, test } from "@playwright/test";
import { captureLearnerThemes } from "./support/capture-learner-themes";
import { changeAccount } from "./support/change-account";

import {
  DEFAULT_DASHBOARD_WIDGET_PREFERENCES,
  type DashboardWidgetPreferenceDto,
  type ItemKind,
  type ItemSummary,
} from "@kanji-srs/shared";

const API_BASE_URL = "http://localhost:3001";
const ACCESS_TOKEN = "test-token";

test.describe("dashboard smoke", () => {
  test("defers course reads until selection is opened and retries a failed dashboard GET", async ({
    page,
  }) => {
    await signIn(page);
    let dashboardReads = 0;
    let courseReads = 0;
    await page.route(`${API_BASE_URL}/dashboard`, (route) =>
      route.fulfill(
        ++dashboardReads === 1
          ? { status: 503, json: { message: "Временная ошибка панели" } }
          : { json: buildMinimalDashboard("course-1", "Базовый курс") },
      ),
    );
    await page.route(`${API_BASE_URL}/courses`, (route) => {
      courseReads++;
      return route.fulfill({ json: buildCourseList("course-1") });
    });
    await page.goto("/dashboard");
    await expect(page.getByText("Временная ошибка панели", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Повторить загрузку", exact: true }).click();
    await expect(page.locator(".dashboard-page")).toHaveAttribute(
      "data-dashboard-freshness",
      "confirmed",
    );
    expect(courseReads).toBe(0);
    await page.getByText("Выбор курса", { exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Текущий курс" })).toBeVisible();
    expect(courseReads).toBe(1);
    await page.getByText("Выбор курса", { exact: true }).click();
    await page.getByText("Выбор курса", { exact: true }).click();
    expect(courseReads).toBe(1);
    expect(dashboardReads).toBe(2);
  });

  for (const status of [200, 401])
    test(`ignores an obsolete owner's dashboard response (${status})`, async ({ page }) => {
      await signIn(page);
      let release!: () => void;
      let started!: () => void;
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });
      const pending = new Promise<void>((resolve) => {
        started = resolve;
      });
      await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
        if (route.request().headers().authorization === `Bearer ${ACCESS_TOKEN}`) {
          started();
          await held;
          await route
            .fulfill(
              status === 200
                ? { json: buildMinimalDashboard("old", "Старый курс") }
                : { status: 401, json: { message: "Old owner expired" } },
            )
            .catch(() => undefined);
        } else {
          const data = buildMinimalDashboard("new", "Новый курс");
          await route.fulfill({ json: { ...data, user: { ...data.user, id: "new-owner" } } });
        }
      });
      await page.goto("/dashboard");
      await pending;
      await changeAccount(page);
      await expect(page.locator(".current-level-panel")).toContainText("Новый курс");
      release();
      await expect(page.locator(".current-level-panel")).toContainText("Новый курс");
      await expect(page.getByText("Старый курс", { exact: true })).toHaveCount(0);
      expect(await page.evaluate(() => localStorage.getItem("kanji-srs.accessToken"))).toBe(
        "new-owner-token",
      );
    });

  test("restores an honest snapshot on navigation and recovers a failed background refresh", async ({
    page,
  }) => {
    await signIn(page);
    let reads = 0;
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      reads++;
      if (reads === 2) {
        await held;
        await route.fulfill({ status: 503, json: { message: "Refresh unavailable" } });
        return;
      }
      const data = buildMinimalDashboard("course-1", "Базовый курс");
      await route.fulfill({
        json: { ...data, counts: { ...data.counts, dueReviews: reads === 1 ? 7 : 2 } },
      });
    });
    await page.goto("/dashboard");
    await expect(page.getByRole("link", { name: "К повторению: 7", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Поиск", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Поиск", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Панель", exact: true }).click();
    await expect(page.getByRole("link", { name: "К повторению: 7", exact: true })).toBeVisible();
    await expect(page.locator(".dashboard-page")).toHaveAttribute(
      "data-dashboard-freshness",
      "snapshot",
    );
    await expect(page.getByText("Обновляю данные...", { exact: false })).toBeVisible();
    release();
    await expect(page.locator('.dashboard-page .form-error[role="alert"]')).toContainText(
      "Показаны последние полученные данные.",
    );
    await page.getByRole("button", { name: "Обновить панель", exact: true }).click();
    await expect(page.getByRole("link", { name: "К повторению: 2", exact: true })).toBeVisible();
    await expect(page.locator(".dashboard-page")).toHaveAttribute(
      "data-dashboard-freshness",
      "confirmed",
    );
  });
  test("loads course choices automatically only when no current course is available", async ({
    page,
  }) => {
    await signIn(page);
    let courses = 0;
    await page.route(`${API_BASE_URL}/dashboard`, (route) =>
      route.fulfill({
        json: { ...buildMinimalDashboard("course-1", "Fixture"), currentCourse: null },
      }),
    );
    await page.route(`${API_BASE_URL}/courses`, (route) => {
      courses++;
      return route.fulfill({ json: buildCourseList("course-1") });
    });
    await page.goto("/dashboard");
    await expect(page.getByRole("combobox", { name: "Текущий курс" })).toBeVisible();
    expect(courses).toBe(1);
  });

  test("replaces a long initial wait with honest feedback and retries only the GET", async ({
    page,
  }) => {
    await signIn(page);
    await page.clock.install();
    let reads = 0;
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      if (++reads === 1) await held;
      await route
        .fulfill({ json: buildMinimalDashboard("course-1", "Базовый курс") })
        .catch(() => undefined);
    });
    await page.goto("/dashboard");
    await expect(page.getByText("Загружаю расписание.", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Открыть повторения", exact: true }),
    ).toHaveAttribute("href", "/reviews");
    await expect(page.getByRole("link", { name: "Открыть уроки", exact: true })).toHaveAttribute(
      "href",
      "/lessons",
    );
    await expect(page.locator(".metric-count-placeholder")).toHaveCount(2);
    await page.clock.fastForward(7100);
    await expect(page.getByText("Сервер отвечает дольше обычного.", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Повторить загрузку", exact: true }).click();
    await expect(page.locator(".dashboard-page")).toHaveAttribute(
      "data-dashboard-freshness",
      "confirmed",
    );
    release();
    expect(reads).toBe(2);
  });

  test("keeps the first screen usable at 320px when the dashboard request times out", async ({
    page,
  }) => {
    await signIn(page);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.clock.install();
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      await held;
      await route
        .fulfill({ json: buildMinimalDashboard("course-1", "Базовый курс") })
        .catch(() => undefined);
    });
    try {
      await page.goto("/dashboard");
      await expect(page.getByText("Загружаю расписание.", { exact: true })).toBeVisible();
      await page.clock.fastForward(85_100);
      await expect(page.locator(".dashboard-connection").getByRole("alert")).toHaveText(
        "Панель не ответила вовремя.",
      );
      const links = page.locator(".dashboard-page .metric-card-link");
      await expect(links).toHaveCount(2);
      for (const theme of ["light", "dark"]) {
        await page.evaluate((value) => {
          document.documentElement.dataset.interfaceTheme = value;
        }, theme);
        const [first, second] = [
          await links.nth(0).boundingBox(),
          await links.nth(1).boundingBox(),
        ];
        expect(first).not.toBeNull();
        expect(second).not.toBeNull();
        expect(second!.y).toBe(first!.y);
        expect(first!.x + first!.width).toBeLessThanOrEqual(second!.x);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          320,
        );
      }
      await page.getByRole("link", { name: "Открыть уроки", exact: true }).click();
      await expect(page).toHaveURL(/\/lessons$/);
    } finally {
      release();
    }
  });

  test("mounts secondary statistics only after opening them and keeps the daily priority", async ({
    page,
  }) => {
    await signIn(page);
    const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
    await page.route(`${API_BASE_URL}/dashboard`, (route) =>
      route.fulfill({
        json: { ...dashboard, counts: { ...dashboard.counts, dueReviews: 3 } },
      }),
    );
    await page.goto("/dashboard");
    await expect(page.getByRole("link", { name: "К повторению: 3", exact: true })).toHaveAttribute(
      "data-priority",
      "true",
    );
    const workload = page.locator('[data-dashboard-widget="workload"]');
    await expect(workload).toHaveCount(0);
    await page.getByText("Статистика и история", { exact: true }).click();
    const content = workload.getByRole("heading", {
      name: "Баланс нагрузки",
      exact: true,
      includeHidden: true,
    });
    await expect(content).toHaveCount(0);
    await workload.locator("summary").click();
    await expect(content).toBeVisible();
    await workload.locator("summary").click();
    await expect(content).toBeHidden();
    await expect(content).toHaveCount(1);
  });

  test("keeps the daily action primary and opens secondary navigation with keyboard recovery", async ({
    page,
  }) => {
    await signIn(page);
    await page.route(`${API_BASE_URL}/courses`, (route) =>
      route.fulfill({ json: buildCourseList("course-1") }),
    );
    const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
    await page.route(`${API_BASE_URL}/dashboard`, (route) =>
      route.fulfill({ json: { ...dashboard, counts: { ...dashboard.counts, dueReviews: 3 } } }),
    );
    await page.goto("/dashboard");
    await expect(page.locator(".dashboard-heading .primary-action")).toHaveCount(0);
    await expect(page.locator(".metric-card-action")).toHaveText([
      "Начать повторение",
      "Начать урок",
    ]);
    await expect(page.locator("a.metric-card-link")).toHaveCount(2);
    await expect(page.locator(".metric-card")).toHaveCount(2);
    await captureLearnerThemes(page, test.info(), "dashboard");
    await expect(page.locator(".dashboard-secondary-counts")).toContainText("Сожжено");
    await expect(page.locator(".dashboard-secondary-counts")).toContainText("Сложные");
    if (test.info().project.name === "desktop")
      await expect(page.getByRole("heading", { name: "Прогноз", exact: true })).toBeInViewport({
        ratio: 1,
      });
    await expect(page.getByRole("heading", { name: "Баланс нагрузки", exact: true })).toBeHidden();
    await page.getByText("Статистика и история", { exact: true }).click();
    await page.locator('[data-dashboard-widget="workload"] > details > summary').click();
    await expect(page.getByRole("heading", { name: "Баланс нагрузки", exact: true })).toBeVisible();
    await page.locator('[data-dashboard-widget="workload"] > details > summary').click();
    await expect(page.getByRole("heading", { name: "Баланс нагрузки", exact: true })).toBeHidden();
    const isMobile = test.info().project.name === "mobile";
    const more = page.getByRole("button", { name: "Другие разделы", exact: true });
    if (isMobile) await more.click();
    else await expect(more).toBeHidden();
    const navigation = page.getByRole("navigation", {
      name: isMobile ? "Другие разделы" : "Библиотека и настройки",
      exact: true,
    });
    await expect(navigation.getByRole("link", { name: "Практика", exact: true })).toHaveAttribute(
      "href",
      "/practice",
    );
    await expect(navigation.getByRole("link", { name: "Админ", exact: true })).toHaveCount(0);
    if (isMobile) {
      await page.keyboard.press("Escape");
      await expect(navigation).toBeHidden();
      await expect(more).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: test.info().outputPath("dashboard-focused.png"),
      fullPage: true,
    });
  });
  test("claims a fresh reminder once without a permission prompt and closes it on logout", async ({
    page,
  }) => {
    await signIn(page);
    await page.addInitScript(() => {
      const user = JSON.parse(localStorage.getItem("kanji-srs.user")!);
      user.settings.reviewRemindersEnabled = true;
      localStorage.setItem("kanji-srs.user", JSON.stringify(user));
      const state = { notifications: [] as { title: string; options: unknown }[], closed: 0 };
      Object.assign(window, { __reminderTest: state });
      class MockNotification {
        static permission = "granted";
        static requestPermission() {
          throw new Error("Unexpected permission request");
        }
        onclick: (() => void) | null = null;
        constructor(title: string, options: unknown) {
          state.notifications.push({ title, options });
        }
        close() {
          state.closed++;
        }
      }
      Object.defineProperty(window, "Notification", {
        configurable: true,
        value: MockNotification,
      });
    });
    let claims = 0;
    await page.route(`${API_BASE_URL}/courses`, (route) =>
      route.fulfill({ json: buildCourseList("course-1") }),
    );
    await page.route(`${API_BASE_URL}/dashboard`, (route) => {
      const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
      return route.fulfill({
        json: { ...dashboard, counts: { ...dashboard.counts, dueReviews: 2 } },
      });
    });
    await page.route(`${API_BASE_URL}/users/me/review-reminders/claim`, (route) => {
      claims++;
      expect(route.request().method()).toBe("POST");
      expect(route.request().postDataJSON()).toEqual({});
      return route.fulfill({ json: { shouldNotify: true } });
    });
    await page.goto("/dashboard");
    const notificationState = () =>
      page.evaluate(
        () =>
          (
            window as typeof window & {
              __reminderTest: {
                notifications: { title: string; options: unknown }[];
                closed: number;
              };
            }
          ).__reminderTest,
      );
    await expect.poll(async () => (await notificationState()).notifications.length).toBe(1);
    expect(claims).toBe(1);
    expect((await notificationState()).notifications).toEqual([
      {
        title: "Пора повторить",
        options: { body: "Повторения готовы. Можно продолжить занятия." },
      },
    ]);
    await page.evaluate(() => {
      document.dispatchEvent(new Event("visibilitychange"));
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(claims).toBe(1);
    await page.evaluate(() => {
      localStorage.removeItem("kanji-srs.accessToken");
      localStorage.removeItem("kanji-srs.user");
      window.dispatchEvent(new Event("kanji-srs.auth-changed"));
    });
    await expect.poll(async () => (await notificationState()).closed).toBe(1);
    expect(claims).toBe(1);
  });

  test("loads the dashboard shell", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveTitle("Кандзи SRS");
    await expect(page.getByRole("link", { name: "Кандзи SRS" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Основная навигация" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Панель" })).toBeVisible();
    await expect(page.getByText("Нужен вход в аккаунт.")).toBeVisible();
    await expect(page.getByLabel("Режим перевода карточек")).toBeVisible();
  });

  test("shows 24-hour workload and switches the forecast by day", async ({ page }) => {
    if (test.info().project.name === "mobile")
      await page.setViewportSize({ width: 320, height: 720 });
    await signIn(page);

    await page.route(`${API_BASE_URL}/courses`, async (route) => {
      await route.fulfill({ json: buildCourseList("course-1") });
    });

    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      await route.fulfill({
        json: {
          user: {
            id: "user-1",
            displayName: "Тестовый ученик",
            locale: "ru-RU",
            translationDisplayMode: "ru-en",
            timezone: "Europe/Moscow",
            dashboardWidgets: DEFAULT_DASHBOARD_WIDGET_PREFERENCES,
          },
          counts: {
            dueReviews: 4,
            availableLessons: 2,
            burnedCards: 1,
            leechCandidates: 1,
          },
          newLearnerGuide: {
            kana: {
              hiragana: { masteredCount: 46, totalCount: 46 },
              katakana: { masteredCount: 46, totalCount: 46 },
            },
            firstLessonCompleted: true,
            firstReviewCompleted: true,
          },
          currentCourse: {
            id: "course-1",
            title: "Базовый курс",
            currentLevel: 3,
            levelProgress: {
              level: 3,
              completedItems: 2,
              totalItems: 4,
              completedCards: 4,
              totalCards: 6,
              percent: 50,
              cardPercent: 67,
              pass: {
                policyVersion: 1,
                itemType: "kanji",
                stageIndex: 5,
                stageName: "Guru 1",
                requiredPercentage: 90,
                passedItems: 1,
                requiredItems: 2,
                totalItems: 2,
                percent: 50,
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
                  totalItems: 2,
                  locked: 0,
                  available: 1,
                  inProgress: 1,
                  passed: 0,
                  burned: 0,
                },
                {
                  itemType: "word",
                  totalItems: 1,
                  locked: 1,
                  available: 0,
                  inProgress: 0,
                  passed: 0,
                  burned: 0,
                },
              ],
            },
            journey: {
              newlyUnlocked: {
                reviewSessionId: "review-latest",
                unlockedAt: "2026-06-24T10:00:00.000Z",
                groups: [
                  {
                    itemType: "word",
                    items: [buildRecentDashboardItem("new-word", "word", "一つ", "один предмет")],
                  },
                ],
              },
              nextLocked: {
                target: buildRecentDashboardItem("locked-word", "word", "人口", "население"),
                unmetPrerequisites: [
                  {
                    item: buildRecentDashboardItem("required-kanji", "kanji", "口", "рот"),
                    currentStage: 3,
                    requiredStage: 5,
                  },
                ],
                shortestPath: [
                  {
                    item: buildRecentDashboardItem("required-kanji", "kanji", "口", "рот"),
                    currentStage: 3,
                    requiredStage: 5,
                  },
                ],
              },
              nextAction: { kind: "review", availableAt: null },
            },
          },
          workload: {
            reviews: {
              dueNow: 4,
              next24Hours: 3,
              laterThisWeek: 1,
              budget: 100,
              pressurePercent: 7,
            },
            lessons: {
              completedToday: 2,
              remainingToday: 18,
              dailyLimit: 20,
              percent: 10,
            },
          },
          reviewForecast: [
            {
              bucketKey: "2026-06-24T15:00",
              localDate: "2026-06-24",
              localHour: 15,
              dueCount: 3,
            },
            {
              bucketKey: "2026-06-24T16:00",
              localDate: "2026-06-24",
              localHour: 16,
              dueCount: 1,
            },
            {
              bucketKey: "2026-06-25T09:00",
              localDate: "2026-06-25",
              localHour: 9,
              dueCount: 6,
            },
          ],
          leechCandidates: [
            {
              learningCardId: "card-kanji-trouble-meaning",
              item: {
                id: "item-kanji-trouble",
                itemType: "kanji",
                slug: "kanji:困",
                japanese: "困",
                reading: "こま",
                translations: {
                  displayMode: "ru-en",
                  primaryRu: "затруднение",
                  primaryEn: "trouble",
                  ru: [{ locale: "ru-RU", text: "затруднение", isPrimary: true }],
                  en: [{ locale: "en-US", text: "trouble", isPrimary: true }],
                },
                level: 12,
                jlptLevel: "N3",
                srs: {
                  stageIndex: 4,
                  stageName: "Apprentice 4",
                  availableAt: "2026-06-24T15:00:00.000Z",
                  burnedAt: null,
                  wrongCount: 8,
                  correctStreak: 1,
                  leech: {
                    score: 29,
                    isCandidate: true,
                    wrongCount: 8,
                    correctStreak: 1,
                    recentWrongCount: 2,
                    stageDropCount: 1,
                    stageDropMagnitude: 4,
                    reasons: ["wrong-count", "recent-wrong", "stage-instability"],
                  },
                },
              },
              leech: {
                score: 29,
                isCandidate: true,
                wrongCount: 8,
                correctStreak: 1,
                recentWrongCount: 2,
                stageDropCount: 1,
                stageDropMagnitude: 4,
                reasons: ["wrong-count", "recent-wrong", "stage-instability"],
              },
            },
          ],
          recentReviewStats: {
            since: "2026-06-17T00:00:00.000Z",
            total: 0,
            correct: 0,
            wrong: 0,
            typo: 0,
            reveal: 0,
            manualIgnore: 0,
            resurrect: 0,
            accuracy: null,
          },
          srsStageSpread: [
            {
              srsSystemId: "srs-default",
              srsSystemTitle: "Основная SRS",
              totalCards: 5,
              stages: [
                {
                  stageIndex: 1,
                  name: "Apprentice 1",
                  isBurned: false,
                  totalCards: 4,
                  cardsByItemType: { component: 1, kanji: 2, word: 1, sentence: 0 },
                },
                {
                  stageIndex: 9,
                  name: "Burned",
                  isBurned: true,
                  totalCards: 1,
                  cardsByItemType: { component: 0, kanji: 0, word: 1, sentence: 0 },
                },
              ],
            },
          ],
          recentActivity: {
            mistakes: [
              {
                occurredAt: "2026-06-24T10:00:00.000Z",
                item: buildRecentDashboardItem("recent-mistake", "kanji", "困", "трудность"),
              },
            ],
            availableLessons: [
              {
                occurredAt: null,
                item: buildRecentDashboardItem("available-word", "word", "一つ", "один предмет"),
              },
            ],
            burned: [
              {
                occurredAt: "2026-06-23T10:00:00.000Z",
                item: buildRecentDashboardItem("burned-component", "component", "口", "рот"),
              },
            ],
          },
          studyActivity: {
            rangeStart: "2025-06-25",
            rangeEnd: "2026-06-24",
            currentStreak: 2,
            longestStreak: 3,
            activeDays: 3,
            totalReviews: 9,
            totalLessons: 2,
            days: [
              {
                localDate: "2026-06-22",
                reviewCount: 2,
                lessonCount: 1,
                totalCount: 3,
              },
              {
                localDate: "2026-06-23",
                reviewCount: 3,
                lessonCount: 0,
                totalCount: 3,
              },
              {
                localDate: "2026-06-24",
                reviewCount: 4,
                lessonCount: 1,
                totalCount: 5,
              },
            ],
          },
        },
      });
    });

    await page.goto("/dashboard");

    const level = page.locator(".current-level-panel");
    await expect(level.getByRole("heading", { name: "Уровень 3", exact: true })).toBeVisible();
    await expect(level.getByRole("link", { name: "Кандзи", exact: true })).toHaveAttribute(
      "href",
      "/courses/course-1?level=3&itemType=kanji",
    );
    await expect(
      level.getByRole("progressbar", { name: "Компонент: пройдено 1 из 1" }),
    ).toHaveAttribute("value", "1");
    await expect(
      level.getByRole("progressbar", { name: "Кандзи: пройдено 0 из 2" }),
    ).toHaveAttribute("value", "0");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => innerWidth),
    );

    await expandDashboardDetails(page);
    await expect(page.getByTestId("forecast-bucket").first()).toContainText("24.06.2026, 15:00");
    await expect(page.getByTestId("forecast-bucket").first()).toContainText("3");
    await expect(page.getByTestId("forecast-bucket").nth(1)).toContainText("16:00");
    await expect(page.getByTestId("forecast-bucket").nth(1)).toContainText("1");
    await expect(
      page.getByTestId("forecast-bucket").first().locator(".forecast-volume > span"),
    ).toHaveAttribute("style", "height: 100%;");
    const volume = await page
      .getByTestId("forecast-bucket")
      .nth(1)
      .locator(".forecast-volume > span")
      .evaluate((element) => parseFloat((element as HTMLElement).style.height));
    expect(volume).toBeCloseTo(100 / 3);
    const forecast = page.locator(".forecast-summary");
    await expect(forecast.locator(".forecast-next-total")).toHaveText(
      /3\s*Новых повторений за 24 часа/u,
    );
    const day = forecast.getByLabel("День прогноза");
    await expect(day.locator("option")).toHaveText([
      "24.06.2026 · 4 карточки",
      "25.06.2026 · 6 карточек",
    ]);
    await day.selectOption("2026-06-25");
    await expect(forecast.getByTestId("forecast-bucket")).toHaveCount(1);
    await expect(forecast.getByTestId("forecast-bucket")).toContainText("25.06.2026, 09:00");
    await expect(forecast.getByTestId("forecast-bucket")).toContainText("6 карточек");
    await expect(page.getByTestId("srs-spread-stage")).toHaveCount(2);
    await expect(page.getByTestId("srs-spread-stage").first()).toContainText("Ученик 1");
    await expect(page.getByTestId("srs-spread-stage").last()).toContainText("Закреплено");
    await expect(page.locator(".leech-list")).toContainText("困");
    await expect(page.locator(".leech-list")).toContainText("29");
    await expect(page.getByRole("heading", { name: "Баланс нагрузки" })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Нагрузка повторений 7%" })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Дневной лимит уроков 10%" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Активность за год" })).toBeVisible();
    await expect(page.getByTestId("study-current-streak")).toHaveText("2");
    await expect(page.getByTestId("study-activity-day")).toHaveCount(365);
    await expect(page.locator('[data-local-date="2026-06-24"]')).toHaveAttribute(
      "data-activity-level",
      "4",
    );
    await expect(page.getByRole("progressbar", { name: "Материалы уровня 50%" })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Карточки уровня 67%" })).toBeVisible();
    await expect(
      page.getByRole("progressbar", { name: "Порог уровня выполнен на 50%" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Открыто последними повторениями" }),
    ).toBeVisible();
    await expect(page.locator('.journey-item-links a[href="/items/new-word"]')).toContainText(
      "一つ",
    );
    await expect(page.getByRole("heading", { name: /Путь к.*人口/ })).toBeVisible();
    await expect(page.getByText("этап 3 из 5")).toBeVisible();
    await expect(page.getByLabel("Текущий курс")).toHaveValue("course-1");
    await expect(page.getByTestId("level-progress-type")).toHaveCount(3);
    await expect(page.getByTestId("level-progress-type").nth(1)).toContainText("Кандзи");
    await expect(page.getByTestId("recent-mistakes-item")).toContainText("困");
    await expect(page.getByTestId("recent-available-item")).toContainText("一つ");
    await expect(page.getByTestId("recent-burned-item")).toContainText("口");
    await expect(page.getByRole("link", { name: "Практиковать" }).first()).toHaveAttribute(
      "href",
      "/practice?source=recent-mistakes",
    );
    await expect(page.getByRole("link", { name: /^К повторению:/ })).toHaveAttribute(
      "href",
      "/reviews",
    );
  });

  test("shows empty queues without fake start actions on a narrow screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await signIn(page);
    const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
    await page.route(`${API_BASE_URL}/dashboard`, (route) =>
      route.fulfill({
        json: { ...dashboard, counts: { ...dashboard.counts, availableLessons: 0 } },
      }),
    );
    await page.goto("/dashboard");
    const metrics = page.getByRole("region", { name: "Счётчики" });
    await expect(metrics.getByText("Сейчас нет карточек", { exact: true })).toBeVisible();
    await expect(metrics.getByText("Нет новых материалов", { exact: true })).toBeVisible();
    await expect(metrics.getByRole("link")).toHaveCount(0);
    await expect(page.locator(".dashboard-heading .primary-action")).toHaveAttribute(
      "href",
      "/practice",
    );
    const [first, second] = await Promise.all(
      [0, 1].map((index) => metrics.locator(".metric-card").nth(index).boundingBox()),
    );
    expect(first!.y).toBe(second!.y);
    expect(first!.x + first!.width).toBeLessThanOrEqual(second!.x);
    for (const card of await metrics.locator(".metric-card").all()) {
      expect(
        await card.evaluate((element) => {
          const label = element.querySelector(".metric-card-action");
          if (label === null) return false;
          const bounds = element.getBoundingClientRect();
          const text = label.getBoundingClientRect();
          return (
            text.right <= bounds.right &&
            text.bottom <= bounds.bottom &&
            label.scrollWidth <= label.clientWidth
          );
        }),
      ).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });

  test("shows before-completion, just-completed, and waiting journey states after reload", async ({
    page,
  }) => {
    await signIn(page);
    let phase: "before" | "completed" | "waiting" = "before";

    await page.route(`${API_BASE_URL}/courses`, async (route) => {
      await route.fulfill({ json: buildCourseList("course-1") });
    });
    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
      const pass =
        phase === "before"
          ? dashboard.currentCourse.levelProgress.pass
          : {
              ...dashboard.currentCourse.levelProgress.pass,
              passedItems: phase === "completed" ? 1 : 0,
              percent: phase === "completed" ? 100 : 0,
              currentlyPassed: phase === "completed",
              completedAt: "2026-07-20T18:00:00.000Z",
            };
      const journey =
        phase === "before"
          ? dashboard.currentCourse.journey
          : phase === "completed"
            ? {
                newlyUnlocked: {
                  reviewSessionId: "review-completed",
                  unlockedAt: "2026-07-20T18:00:00.000Z",
                  groups: [
                    {
                      itemType: "word" as const,
                      items: [
                        buildRecentDashboardItem(
                          "unlocked-after-level",
                          "word",
                          "一人",
                          "один человек",
                        ),
                      ],
                    },
                  ],
                },
                nextLocked: null,
                nextAction: { kind: "lesson" as const, availableAt: null },
              }
            : {
                newlyUnlocked: null,
                nextLocked: {
                  target: buildRecentDashboardItem("waiting-word", "word", "入口", "вход"),
                  unmetPrerequisites: [
                    {
                      item: buildRecentDashboardItem("waiting-kanji", "kanji", "入", "входить"),
                      currentStage: 4,
                      requiredStage: 5,
                    },
                  ],
                  shortestPath: [
                    {
                      item: buildRecentDashboardItem("waiting-kanji", "kanji", "入", "входить"),
                      currentStage: 4,
                      requiredStage: 5,
                    },
                  ],
                },
                nextAction: {
                  kind: "wait" as const,
                  availableAt: "2026-07-21T09:00:00.000Z",
                },
              };

      await route.fulfill({
        json: {
          ...dashboard,
          currentCourse: {
            ...dashboard.currentCourse,
            levelProgress: {
              ...dashboard.currentCourse.levelProgress,
              pass,
            },
            journey,
          },
        },
      });
    });

    await page.goto("/dashboard");
    await expect(
      page.getByRole("progressbar", { name: "Порог уровня выполнен на 0%" }),
    ).toBeVisible();

    phase = "completed";
    await page.reload();
    await expandDashboardDetails(page);
    await expect(page.getByText("Уровень завершён.")).toBeVisible();
    await expect(page.getByRole("link", { name: /一人/ })).toBeVisible();

    phase = "waiting";
    await page.reload();
    await expandDashboardDetails(page);
    await expect(
      page.getByText("Уровень завершён; текущие этапы карточек могли снизиться после ошибок."),
    ).toBeVisible();
    await expect(page.getByText(/Следующий шаг: дождаться повторения/)).toBeVisible();
    await expect(page.getByText("этап 4 из 5")).toBeVisible();
  });

  test("guides a new learner through kana, the first lesson, and the first review", async ({
    page,
  }) => {
    await signIn(page);
    let firstLessonCompleted = false;
    let firstReviewCompleted = false;
    let dueReviews = 0;

    await page.route(`${API_BASE_URL}/courses`, async (route) => {
      await route.fulfill({ json: buildCourseList("course-1") });
    });

    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
      await route.fulfill({
        json: {
          ...dashboard,
          counts: { ...dashboard.counts, dueReviews },
          newLearnerGuide: {
            kana: {
              hiragana: { masteredCount: 0, totalCount: 46 },
              katakana: { masteredCount: 0, totalCount: 46 },
            },
            firstLessonCompleted,
            firstReviewCompleted,
          },
          reviewForecast: firstLessonCompleted
            ? [
                {
                  bucketKey: "2026-07-20T22:00",
                  localDate: "2026-07-20",
                  localHour: 22,
                  dueCount: 1,
                },
              ]
            : [],
        },
      });
    });

    await page.goto("/dashboard");

    const guide = page.getByTestId("new-learner-guide");
    await expect(guide).toBeHidden();
    const tiles = await page.locator(".dashboard-study-summary").boundingBox();
    const guideToggle = await page
      .getByRole("button", { name: "Первый учебный цикл", exact: true })
      .boundingBox();
    expect(guideToggle!.y).toBeGreaterThanOrEqual(tiles!.y + tiles!.height);
    await page.getByRole("button", { name: "Первый учебный цикл", exact: true }).click();
    await expect(guide.getByRole("heading", { name: "Первый учебный цикл" })).toBeVisible();
    await expect(
      guide.getByRole("progressbar", { name: "Хирагана: освоено 0 из 46" }),
    ).toBeVisible();
    await expect(
      guide.getByRole("progressbar", { name: "Катакана: освоено 0 из 46" }),
    ).toBeVisible();
    await expect(guide.getByRole("link", { name: "Начать хирагану" })).toHaveAttribute(
      "href",
      "/kana",
    );

    firstLessonCompleted = true;
    await page.reload();
    await page.getByRole("button", { name: "Первый учебный цикл", exact: true }).click();
    await expect(guide.locator('li[data-status="waiting"]')).toContainText(
      "Ближайшее повторение: 20.07.2026, 22:00.",
    );
    await expect(guide.locator('li[data-status="parallel"]')).toContainText("Кана для старта");
    await expect(guide.getByRole("link", { name: "Начать хирагану" })).toBeVisible();

    dueReviews = 1;
    await page.reload();
    await page.getByRole("button", { name: "Первый учебный цикл", exact: true }).click();
    await expect(guide.getByRole("link", { name: "Начать первое повторение" })).toHaveAttribute(
      "href",
      "/reviews",
    );

    firstReviewCompleted = true;
    await page.reload();
    await expect(guide).toHaveCount(0);
  });

  test("switches the current course and explains an active lesson conflict", async ({ page }) => {
    await signIn(page);
    let currentCourseId = "starter-course";

    await page.route(`${API_BASE_URL}/courses`, async (route) => {
      await route.fulfill({ json: buildCourseList(currentCourseId) });
    });

    await page.route(`${API_BASE_URL}/courses/current`, async (route) => {
      const body = route.request().postDataJSON() as { readonly courseId?: string };

      if (body.courseId === "starter-course") {
        await route.fulfill({
          status: 409,
          json: { message: "Finish or abandon the active lesson before changing course." },
        });
        return;
      }

      currentCourseId = body.courseId ?? currentCourseId;
      await route.fulfill({ json: buildCourseList(currentCourseId) });
    });

    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      await route.fulfill({
        json: buildMinimalDashboard(currentCourseId, currentCourseTitle(currentCourseId)),
      });
    });

    await page.goto("/dashboard");

    const selector = page.getByLabel("Текущий курс");
    await page.getByText("Выбор курса", { exact: true }).click();
    await expect(selector).toHaveValue("starter-course");
    await selector.selectOption("main-course");
    await expect(selector).toHaveValue("main-course");
    await expect(page.getByText("Выбран курс «Основной курс».")).toBeVisible();
    const activeLevel = page.getByRole("link", { name: "Материалы уровня", exact: true });
    await expect(activeLevel).toHaveAttribute("href", /^\/courses\/main-course\?level=\d+$/);
    await expect(
      page.getByText("Основной курс", { exact: true }).and(page.locator("strong")),
    ).toBeVisible();

    await selector.selectOption("starter-course");
    await expect(page.locator(".course-selector-error[role='alert']")).toContainText(
      "Завершите или покиньте текущий урок перед сменой курса.",
    );
    await expect(page.getByRole("link", { name: "Открыть урок" })).toHaveAttribute(
      "href",
      "/lessons",
    );
    await expect(selector).toHaveValue("main-course");
  });

  test("customizes and persists dashboard widgets", async ({ page }) => {
    if (test.info().project.name === "desktop") {
      await page.setViewportSize({ width: 1280, height: 600 });
    }
    await signIn(page);
    let dashboardWidgets: readonly DashboardWidgetPreferenceDto[] =
      DEFAULT_DASHBOARD_WIDGET_PREFERENCES;
    let savedWidgets: readonly DashboardWidgetPreferenceDto[] = [];

    await page.route(`${API_BASE_URL}/courses`, async (route) => {
      await route.fulfill({ json: buildCourseList("course-1") });
    });

    await page.route(`${API_BASE_URL}/dashboard`, async (route) => {
      const dashboard = buildMinimalDashboard("course-1", "Базовый курс");
      await route.fulfill({
        json: {
          ...dashboard,
          user: { ...dashboard.user, dashboardWidgets },
        },
      });
    });

    await page.route(`${API_BASE_URL}/users/settings`, async (route) => {
      const body = route.request().postDataJSON() as {
        readonly dashboardWidgets?: readonly DashboardWidgetPreferenceDto[];
      };
      dashboardWidgets = body.dashboardWidgets ?? dashboardWidgets;
      savedWidgets = dashboardWidgets;

      await route.fulfill({
        json: {
          id: "user-1",
          email: "learner@example.test",
          displayName: "Тестовый ученик",
          role: "USER",
          settings: {
            locale: "ru-RU",
            translationDisplayMode: "ru-en",
            timezone: "Europe/Moscow",
            dailyLessonLimit: 20,
            reviewBudget: 100,
            strictMode: false,
            dashboardWidgets,
          },
        },
      });
    });

    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Настроить панель" }).click();
    await expect(page.getByTestId("dashboard-widget-setting")).toHaveCount(9);
    const editor = page.getByRole("region", { name: "Настройка панели", exact: true });
    await editor.scrollIntoViewIfNeeded();
    const screenshot = test.info().outputPath("dashboard-editor.png");
    await page.screenshot({ path: screenshot });
    await test
      .info()
      .attach("dashboard-editor-viewport", { path: screenshot, contentType: "image/png" });
    expect((await editor.boundingBox())!.height).toBeLessThanOrEqual(
      page.viewportSize()!.height - 32,
    );

    const forecastSetting = page
      .getByTestId("dashboard-widget-setting")
      .filter({ hasText: "Прогноз повторений" });
    await forecastSetting.getByRole("checkbox").uncheck();

    await page
      .getByRole("group", { name: "Размер виджета «Главные показатели»" })
      .getByRole("button", { name: "Компактно" })
      .click();
    await page.getByRole("button", { name: "Переместить «Последние ответы» выше" }).click();

    await expect(page.getByRole("heading", { name: "Прогноз" })).toBeHidden();
    await expect(page.locator('[data-dashboard-widget="summary"]')).toHaveClass(/compact/);

    const saveLayout = editor.getByRole("button", { name: "Сохранить макет" });
    await expect(saveLayout).toBeInViewport({ ratio: 1 });
    if (test.info().project.name === "mobile") {
      const button = (await saveLayout.boundingBox())!;
      const navigation = (await page.locator(".app-rail").boundingBox())!;
      expect(button.y + button.height).toBeLessThan(navigation.y);
    }
    await saveLayout.click();
    await expect(page.getByRole("heading", { name: "Настройка панели" })).toBeHidden();
    expect(savedWidgets.find(({ id }) => id === "review-forecast")?.visible).toBe(false);
    expect(savedWidgets.find(({ id }) => id === "summary")?.presentation).toBe("compact");
    expect(savedWidgets.at(-2)?.id).toBe("recent-review-stats");

    await page.reload();
    await expect(page.getByRole("heading", { name: "Прогноз" })).toBeHidden();
    await expect(page.locator('[data-dashboard-widget="summary"]')).toHaveClass(/compact/);
  });
});

async function expandDashboardDetails(page: Page) {
  await expect(page.locator('[data-dashboard-widget="summary"]')).toBeVisible();
  const closed = page.locator(".dashboard-widget-grid details:not([open]) > summary");
  for (let count = 0; count < 20 && (await closed.count()) > 0; count++) {
    await closed.first().click();
  }
}

function buildCourseList(currentCourseId: string) {
  if (currentCourseId === "course-1") {
    return {
      currentCourseId,
      courses: [
        {
          id: "course-1",
          slug: "basic",
          title: "Базовый курс",
          description: null,
          targetLevel: "N5",
          band: "n5",
          courseType: "structured",
          enrollmentStatus: "active",
          isCurrent: true,
        },
      ],
    };
  }

  return {
    currentCourseId,
    courses: [
      {
        id: "starter-course",
        slug: "starter-demo",
        title: "Стартовый курс",
        description: null,
        targetLevel: "N5",
        band: "foundation",
        courseType: "demo",
        enrollmentStatus: "active",
        isCurrent: currentCourseId === "starter-course",
      },
      {
        id: "main-course",
        slug: "japanese-ru-n2",
        title: "Основной курс",
        description: null,
        targetLevel: "N2",
        band: "n2",
        courseType: "structured",
        enrollmentStatus: "active",
        isCurrent: currentCourseId === "main-course",
      },
    ],
  };
}

function currentCourseTitle(courseId: string): string {
  return courseId === "main-course" ? "Основной курс" : "Стартовый курс";
}

function buildRecentDashboardItem(
  id: string,
  itemType: ItemKind,
  japanese: string,
  translation: string,
): ItemSummary {
  return {
    id,
    itemType,
    slug: `${itemType}:${japanese}`,
    japanese,
    reading: null,
    translations: {
      displayMode: "ru-en",
      primaryRu: translation,
      primaryEn: translation,
      ru: [{ locale: "ru-RU", text: translation, isPrimary: true }],
      en: [{ locale: "en-US", text: translation, isPrimary: true }],
    },
    level: 1,
    jlptLevel: null,
    srs: null,
  };
}

function buildMinimalDashboard(courseId: string, courseTitle: string) {
  return {
    user: {
      id: "user-1",
      displayName: "Тестовый ученик",
      locale: "ru-RU",
      translationDisplayMode: "ru-en",
      timezone: "Europe/Moscow",
      dashboardWidgets: DEFAULT_DASHBOARD_WIDGET_PREFERENCES,
    },
    counts: { dueReviews: 0, availableLessons: 1, burnedCards: 0, leechCandidates: 0 },
    newLearnerGuide: {
      kana: {
        hiragana: { masteredCount: 0, totalCount: 46 },
        katakana: { masteredCount: 0, totalCount: 46 },
      },
      firstLessonCompleted: false,
      firstReviewCompleted: false,
    },
    currentCourse: {
      id: courseId,
      title: courseTitle,
      currentLevel: 1,
      levelProgress: {
        level: 1,
        completedItems: 0,
        totalItems: 1,
        completedCards: 0,
        totalCards: 2,
        percent: 0,
        cardPercent: 0,
        pass: {
          policyVersion: 1,
          itemType: "kanji",
          stageIndex: 5,
          stageName: "Guru 1",
          requiredPercentage: 90,
          passedItems: 0,
          requiredItems: 1,
          totalItems: 1,
          percent: 0,
          currentlyPassed: false,
          completedAt: null,
        },
        itemsByType: [
          {
            itemType: "kanji",
            totalItems: 1,
            locked: 0,
            available: 1,
            inProgress: 0,
            passed: 0,
            burned: 0,
          },
        ],
      },
      journey: {
        newlyUnlocked: null,
        nextLocked: null,
        nextAction: { kind: "lesson", availableAt: null },
      },
    },
    workload: {
      reviews: {
        dueNow: 0,
        next24Hours: 0,
        laterThisWeek: 0,
        budget: 100,
        pressurePercent: 0,
      },
      lessons: { completedToday: 0, remainingToday: 20, dailyLimit: 20, percent: 0 },
    },
    reviewForecast: [],
    leechCandidates: [],
    recentReviewStats: {
      since: "2026-07-09T00:00:00.000Z",
      total: 0,
      correct: 0,
      wrong: 0,
      typo: 0,
      reveal: 0,
      manualIgnore: 0,
      resurrect: 0,
      accuracy: null,
    },
    srsStageSpread: [],
    recentActivity: {
      mistakes: [],
      availableLessons: [],
      burned: [],
    },
    studyActivity: {
      rangeStart: "2025-07-10",
      rangeEnd: "2026-07-09",
      currentStreak: 0,
      longestStreak: 0,
      activeDays: 0,
      totalReviews: 0,
      totalLessons: 0,
      days: [],
    },
  };
}

async function signIn(page: Page): Promise<void> {
  await page.addInitScript(
    ({ accessToken }) => {
      window.localStorage.setItem("kanji-srs.accessToken", accessToken);
      window.localStorage.setItem("kanji-srs.translationDisplayMode", "ru-en");
      window.localStorage.setItem(
        "kanji-srs.user",
        JSON.stringify({
          id: "user-1",
          email: "learner@example.test",
          displayName: "Тестовый ученик",
          role: "USER",
          settings: {
            locale: "ru-RU",
            translationDisplayMode: "ru-en",
            timezone: "Europe/Moscow",
            dailyLessonLimit: 20,
            reviewBudget: 100,
            strictMode: false,
          },
        }),
      );
    },
    { accessToken: ACCESS_TOKEN },
  );
}
