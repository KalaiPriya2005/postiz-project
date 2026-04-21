const { Connection, Client } = require('@temporalio/client');

async function listTaskQueues() {
  const connection = await Connection.connect({ address: 'localhost:7233' });
  const client = new Client({ connection });

  try {
    // There is no direct "listTaskQueues" for all, but we can try to describe some common ones
    // Or check if it can even connect.
    console.log('Connected to Temporal.');
    
    // Check if we can list namespaces
    const namespaces = await connection.workflowService.listNamespaces({});
    console.log('Namespaces:', JSON.stringify(namespaces, null, 2));

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await connection.close();
  }
}

listTaskQueues();
