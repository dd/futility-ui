import { createBrowserFixture } from '../../../scripts/browserFixture.js';

export function createSelectFixture(multiple = false) {
	const browserFixture = createBrowserFixture('/src/forms/select/select.browser.fixture.js', 'mountSelect');

	return async (t, props = {}, touch = false, modal = false) => {
		const page = await browserFixture(t, { hasTouch: touch, isMobile: touch });
		await page.evaluate(({ props, modal, multiple }) => window.mountSelect(props, modal, multiple), { props, modal, multiple });
		return page;
	};
}
