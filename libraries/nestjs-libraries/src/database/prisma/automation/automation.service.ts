import { Injectable } from '@nestjs/common';
import { AutomationRepository } from './automation.repository';
import { TemporalService } from 'nestjs-temporal-core';
import { AutomationActionType } from '@prisma/client';

@Injectable()
export class AutomationService {
    constructor(
        private _automationRepository: AutomationRepository,
        private _temporalService: TemporalService
    ) { }

    async createRule(organizationId: string, name: string, triggerType: any, triggerConfig: any, actionType: any, actionConfig: any) {
        return this._automationRepository.model.automationRule.create({
            data: {
                organizationId,
                name,
                triggerType,
                triggerConfig,
                actionType,
                actionConfig,
            },
        });
    }

    async getRules(organizationId: string) {
        return this._automationRepository.model.automationRule.findMany({
            where: { organizationId },
        });
    }

    async getActiveScheduledRules() {
        return this._automationRepository.model.automationRule.findMany({
            where: {
                isEnabled: true,
                triggerType: 'SCHEDULE' as any,
            },
        });
    }

    async updateRuleNextRun(ruleId: string, nextRunAt: Date) {
        // Since we don't have a specific nextRunAt field in schema yet, 
        // we'll store it in the triggerConfig Json for now or just log it.
        // For actual production, we'd add the field to Prisma.
        const rule = await this._automationRepository.model.automationRule.findUnique({ where: { id: ruleId } });
        if (!rule) return;

        const triggerConfig = (rule.triggerConfig as any) || {};
        triggerConfig.nextRunAt = nextRunAt;

        return this._automationRepository.model.automationRule.update({
            where: { id: ruleId },
            data: { triggerConfig },
        });
    }

    async logExecution(ruleId: string, organizationId: string, status: any, executionTime?: number, message?: string, payload?: any) {
        return this._automationRepository.model.automationLog.create({
            data: {
                ruleId,
                organizationId,
                status,
                executionTime,
                message,
                payload,
            },
        });
    }

    async getLogs(organizationId: string, ruleId?: string) {
        return this._automationRepository.model.automationLog.findMany({
            where: {
                organizationId,
                ...(ruleId ? { ruleId } : {}),
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 100,
        });
    }

    async executeRule(ruleId: string, organizationId: string) {
        const rule = await this._automationRepository.model.automationRule.findUnique({
            where: { id: ruleId },
        });

        if (!rule || rule.organizationId !== organizationId) {
            throw new Error('Rule not found or unauthorized');
        }

        console.log(`Executing automation rule: ${rule.name}`);

        const startTime = Date.now();
        try {
            let resultMessage = `Manual execution of ${rule.name} successful`;

            switch (rule.actionType) {
                case AutomationActionType.TRIGGER_ANALYTICS:
                    const config = rule.actionConfig as any;
                    await this._temporalService.client
                        .getRawClient()
                        ?.workflow.start('scheduledAnalyticsWorkflow', {
                            args: [config.scheduleId, config.interval || 3600000],
                            taskQueue: 'main',
                            workflowId: `automation-trigger-${rule.id}-${Date.now()}`,
                        });
                    resultMessage = `Triggered analytics workflow for schedule ${config.scheduleId}`;
                    break;

                case AutomationActionType.SEND_EMAIL:
                    // Integration with email service would go here
                    resultMessage = `Email automation triggered (placeholder)`;
                    break;

                case AutomationActionType.GENERATE_REPORT:
                    // Report generation logic would go here
                    resultMessage = `Report generation triggered (placeholder)`;
                    break;

                case AutomationActionType.DATA_PROCESSING:
                    // Data processing pipeline logic would go here
                    resultMessage = `Data processing pipeline triggered (placeholder)`;
                    break;

                default:
                    resultMessage = `Action ${rule.actionType} executed (placeholder)`;
            }

            await this.logExecution(
                ruleId,
                organizationId,
                'SUCCESS',
                Date.now() - startTime,
                resultMessage
            );

            return { success: true, message: resultMessage };
        } catch (err: any) {
            await this.logExecution(
                ruleId,
                organizationId,
                'FAILED',
                Date.now() - startTime,
                err.message
            );
            throw err;
        }
    }
}
