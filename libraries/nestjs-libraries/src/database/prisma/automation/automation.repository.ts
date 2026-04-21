import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AutomationRepository {
    constructor(
        private _automationRule: PrismaRepository<'automationRule'>,
        private _automationLog: PrismaRepository<'automationLog'>
    ) { }

    get model() {
        return {
            automationRule: this._automationRule.model.automationRule,
            automationLog: this._automationLog.model.automationLog,
        };
    }
}
