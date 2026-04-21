const { Client } = require('pg');
const c = new Client('postgresql://postgres:root@localhost:5433/aram-analytics-db-local');
async function run() {
    await c.connect();
    const tables = await c.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    for (const t of tables.rows) {
        if (['Integration', 'Post', 'connected_accounts'].includes(t.table_name)) {
            const cnt = await c.query('SELECT count(*) FROM "' + t.table_name + '"');
            console.log(t.table_name, cnt.rows[0].count);
        }
    }
}
run().catch(console.error).finally(() => c.end());
