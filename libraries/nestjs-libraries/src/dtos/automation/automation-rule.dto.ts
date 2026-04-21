import { IsString, IsNotEmpty, IsEnum, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AutomationTriggerType {
    METRIC_THRESHOLD = 'METRIC_THRESHOLD',
    TIME_ELAPSED = 'TIME_ELAPSED',
    EVENT_FIRED = 'EVENT_FIRED',
    SCHEDULE = 'SCHEDULE',
}

export enum AutomationActionType {
    SEND_EMAIL = 'SEND_EMAIL',
    SEND_NOTIFICATION = 'SEND_NOTIFICATION',
    WEBHOOK_CALL = 'WEBHOOK_CALL',
    REPOST_CONTENT = 'REPOST_CONTENT',
    PAUSE_CAMPAIGN = 'PAUSE_CAMPAIGN',
    TRIGGER_ANALYTICS = 'TRIGGER_ANALYTICS',
    GENERATE_REPORT = 'GENERATE_REPORT',
    DATA_PROCESSING = 'DATA_PROCESSING',
}

export class CreateAutomationRuleDto {
    @ApiProperty({ description: 'Name of the automation rule' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ description: 'Description of the rule' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ enum: AutomationTriggerType, description: 'Type of trigger' })
    @IsEnum(AutomationTriggerType)
    triggerType: AutomationTriggerType;

    @ApiProperty({ description: 'Configuration for the trigger' })
    @IsObject()
    @IsNotEmpty()
    triggerConfig: any;

    @ApiProperty({ enum: AutomationActionType, description: 'Type of action' })
    @IsEnum(AutomationActionType)
    actionType: AutomationActionType;

    @ApiProperty({ description: 'Configuration for the action' })
    @IsObject()
    @IsNotEmpty()
    actionConfig: any;

    @ApiProperty({ description: 'Whether the rule is enabled' })
    @IsBoolean()
    @IsOptional()
    isEnabled?: boolean = true;
}
