/** @type {import('auto').AutoRc} */
module.exports = {
	baseBranch: 'master',
	plugins: [
		// Публикация через npm trusted publishing (OIDC): не пишем `${NPM_TOKEN}` в ~/.npmrc,
		// npm сам обменяет OIDC-токен GitHub Actions на короткоживущий токен публикации.
		['npm', { setRcToken: false }],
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
