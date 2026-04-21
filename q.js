const {Client}=require('pg');
const fs=require('fs');
const c=new Client({user:'postgres',password:'root',host:'localhost',port:5433,database:'aram-analytics-db-local'});

async function main(){
  await c.connect();
  const integ = await c.query('SELECT id,name,"providerIdentifier","inBetweenSteps","internalId","refreshNeeded","disabled","deletedAt" FROM connected_accounts ORDER BY "createdAt" DESC LIMIT 10');
  const posts = await c.query('SELECT id,state,"publishDate",error,"integrationId" from social_posts ORDER BY "createdAt" DESC LIMIT 10');
  const errors = await c.query('SELECT message,platform,"createdAt",body FROM "Errors" ORDER BY "createdAt" DESC LIMIT 5');
  const result = {integrations: integ.rows, posts: posts.rows, errors: errors.rows};
  fs.writeFileSync('d:/postiz-app-main/db-dump.json', JSON.stringify(result, null, 2), 'utf8');
  console.log('Done! Written to db-dump.json');
  await c.end();
}
main().catch(e=>{console.log('ERR:'+e.message);c.end()});
