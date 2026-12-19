import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const suite = process.argv[2];
if (suite !== 'unit' && suite !== 'browser') {
	throw new Error('Expected test suite: unit or browser');
}

function findTests(directory) {
	return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) return findTests(path);
		const isBrowserTest = entry.name.endsWith('.browser.test.js');
		return entry.isFile() && entry.name.endsWith('.test.js') && isBrowserTest === (suite === 'browser') ? [path] : [];
	});
}

const cwd = fileURLToPath(new URL('../', import.meta.url));
const tests = ['.storybook', 'src', 'scripts'].flatMap(directory => findTests(join(cwd, directory))).sort();
if (!tests.length) throw new Error(`No ${suite} tests found`);

// Browser suites start Vite servers and share its dependency cache.
const options = suite === 'browser' ? ['--test-concurrency=1'] : [];
const { status, error } = spawnSync(process.execPath, ['--test', ...options, ...tests], { cwd, stdio: 'inherit' });
if (error) throw error;
process.exitCode = status ?? 1;
