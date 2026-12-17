import assert from 'node:assert/strict';
import test from 'node:test';

import { DEFAULT_WIDGETS } from './constants.js';
import { getDiff, getFormDefaults } from './utils.js';

const meta = [
	{ type: 'file', fields: [{ fieldName: 'document' }] },
	{ type: 'file_area', fields: [{ fieldName: 'images' }] },
];

// Both file controls start with an empty array, regardless of how many files they accept.
test('computes empty defaults for file fields', () => {
	assert.deepEqual(getFormDefaults(meta, DEFAULT_WIDGETS), { document: [], images: [] });
	assert.deepEqual(getDiff(meta, { document: [], images: [] }, {}, DEFAULT_WIDGETS), {});
});

// A fresh array around the same files is unchanged; replacing or clearing files is a change.
test('compares selected files by identity and order', () => {
	const document = new File(['old'], 'document.txt', { lastModified: 0 });
	const replacement = new File(['new'], document.name, { lastModified: document.lastModified });
	const image = new File(['image'], 'image.png');
	const secondImage = new File(['another image'], 'another.png');
	const original = { document: [document], images: [image, secondImage] };

	assert.deepEqual(getDiff(meta, { document: [document], images: [image, secondImage] }, original, DEFAULT_WIDGETS), {});
	assert.deepEqual(getDiff(meta, { document: [document], images: [secondImage, image] }, original, DEFAULT_WIDGETS), {
		images: [secondImage, image],
	});
	assert.deepEqual(getDiff(meta, { document: [replacement], images: [] }, original, DEFAULT_WIDGETS), {
		document: [replacement], images: [],
	});
});
