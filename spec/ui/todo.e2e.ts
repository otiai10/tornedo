import { test, expect, _electron as electron } from '@playwright/test';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const launchApp = async (dataDir: string) => {
  const app = await electron.launch({
    args: ['.', '--headless'],
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      VITE_DEV_SERVER_URL: '',
      ELECTRON_ENABLE_LOGGING: 'true',
      TORNEDO_DATA_DIR: dataDir,
    },
  });

  app.process().stdout?.on('data', (data) => {
    console.log(`[electron] ${data.toString().trim()}`);
  });

  app.process().stderr?.on('data', (data) => {
    console.error(`[electron] ${data.toString().trim()}`);
  });

  const page = await app.waitForEvent('window', { timeout: 60_000 });
  await page.waitForLoadState('domcontentloaded');
  return { app, page } as const;
};

test.describe('Tornedo TODO app', () => {
  let dataDir: string;

  test.beforeEach(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), 'tornedo-e2e-'));
  });

  test('persists tasks and supports completion flow', async () => {
    const first = await launchApp(dataDir);
    const { page } = first;

    const input = page.getByPlaceholder('Add a task...');
    await input.fill('Write a Playwright test');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('heading', { name: 'Write a Playwright test' })).toBeVisible();
    await expect(page.getByText('1 of 1 remaining')).toBeVisible();

    await first.app.close();

    const second = await launchApp(dataDir);
    const { page: secondPage } = second;

    await expect(secondPage.getByRole('heading', { name: 'Write a Playwright test' })).toBeVisible();

    await secondPage.getByRole('checkbox', { name: /Mark complete/i }).check();
    await expect(secondPage.getByText('0 of 1 remaining')).toBeVisible();

    await secondPage.getByRole('button', { name: /Delete Write a Playwright test/ }).click();
    await expect(secondPage.getByText('You have no tasks.')).toBeVisible();

    await second.app.close();
  });

  test('keyboard shortcuts focus and delete the selected task', async () => {
    const { app, page } = await launchApp(dataDir);

    await page.getByPlaceholder('Add a task...').fill('Shortcut task');
    await page.keyboard.press('Enter');

    await page.keyboard.press('Control+N');
    await expect(page.getByPlaceholder('Add a task...')).toBeFocused();

    await page.keyboard.press('Control+Backspace');
    await expect(page.getByText('You have no tasks.')).toBeVisible();

    await app.close();
  });
});
