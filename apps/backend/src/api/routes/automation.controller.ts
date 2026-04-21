import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { Organization } from '@prisma/client';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AutomationService } from '@gitroom/nestjs-libraries/database/prisma/automation/automation.service';
import { CreateAutomationRuleDto } from '@gitroom/nestjs-libraries/dtos/automation/automation-rule.dto';

@ApiTags('Automation')
@Controller('/automation')
export class AutomationController {
    constructor(private _automationService: AutomationService) { }

    @Post('/rules')
    @ApiOperation({ summary: 'Create a new automation rule' })
    async createRule(
        @GetOrgFromRequest() org: Organization,
        @Body() body: CreateAutomationRuleDto
    ) {
        return this._automationService.createRule(
            org.id,
            body.name,
            body.triggerType as any,
            body.triggerConfig,
            body.actionType as any,
            body.actionConfig
        );
    }

    @Get('/rules')
    @ApiOperation({ summary: 'List all automation rules' })
    async getRules(@GetOrgFromRequest() org: Organization) {
        return this._automationService.getRules(org.id);
    }

    @Get('/logs')
    @ApiOperation({ summary: 'Get automation execution logs' })
    async getLogs(
        @GetOrgFromRequest() org: Organization,
        @Query('ruleId') ruleId?: string
    ) {
        // In a real implementation, we would add a method to AutomationService to filter logs
        return this._automationService.getLogs(org.id, ruleId);
    }

    @Post('/rules/:id/execute')
    @ApiOperation({ summary: 'Manually trigger an automation rule' })
    async triggerRule(
        @GetOrgFromRequest() org: Organization,
        @Param('id') id: string
    ) {
        return this._automationService.executeRule(id, org.id);
    }
}
