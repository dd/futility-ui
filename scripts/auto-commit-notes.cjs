const { generateReleaseNotes, getReleaseTitle } = require('./release-notes.cjs');

module.exports = class CommitNotesPlugin {
	name = 'commit-notes';

	apply(auto) {
		// auto collapses commits into PRs before calling its changelog hooks.
		// Replace only rendering, keeping its release ranges and version calculation.
		auto.hooks.onCreateRelease.tap(this.name, release => {
			release.generateReleaseNotes = generateReleaseNotes;
		});

		auto.hooks.makeRelease.tapPromise(this.name, async options => {
			if (options.dryRun) return;
			const { github, options: repository } = auto.git;
			const response = await github.repos.createRelease({
				owner: repository.owner,
				repo: repository.repo,
				tag_name: options.newVersion,
				target_commitish: options.to,
				name: getReleaseTitle(options.fullReleaseNotes),
				body: options.fullReleaseNotes,
				prerelease: Boolean(options.isPrerelease),
				make_latest: String(!options.isPrerelease && !auto.inOldVersionBranch()),
			});
			return response;
		});
	}
};
