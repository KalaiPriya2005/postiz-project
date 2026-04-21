const { Connection, Client } = require('@temporalio/client');

async function listWorkflows() {
  const connection = await Connection.connect({ address: 'localhost:7233' });
  const temporalClient = new Client({ connection });

  try {
    const response = await connection.workflowService.listWorkflowExecutions({
      namespace: 'default',
      query: 'ExecutionStatus="Running"',
    });
    console.log(`Found ${response.executions.length} running workflows.`);
    for (const execution of response.executions) {
      console.log(`ID: ${execution.execution.workflowId}, Type: ${execution.type.name}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await connection.close();
  }
}

listWorkflows();
