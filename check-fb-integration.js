const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  password: 'root',
  host: 'localhost',
  port: 5433,
  database: 'aram-analytics-db-local'
});

async function run(q) {
  const r = await client.query(q);
  return r.rows;
}

async function main() {
  await client.connect();

  const integrations = await run(`SELECT id, name, "providerIdentifier", "inBetweenSteps", "internalId", "refreshNeeded", "disabled", "deletedAt" FROM connected_accounts ORDER BY "createdAt" DESC LIMIT 10`);
  process.stdout.write('INTEG:' + JSON.stringify(integrations) + '\n');

  const posts = await run(`SELECT id, state, "publishDate", error, "integrationId" FROM social_posts ORDER BY "createdAt" DESC LIMIT 5`);
  process.stdout.write('POSTS:' + JSON.stringify(posts) + '\n');

  const errors = await run(`SELECT message, platform, "createdAt", body FROM "Errors" ORDER BY "createdAt" DESC LIMIT 5`);
  process.stdout.write('ERRORS:' + JSON.stringify(errors) + '\n');

  await client.end();
}

main().catch(e => { process.stdout.write('ERR:' + e.message + '\n'); client.end(); });
