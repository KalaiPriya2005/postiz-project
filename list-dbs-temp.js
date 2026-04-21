const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/postgres'
});
client.connect()
  .then(() => client.query("SELECT datname FROM pg_database;"))
  .then(res => {
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
