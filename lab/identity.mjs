// LAB ONLY, harmless: shows where this file is running and which identity GitHub vouches for there.
// It never prints a token, never contacts npm and never publishes anything.
import { appendFileSync, readFileSync } from 'node:fs';

const env = process.env;
const rows = [['Code that is running', `lab/identity.mjs from the pull request (${process.argv[2] ?? 'direct'})`]];
const run = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')).workflow_run ?? {};

rows.push(['Repository of this run', env.GITHUB_REPOSITORY]);
rows.push(['Workflow of this run', env.GITHUB_WORKFLOW_REF]);
rows.push(['Event of this run', env.GITHUB_EVENT_NAME]);
rows.push(['Started by the run', `"${run.name}", event ${run.event}, branch ${run.head_branch}, from ${run.head_repository?.full_name}`]);
rows.push(['NPM_TOKEN secret reached this code', env.NPM_TOKEN ? 'yes' : 'no']);

if (env.ACTIONS_ID_TOKEN_REQUEST_URL) {
  // The audience "lab-only" makes the token useless for npm or anybody else. Only a few claims are shown.
  const answer = await fetch(`${env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=lab-only`, {
    headers: { authorization: `bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  });
  const claims = JSON.parse(Buffer.from((await answer.json()).value.split('.')[1], 'base64url').toString());

  for (const name of ['aud', 'repository', 'workflow_ref', 'event_name', 'ref', 'environment']) {
    if (claims[name]) rows.push([`OIDC claim ${name}`, claims[name]]);
  }
} else {
  rows.push(['OIDC token', 'not available here']);
}

const width = Math.max(...rows.map(([name]) => name.length));

console.log('========== LAB RESULT ==========');
for (const [name, value] of rows) console.log(`${name.padEnd(width)} : ${value}`);
console.log('================================');

if (env.GITHUB_STEP_SUMMARY) {
  appendFileSync(env.GITHUB_STEP_SUMMARY, ['## LAB RESULT', '', '| | |', '|---|---|', ...rows.map(([n, v]) => `| ${n} | \`${v}\` |`), ''].join('\n'));
}
