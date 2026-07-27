import { test, expect } from '@playwright/test';

test.describe('SSR', () => {
	test.use({ javaScriptEnabled: false });

	test('page loads and shows the applications table without JS', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('columnheader', { name: 'Company' })).toBeVisible();
		await expect(page.getByRole('columnheader', { name: 'Role' })).toBeVisible();
	});
});

test.describe.serial('CRUD flow', () => {
	const testCompany = 'Wonka Industries';
	const testRole = 'Chocolatier';

	test('add a new application via the form', async ({ page }) => {
		await page.goto('/');

		const createForm = page.getByTestId('create-form');
		await createForm.getByLabel('Company').fill(testCompany);
		await createForm.getByLabel('Role').fill(testRole);
		await createForm.getByRole('button', { name: 'Add' }).click();

		const row = page.locator('tr', { has: page.locator(`input[value="${testCompany}"]`) });
		await expect(row).toBeVisible();
	});

	test("edit an application's status", async ({ page }) => {
		await page.goto('/');

		const row = page.locator('tr', { has: page.locator(`input[value="${testCompany}"]`) });
		await row.getByLabel('status').selectOption('interviewing');
		await row.getByRole('button', { name: 'Update' }).click();

		await expect(row.getByLabel('status')).toHaveValue('interviewing');
	});

	test('delete an application', async ({ page }) => {
		await page.goto('/');

		const row = page.locator('tr', { has: page.locator(`input[value="${testCompany}"]`) });
		await row.getByRole('button', { name: 'Delete' }).click();

		await page.getByRole('button', { name: 'Delete', exact: true }).last().click();

		await expect(page.locator('tr', { has: page.locator(`input[value="${testCompany}"]`) })).toHaveCount(0);
	});
});