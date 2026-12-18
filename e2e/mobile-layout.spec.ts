import { test, expect } from '@playwright/test';

test('separate tabs preserve reading selection and show only the relevant controls', async ({ page }) => {
  await page.goto('/#/dictionary');
  await page.getByRole('tab', { name: 'Chapters', exact: true }).click();
  await expect(page.locator('.category-heading')).toHaveCount(9);
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await expect(page.locator('select')).toHaveCount(0);
  await expect(page.locator('.explore-entry')).toHaveCount(0);
  await page.locator('.category-heading').first().click();
  await expect(page.locator('.explore-entry')).toHaveCount(20);
  await page.getByRole('tab', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('searchbox')).toHaveCount(1);
  await expect(page.locator('.category-heading,select,.expanded-content')).toHaveCount(0);
  await page.getByRole('searchbox').fill('ابدعتي');
  const result = page.locator('.entry-expander');
  if (await result.getAttribute('aria-expanded') !== 'true') await result.click();
  await page.getByRole('button', { name: 'Read in Book Mode' }).click();
  await expect(page.getByRole('heading', { name: 'Slay', exact: true })).toBeVisible();
  await expect(page.locator('.editor')).toHaveCount(0);
  expect(await page.locator('.context > p').evaluate(element => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(16);
  await page.getByRole('button', { name: 'Next', exact: false }).click();
  await page.getByRole('tab', { name: 'Search', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Search', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Book Mode', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Ate', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Chapters', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Search', exact: true })).toBeFocused();
  await expect(page.getByRole('searchbox')).toBeVisible();
});

test('mobile footers, Keepers and Phrasebook fit without clipped or overlapping content', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 375, 390, 430, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/favorites', '/translator']) {
      await page.goto(`/#${route}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} at ${width}px`).toBe(true);
      const footer = page.locator('.site-footer');
      if (route === '/') {
        const footerBox = await footer.boundingBox();
        expect(footerBox).not.toBeNull();
        for (const child of await footer.locator(':scope > *').all()) {
          const box = await child.boundingBox();
          expect(box!.x).toBeGreaterThanOrEqual(24);
          expect(box!.x + box!.width).toBeLessThanOrEqual(width - 23);
          expect(box!.y).toBeGreaterThanOrEqual(footerBox!.y);
          expect(box!.y + box!.height).toBeLessThanOrEqual(footerBox!.y + footerBox!.height);
        }
      } else {
        await expect(footer).toHaveCount(0);
      }
      await expect(page.locator('.page-intro,.translator-note,.translation-register,.site-footer small,.daily-aside')).toHaveCount(0);
      if (route === '/favorites') {
        const title = await page.getByRole('heading', { name: 'The keepers.' }).boundingBox();
        const empty = await page.locator('.keepers-empty').boundingBox();
        expect(empty!.y).toBeGreaterThan(title!.y + title!.height);
        const mark = await page.locator('.keepers-empty > svg').boundingBox();
        expect(Math.abs(mark!.x + mark!.width / 2 - width / 2)).toBeLessThan(2);
      }
      if (route === '/translator') {
        await expect(page.getByRole('heading', { level: 1, name: 'Corporate Gen-Z' })).toBeVisible();
        await expect(page.locator('.phrase-row')).toHaveCount(17);
        expect(await page.locator('.phrase-index').evaluate(element => Boolean(element.compareDocumentPosition(document.querySelector('.translator-detail')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
        for (const section of await page.locator('.translation-spread > section').all()) {
          expect(await section.evaluate(element => element.scrollHeight <= element.clientHeight + 1)).toBe(true);
        }
        await page.locator('#phrase').selectOption('8');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      if (width === 390) await page.screenshot({ path: `test-results/${testInfo.project.name}-${route === '/' ? 'home' : route.slice(1)}-layout.png`, fullPage: true, animations: 'disabled' });
    }
  }
  for (const route of ['/dedication', '/dictionary', '/exam']) {
    await page.goto(`/#${route}`);
    await expect(page.locator('.site-footer')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
