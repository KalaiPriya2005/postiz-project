import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnalyticsRepository {
    constructor(
        private _analyticsDataset: PrismaRepository<'analyticsDataset'>,
        private _analyticsResult: PrismaRepository<'analyticsResult'>,
        private _analyticsSchedule: PrismaRepository<'analyticsSchedule'>,
        private _userActivityLog: PrismaRepository<'userActivityLog'>
    ) { }

    get model() {
        return {
            analyticsDataset: this._analyticsDataset.model.analyticsDataset,
            analyticsResult: this._analyticsResult.model.analyticsResult,
            analyticsSchedule: this._analyticsSchedule.model.analyticsSchedule,
            userActivityLog: this._userActivityLog.model.userActivityLog,
        };
    }
}
