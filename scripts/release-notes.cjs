const { execFileSync } = require('node:child_process');
const { resolve } = require('node:path');
const { runGitCliff } = require('git-cliff');

/** Render one release using the exact commit range selected by auto. */
async function generateReleaseNotes(from, to = 'HEAD') {
	const { stdout } = await runGitCliff([
		'--config', resolve(__dirname, '../cliff.toml'),
		'--tag-pattern', '^$',
		'--', `${from}..${to}`,
	], { stdio: ['ignore', 'pipe', 'inherit'] });
	return stdout.trim() || 'No source changes.';
}

/** Use the main change categories as the GitHub release title. */
function getReleaseTitle(notes) {
	const categories = Array.from(notes.matchAll(/^### [^A-Za-z\n]*([A-Za-z].*)$/gm), match => match[1]);
	return categories.slice(0, 2).join(' and ') || 'Maintenance';
}

module.exports = { generateReleaseNotes, getReleaseTitle };

if (require.main === module) {
	const from = process.argv[2] || execFileSync('git', [
		'describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', '--exclude', '*-*',
	], { encoding: 'utf8' }).trim();
	generateReleaseNotes(from, process.argv[3]).then(notes => console.log(notes)).catch(error => {
		console.error(error.message);
		process.exitCode = 1;
	});
}
