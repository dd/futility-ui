import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import CommitNotesPlugin from './auto-commit-notes.cjs';
import { getReleaseTitle } from './release-notes.cjs';

const script = fileURLToPath(new URL('./release-notes.cjs', import.meta.url));

/** Preview only the selected range, including individual commits from a merged branch. */
test('release notes group and link individual commits across an intermediate prerelease', t => {
	const cwd = mkdtempSync(join(tmpdir(), 'futility-release-'));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
	git('init', '-b', 'master');
	git('config', 'user.name', 'Release Test');
	git('config', 'user.email', 'release@example.test');
	git('commit', '--allow-empty', '-m', '✨ (forms): Initial feature');
	git('tag', 'v1.0.0');
	git('checkout', '-b', 'feature');
	git('commit', '--allow-empty', '-m', '✨ (forms): Add a field');
	const feature = git('rev-parse', 'HEAD');
	git('tag', 'v1.1.0-next.0');
	git('commit', '--allow-empty', '-m', '🐛 (forms): Fix field value');
	const fix = git('rev-parse', 'HEAD');
	git('checkout', 'master');
	git('merge', '--no-ff', 'feature', '-m', 'Merge pull request #123');
	git('commit', '--allow-empty', '-m', 'Update CHANGELOG.md [skip ci]');
	git('tag', 'v1.1.0');
	git('commit', '--allow-empty', '-m', '📝 (docs): Later change');

	const notes = execFileSync(process.execPath, [script, 'v1.0.0', 'v1.1.0'], { cwd, encoding: 'utf8' });
	assert.match(notes, /### ✨ Features/);
	assert.match(notes, /### 🐛 Bug Fixes/);
	assert.ok(notes.includes(`**forms:** Add a field ([${feature.slice(0, 7)}](https://github.com/dd/futility-ui/commit/${feature}))`));
	assert.ok(notes.includes(`**forms:** Fix field value ([${fix.slice(0, 7)}](https://github.com/dd/futility-ui/commit/${fix}))`));
	assert.doesNotMatch(notes, /Initial feature|Merge pull request|Update CHANGELOG|Later change/);

	const prerelease = execFileSync(process.execPath, [script, 'v1.1.0-next.0', 'v1.1.0'], { cwd, encoding: 'utf8' });
	assert.match(prerelease, /Fix field value/);
	assert.doesNotMatch(prerelease, /Add a field/);
});

/** Titles identify the main categories even when the same version is used as the tag. */
test('release title describes the changes', () => {
	assert.equal(getReleaseTitle('### ✨ Features\n\n### 🐛 Bug Fixes\n\n### 📚 Documentation'), 'Features and Bug Fixes');
	assert.equal(getReleaseTitle('No source changes.'), 'Maintenance');
});

/** The plugin publishes the selected notes and preserves stable and prerelease metadata. */
test('GitHub release publishing uses the generated notes and release category', async () => {
	const calls = [];
	let publish;
	let configureRelease;
	const auto = {
		hooks: {
			onCreateRelease: { tap: (_, callback) => { configureRelease = callback; } },
			makeRelease: { tapPromise: (_, callback) => { publish = callback; } },
		},
		git: {
			options: { owner: 'dd', repo: 'futility-ui' },
			github: { repos: { createRelease: async options => { calls.push(options); return { data: options }; } } },
		},
		inOldVersionBranch: () => false,
	};
	new CommitNotesPlugin().apply(auto);
	const release = {};
	configureRelease(release);
	assert.equal(typeof release.generateReleaseNotes, 'function');
	const notes = '### 📚 Documentation';
	await publish({ dryRun: true, newVersion: 'v1.1.0', fullReleaseNotes: notes });
	assert.equal(calls.length, 0);
	await publish({ newVersion: 'v1.1.0', fullReleaseNotes: notes, to: 'release-sha' });
	assert.deepEqual(calls[0], {
		owner: 'dd', repo: 'futility-ui', tag_name: 'v1.1.0', target_commitish: 'release-sha',
		name: 'Documentation', body: notes, prerelease: false, make_latest: 'true',
	});
	await publish({ newVersion: 'v1.2.0-next.0', fullReleaseNotes: notes, to: 'next-sha', isPrerelease: true });
	assert.equal(calls[1].prerelease, true);
	assert.equal(calls[1].make_latest, 'false');
	assert.equal(calls[1].tag_name, 'v1.2.0-next.0');
});
