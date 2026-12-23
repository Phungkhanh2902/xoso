const path = require("node:path");

const [firebaseToolsRoot, action = "list"] = process.argv.slice(2);
if (!firebaseToolsRoot) throw new Error("Firebase Tools root is required");

const load = modulePath => require(path.join(firebaseToolsRoot, "lib", modulePath));
const auth = load("auth");
const api = load(path.join("hosting", "api"));
const { Client } = load("apiv2");
const { hostingApiOrigin } = load("api");

const project = "vongquaymaymandien";
const site = "vongquaymaymandien";

async function main() {
  const account = auth.getProjectDefaultAccount(process.cwd());
  if (!account?.tokens?.refresh_token) throw new Error("Firebase login is required");
  auth.setRefreshToken(account.tokens.refresh_token);

  const [channel, versions] = await Promise.all([
    api.getChannel(project, site, "live"),
    api.listVersions(project, site)
  ]);
  const liveVersion = channel?.release?.version?.name;
  if (!liveVersion) throw new Error("Unable to identify the live Hosting version");

  const rows = versions.map(version => ({
    id: version.name.split("/").at(-1),
    status: version.status,
    live: version.name === liveVersion,
    created: version.createTime,
    bytes: Number(version.versionBytes || 0)
  }));

  if (action === "list") {
    console.log(JSON.stringify({ liveVersion: liveVersion.split("/").at(-1), versions: rows }, null, 2));
    return;
  }
  if (action !== "delete-old") throw new Error(`Unknown action: ${action}`);

  const oldVersions = versions.filter(version => version.name !== liveVersion && version.status !== "DELETED");
  const client = new Client({ urlPrefix: hostingApiOrigin(), apiVersion: "v1beta1", auth: true });
  const deleted = [];
  for (const version of oldVersions) {
    const id = version.name.split("/").at(-1);
    await client.delete(`/projects/${project}/sites/${site}/versions/${id}`);
    deleted.push(id);
  }
  console.log(JSON.stringify({ kept: liveVersion.split("/").at(-1), deleted }, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
