import { expect, test, type Page } from '@playwright/test';

/**
 * Smoke tests on an emulated iPhone 15, run against sample data. Each test
 * also saves a screenshot to screenshots/ to look at.
 */
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });

const seedHistory = (page: Page) =>
  page.addInitScript(() => {
    if (localStorage.getItem('yoga:user:v1')) return;
    const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
    localStorage.setItem(
      'yoga:user:v1',
      JSON.stringify({
        favourites: ['sample-01', 'sample-13'],
        history: [
          { videoId: 'sample-04', playedAt: day(3) },
          { videoId: 'sample-11', playedAt: day(2) },
          { videoId: 'sample-01', playedAt: day(1) },
          { videoId: 'sample-07', playedAt: day(0) },
        ],
        hidden: [],
      }),
    );
  });

test('library lists all sample videos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible();
  await expect(page.getByText('14 of 14 videos')).toBeVisible();
  await shot(page, '01-library');
});

test('theme and duration filters combine', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Flow', exact: true }).click();
  await expect(page.getByText('5 of 14 videos')).toBeVisible();
  await page.getByRole('button', { name: '20–35' }).click();
  await expect(page.getByText('2 of 14 videos')).toBeVisible();
  await expect(page.getByText('Morning Sun Flow')).toBeVisible();
  await expect(page.getByText('Strong Standing Sequence')).toBeVisible();
  await shot(page, '02-filtered');
});

test('filters persist and can be cleared from the empty state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Meditation', exact: true }).click();
  await page.getByRole('button', { name: '50+' }).click();
  await expect(page.getByText('No videos match these filters.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('No videos match these filters.')).toBeVisible();
  await shot(page, '03-empty');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByText('14 of 14 videos')).toBeVisible();
});

test('quick pick suggests a video that fits', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '20′' }).click();
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
  await shot(page, '04-quick-pick');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page).toHaveURL(/#\/play\//);
});

test('player logs a session and shows it in the log', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Play Gentle Evening Unwind/ }).click();
  await expect(page.getByRole('heading', { name: 'Gentle Evening Unwind' })).toBeVisible();
  await page.getByRole('button', { name: 'Add to favourites' }).click();
  await page.getByRole('button', { name: 'Mark as done' }).click();
  await expect(page.getByRole('button', { name: 'Logged ✓' })).toBeVisible();
  await shot(page, '05-player');
  await page.getByRole('button', { name: 'Practice' }).click();
  await page.getByRole('button', { name: 'Log' }).click();
  await expect(page.getByText('Gentle Evening Unwind').first()).toBeVisible();
  await expect(page.getByText('day streak')).toBeVisible();
});

test('log screen with some history', async ({ page }) => {
  await seedHistory(page);
  await page.goto('/#/log');
  await expect(page.getByText('Recent sessions')).toBeVisible();
  await shot(page, '06-log');
});

test('dark mode', async ({ page }) => {
  await seedHistory(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.getByRole('button', { name: '30′' }).click();
  await shot(page, '07-library-dark');
});
