import { Injectable } from '@nestjs/common';
import { AnalyticsService } from '@gitroom/nestjs-libraries/database/prisma/analytics/analytics.service';

@Injectable()
export class AnalyticsActivity {
    constructor(private _analyticsService: AnalyticsService) { }

    async runAnalyticsTask(scheduleId: string) {
        return this._analyticsService.runTask(scheduleId);
    }

    async fetchActiveSchedules() {
        return this._analyticsService.getActiveSchedules();
    }
}
