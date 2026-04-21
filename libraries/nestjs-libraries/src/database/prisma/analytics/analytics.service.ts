import { Injectable } from '@nestjs/common';
import { AnalyticsRepository } from './analytics.repository';

@Injectable()
export class AnalyticsService {
    constructor(private _analyticsRepository: AnalyticsRepository) { }

    async createDataset(organizationId: string, name: string, sourceType: any, sourceId?: string) {
        return this._analyticsRepository.model.analyticsDataset.create({
            data: {
                organizationId,
                name,
                sourceType,
                sourceId,
            },
        });
    }

    async getDatasets(organizationId: string) {
        return this._analyticsRepository.model.analyticsDataset.findMany({
            where: { organizationId },
            include: {
                results: true,
            },
        });
    }

    async addResult(datasetId: string, organizationId: string, metricName: string, metricValue: number, dimensions?: any) {
        return this._analyticsRepository.model.analyticsResult.create({
            data: {
                datasetId,
                organizationId,
                metricName,
                metricValue,
                dimensions,
            },
        });
    }

    async getActiveSchedules() {
        return this._analyticsRepository.model.analyticsSchedule.findMany({
            where: { active: true },
        });
    }

    async updateScheduleRunTimes(scheduleId: string, lastRunAt: Date, nextRunAt: Date) {
        return this._analyticsRepository.model.analyticsSchedule.update({
            where: { id: scheduleId },
            data: { lastRunAt, nextRunAt },
        });
    }

    async runTask(scheduleId: string) {
        const schedule = await this._analyticsRepository.model.analyticsSchedule.findUnique({
            where: { id: scheduleId },
        });

        if (!schedule) return;

        console.log(`Running analytics task: ${schedule.name} (${schedule.taskType})`);

        // Execute task logic based on type
        switch (schedule.taskType) {
            case 'DATA_SYNC':
                // In a production environment, this would loop through all linked Integrations
                // and call integrationService.checkAnalytics for each.
                console.log(`Syncing social media data for Org: ${schedule.organizationId}`);
                break;
            case 'ANALYTICS_PROCESSING':
                // This would aggregate rawData in AnalyticsDataset into AnalyticsResult rows
                console.log(`Recalculating engagement metrics for Org: ${schedule.organizationId}`);
                break;
            case 'REPORT_GENERATION':
                console.log(`Generating automated performance report for Org: ${schedule.organizationId}`);
                break;
        }

        await this.updateScheduleRunTimes(
            schedule.id,
            new Date(),
            new Date(Date.now() + 3600000) // Default: next run in 1 hour
        );
    }

    async createSchedule(organizationId: string, data: any) {
        return this._analyticsRepository.model.analyticsSchedule.create({
            data: {
                ...data,
                organizationId,
            },
        });
    }

    async removeSchedule(organizationId: string, id: string) {
        return this._analyticsRepository.model.analyticsSchedule.delete({
            where: {
                id,
                organizationId,
            },
        });
    }

    async logActivity(userId: string, organizationId: string, action: string, entity?: string, entityId?: string, details?: any) {
        return this._analyticsRepository.model.userActivityLog.create({
            data: {
                userId,
                organizationId,
                action,
                entity,
                entityId,
                details,
            },
        });
    }
}
