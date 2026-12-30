# Uptime scheduler

This Cloudflare Worker starts Upptime's Uptime CI about every 5 minutes.

GitHub's own `schedule` trigger on `.github/workflows/uptime.yml` is best-effort and has been firing only a few times a day on this repository. The Worker uses a Cron Trigger (`*/5 * * * *`) and sends a `repository_dispatch` event of type `uptime`. Uptime CI already listens for that event. The Worker's `fetch` handler returns 404, so there is no public HTTP trigger.

Upptime's `*/5` schedule on Uptime CI stays in place as a backup. Upptime's template updater and Setup CI only rewrite their own generated workflow files, so they do not touch this `scheduler/` directory.

This Worker is meant for the Moms for Liberty Cloudflare account. Do not put the GitHub token in source control.

## GitHub token

Create a fine-grained personal access token:

1. The token owner must have access to the `M4L-Repo` organization.
2. Resource owner: **M4L-Repo**.
3. Repository access: only **m4l-uptime**.
4. Repository permission: **Contents: Read and write**.

GitHub's REST docs for [Create a repository dispatch event](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event) require **Contents: write** on a fine-grained token. In the GitHub UI that permission is labeled **Contents: Read and write**. Write includes read. No other repository permissions are required for this dispatch. Metadata read is included automatically.

Do not grant Actions, Administration, or access to other repositories.

## Set the secret and deploy

From this directory, with Wrangler logged into the Moms for Liberty account:

```sh
npx wrangler secret put GITHUB_TOKEN
npx wrangler deploy
```

`wrangler secret put` prompts for the token. Do not pass the token on the command line.

## View logs

In the Cloudflare dashboard, open **Workers & Pages → m4l-uptime-scheduler → Logs**. Failed GitHub calls are logged with `console.error`, including the HTTP status and response body.

You can also stream logs with:

```sh
npx wrangler tail
```

## Turn it off

To stop the 5-minute dispatches, either:

- Set `crons = []` under `[triggers]` in `wrangler.toml` and run `npx wrangler deploy` again. Commenting out the cron is not enough; Cloudflare keeps the previous trigger unless `crons` is set to an empty list.
- Or delete the `m4l-uptime-scheduler` Worker in the Cloudflare dashboard.

Uptime CI will then depend only on its original GitHub `schedule` trigger.
