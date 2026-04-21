import { proxyActivities } from '@temporalio/workflow';
import type { AutomationActivity } from '../activities/automation.activity';

const { executeRule } = proxyActivities<AutomationActivity>({
    startToCloseTimeout: '10 minutes',
    retry: {
        maximumAttempts: 3,
    },
});

export async function automationRuleWorkflow(ruleId: string, organizationId: string): Promise<void> {
    await executeRule(ruleId, organizationId);
}
