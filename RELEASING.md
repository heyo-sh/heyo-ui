# Releasing heyo-ui

`@heyo-sh/heyo-ui` is versioned with
[Changesets](https://github.com/changesets/changesets) and published only by
GitHub Actions.

## One-time repository setup

1. In npm, verify that the account creating the token is a member of the
   `@heyo-sh` organization and can publish organization packages. Do not create
   the package in npm's UI: the first release creates
   `@heyo-sh/heyo-ui` automatically.
2. For the first publish only, create a **classic automation** npm token. npm
   cannot accept a trusted publisher for a package it has never seen, so that
   one release has to authenticate with a credential. It has to be an automation
   token: with two-factor authentication required for writes, both granular and
   classic _publish_ tokens are answered with `EOTP: This operation requires a
one-time password`, which no unattended job can supply. Give it a short
   expiry — it is scaffolding for a single release.
3. In GitHub, create an environment named `npm` and restrict it to `main`. Do
   not add required reviewers: merging a changeset into `main` is the release
   decision.
4. Add the token as the `NPM_TOKEN` secret in that `npm` environment. Do not add
   it as a repository-wide secret.
5. In npm, enable 2FA for the owning account or organization and grant only the
   required maintainers publish access.
6. Install the organization's `heyo-release` GitHub App on the repository and
   add it to the bypass list of the `main` ruleset. Set the
   `HEYO_RELEASE_CLIENT_ID` variable and the `HEYO_RELEASE_PRIVATE_KEY` secret,
   and both again as Dependabot secrets for `dependabot-automerge.yml`. The app
   commits the versions to `main`; `GITHUB_TOKEN` cannot bypass the ruleset,
   and the pushes and merges it makes do not start workflows.
7. After the package exists on npm, configure its **Trusted Publisher** for the
   `heyo-sh/heyo-ui` repository, the `release.yml` workflow, and the `npm`
   environment. Then delete the `NPM_TOKEN` secret, revoke the token in npm, and
   remove any `NPM_TOKEN` / `NODE_AUTH_TOKEN` lines from the publish step in
   `release.yml`. The job already has the `id-token: write` permission, so npm
   mints short-lived credentials by itself from then on — and starts attaching
   SLSA provenance, which a token-authenticated publish does not get.

This repository has completed every step above: `@heyo-sh/heyo-ui` publishes
through trusted publishing, and there is no npm token anywhere in it. The list
stays because it explains why the workflow asks for `id-token: write`, and
because the next package will need it again.

## Normal release flow

Merge = release: there is no version pull request and no approval step.

1. For every user-facing change, run `bun run changeset`, choose the smallest
   correct semver bump and commit the generated file with the change.
2. Merge the pull request into `main` (or turn on auto-merge when opening it).
3. The **Release** workflow verifies `main` with the full CI. The `heyo-release`
   app then runs `bun run version-packages`, commits the versions and
   changelogs straight to `main`, publishes them to npm and creates the tags
   and GitHub Releases.

A merge without changesets only runs the verification. When several pull
requests land in quick succession, the newest Release run versions all of their
changesets together and the older runs end with a notice. If publishing fails
after the version commit landed, fix the cause and start **Release** by hand on
`main` (Actions → Release → Run workflow): a manual run publishes every version
that is not on npm yet. Re-running the failed run does nothing, because `main`
has moved on.

## What a release must contain

`bun run quality` runs in CI before anything is published, and `verify` is the
check that matters most here: it packs the real tarball, installs it into a
throwaway project, and proves that a consumer's one-line setup still works.
A broken `exports` map, a missing `@source` directive, or an entry point that
was exported from `src/index.ts` but never added to `build:js` all pass a
typecheck and fail here.

Never publish from a local machine. Use `bun pm pack --dry-run` locally to
inspect the files a future release would contain.
