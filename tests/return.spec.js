const { test, expect } = require('@playwright/test');

test.describe('ReturnToLastPage', () => {
	// Use localhost URLs served by the webServer in playwright.config.js
	const page1Url = 'http://localhost:3000/tests/pages/index.html';
	const page2Url = 'http://localhost:3000/tests/pages/page2.html';

	test('should show dialog when returning to a different page', async ({
		page,
	}) => {
		// 1. Go to Page 1
		await page.goto(page1Url);

		// 2. Go to Page 2
		await page.click('text=Go to Page 2');
		await expect(page).toHaveURL(page2Url);

		// 3. Simulate leaving logic (trigger blur/beforeunload manually if needed, or rely on navigation)
		// Navigating away triggers 'beforeunload' and 'pagehide'.
		// Explicitly trigger visibility change to ensure logic runs if unload is flaky in headless
		await page.evaluate(() => {
			window.dispatchEvent(new Event('blur'));
		});

		// 4. Navigate back to Page 1 (simulating entering site at homepage)
		await page.goto(page1Url);

		// 5. Check for dialog
		const dialog = page.locator('dialog', {
			hasText: 'Do you want to pick up where you left off?',
		});
		await expect(dialog).toBeVisible();

		// 6. Click Yes
		await page.click('text=Yes');

		// 7. Should be on Page 2
		await expect(page).toHaveURL(`${page2Url}\?`);
	});

	test('should NOT show dialog when returning to the SAME page', async ({
		page,
	}) => {
		// 1. Go to Page 2
		await page.goto(page2Url);

		// 2. Trigger save
		await page.evaluate(() => {
			window.dispatchEvent(new Event('blur'));
		});

		// 3. Reload page (returning to same page)
		await page.reload();

		// 4. Dialog should NOT be visible
		const dialog = page.locator('dialog', {
			hasText: 'Do you want to pick up where you left off?',
		});
		await expect(dialog).not.toBeVisible();
	});

	test('should run the beforeShow callback', async ({ page }) => {
		// 1. Go to Page 2
		await page.goto(page2Url);

		// 2. Go to Page 1
		await page.click('text=Go to Page 1');
		await expect(page).toHaveURL(page1Url);

		// 3. Explicitly trigger visibility change
		await page.evaluate(() => {
			window.dispatchEvent(new Event('blur'));
		});

		// 4. Navigate back to Page 2 (simulating entering site)
		await page.goto(page2Url);

		// 5. Check for dialog
		const dialog = page.locator('dialog', {
			hasText: 'Updated!',
		});
		await expect(dialog).toBeVisible();
	});
});
