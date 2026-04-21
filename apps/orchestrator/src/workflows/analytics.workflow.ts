import { proxyActivities, sleep } from '@temporalio/workflow';
import { AnalyticsActivity } from '@gitroom/orchestrator/activities/analytics.activity';

const { runAnalyticsTask } = proxyActivities<AnalyticsActivity>({
    startToCloseTimeout: '30 minutes',
    taskQueue: 'main',
    retry: {
        maximumAttempts: 5,
        backoffCoefficient: 2,
        initialInterval: '5 minutes',
    },
});

/**
 * Workflow that periodically runs a specific analytics task.
 * @param scheduleId The ID of the AnalyticsSchedule to run.
 * @param intervalMs The interval between runs in milliseconds.
 */
export async function scheduledAnalyticsWorkflow(scheduleId: string, intervalMs: number = 3600000) {
    while (true) {
        try {
            await runAnalyticsTask(scheduleId);
        } catch (err) {
            console.error(`Error running analytics task ${scheduleId}:`, err);
        }

        // Wait for the next interval
        await sleep(intervalMs);
    }
}
