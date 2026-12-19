/** @type {import('auto').AutoRc} */
module.exports = {
	baseBranch: 'master',
	plugins: [
		// Publishing through npm trusted publishing (OIDC): do not write `${NPM_TOKEN}` to ~/.npmrc,
		// npm exchanges the GitHub Actions OIDC token for a short-lived publish token on its own.
		['npm', { setRcToken: false }],
		'./scripts/auto-commit-notes.cjs',
	],
	labels: [
		{
			name: 'documentation',
			releaseType: 'none',
		},
		{
			name: 'bug',
			releaseType: 'patch',
		},
		{
			name: 'feature',
			releaseType: 'minor',
		},
		{
			name: 'breaking',
			releaseType: 'major',
		},
	],
	prereleaseBranches: ['next'],
};
