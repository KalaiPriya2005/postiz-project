import { Injectable } from '@nestjs/common';
import { AutomationService } from '@gitroom/nestjs-libraries/database/prisma/automation/automation.service';

@Injectable()
export class AutomationActivity {
    constructor(private _automationService: AutomationService) { }

    async executeRule(ruleId: string, organizationId: string) {
        return this._automationService.executeRule(ruleId, organizationId);
    }

    async fetchActiveRules(organizationId: string) {
        return this._automationService.getRules(organizationId);
    }

    async fetchActiveScheduledRules() {
        return this._automationService.getActiveScheduledRules();
    }

    async updateRuleNextRun(ruleId: string, nextRunAt: Date) {
        return this._automationService.updateRuleNextRun(ruleId, nextRunAt);
    }
}
