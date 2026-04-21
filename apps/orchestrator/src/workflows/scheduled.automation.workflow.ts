import { proxyActivities, sleep } from '@temporalio/workflow';
import type { AutomationActivity } from '../activities/automation.activity';

const { fetchActiveScheduledRules, executeRule, updateRuleNextRun } = proxyActivities<AutomationActivity>({
    startToCloseTimeout: '10 minutes',
});

export async function scheduledAutomationWorkflow(): Promise<void> {
    while (true) {
        const rules = await fetchActiveScheduledRules();
        const now = Date.now();

        for (const rule of rules) {
            const config = rule.triggerConfig as any;
            const nextRunAt = config?.nextRunAt ? new Date(config.nextRunAt).getTime() : 0;
            const interval = config?.interval || 3600000; // Default 1 hour if not specified

            if (now >= nextRunAt) {
                try {
                    await executeRule(rule.id, rule.organizationId);
                    await updateRuleNextRun(rule.id, new Date(now + interval));
                } catch (err) {
                    console.error(`Failed to execute scheduled rule ${rule.id}:`, err);
                }
            }
        }

        // Check every minute
        await sleep('1 minute');
    }
}
