const { Connection, Client } = require('@temporalio/client');

async function listAllWorkflows() {
  const connection = await Connection.connect({ address: 'localhost:7233' });

  try {
    const response = await connection.workflowService.listWorkflowExecutions({
      namespace: 'default',
    });
    console.log(`Found ${response.executions.length} workflows.`);
    for (const execution of response.executions) {
      console.log(`ID: ${execution.execution.workflowId}, Status: ${execution.status}, Type: ${execution.type.name}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await connection.close();
  }
}

listAllWorkflows();
