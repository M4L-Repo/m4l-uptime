async function dispatchUptime(env) {
  const response = await fetch("https://api.github.com/repos/M4L-Repo/m4l-uptime/dispatches", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "m4l-uptime-scheduler",
    },
    body: JSON.stringify({ event_type: "uptime" }),
  });
  if (response.status !== 204) {
    console.error(`GitHub dispatch failed: ${response.status} ${await response.text()}`);
  }
}

export default {
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(dispatchUptime(env));
  },
  async fetch() {
    return new Response("Not found", { status: 404 });
  },
};
