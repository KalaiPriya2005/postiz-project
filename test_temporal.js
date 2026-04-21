const { Connection } = require('@temporalio/client');

async function test() {
  try {
    const connection = await Connection.connect({ address: '127.0.0.1:7233' });
    console.log('Connected to Temporal!');
    await connection.close();
  } catch (err) {
    console.error('Failed to connect:', err.message);
  }
}

test();
