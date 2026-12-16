import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';


const fixture = createBrowserFixture('/src/stories/toast/ToastTheme.browser.fixture.js', 'mountToastTheme', {
	plugins: [tailwindcss()],
});

for (const [scheme, shade, neutralShade] of [['light', 100, 100], ['dark', 900, 800]]) {
	// All variants share the surface and radius, while the icon background reflects the status and scheme.
	test(`Toast variants use Futility UI tokens in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => window.mountToastTheme(scheme), scheme);
		await page.locator('.Vue-Toastification__container.bottom-left').waitFor({ state: 'attached' });
		await page.evaluate(({ shade, neutralShade }) => {
			const variants = {
				default: `gray-${neutralShade}`,
				info: `primary-${shade}`,
				success: `green-${shade}`,
				warning: `amber-${shade}`,
				error: `red-${shade}`,
			};
			for (const [type, color] of Object.entries(variants)) {
				window.makeToast(type, { type, timeout: false });
				const reference = document.createElement('div');
				reference.id = `reference-${type}`;
				reference.style.backgroundColor = `var(--fui-color-${color})`;
				reference.style.color = 'var(--fui-color-dd-bg)';
				reference.style.borderRadius = 'var(--fui-radius-lg)';
				document.body.append(reference);
			}
		}, { shade, neutralShade });

		for (const type of ['default', 'info', 'success', 'warning', 'error']) {
			const toast = page.locator(`.Vue-Toastification__toast--${type}`);
			const actual = await toast.evaluate(element => {
				const { backgroundColor, borderRadius } = getComputedStyle(element);
				const icon = element.querySelector('.Vue-Toastification__icon');
				return [backgroundColor, borderRadius, getComputedStyle(icon).backgroundColor];
			});
			const expected = await page.locator(`#reference-${type}`).evaluate(element => {
				const { color, borderRadius, backgroundColor } = getComputedStyle(element);
				return [color, borderRadius, backgroundColor];
			});
			assert.deepEqual(actual, expected, type);
		}
	});
}

// A themed toast fits a narrow viewport without clipping its rounded edges.
test('Toast fits a narrow viewport with room on both sides', async t => {
	const page = await fixture(t, { viewport: { width: 280, height: 600 } });
	await page.evaluate(() => window.mountToastTheme('light'));
	await page.locator('.Vue-Toastification__container.bottom-left').waitFor({ state: 'attached' });
	await page.evaluate(() => window.makeToast('Changes saved.', { timeout: false }));

	const toast = page.locator('.fui-toast');
	await toast.getByRole('alert').waitFor();
	const { marginLeft, marginRight, width } = await toast.evaluate(element => {
		const { marginLeft, marginRight, width } = getComputedStyle(element);
		return { marginLeft, marginRight, width };
	});
	assert.ok(parseFloat(marginLeft) > 0);
	assert.ok(parseFloat(marginRight) > 0);
	assert.ok(parseFloat(width) < 280);
});
