import { IsString, IsNotEmpty, IsEnum, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AnalyticsTaskType {
    DATA_SYNC = 'DATA_SYNC',
    REPORT_GENERATION = 'REPORT_GENERATION',
    ANALYTICS_PROCESSING = 'ANALYTICS_PROCESSING',
    CLEANUP = 'CLEANUP',
}

export class CreateAnalyticsScheduleDto {
    @ApiProperty({ description: 'Name of the schedule' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ description: 'Cron expression for the schedule' })
    @IsString()
    @IsNotEmpty()
    cronExpression: string;

    @ApiProperty({ enum: AnalyticsTaskType, description: 'Type of task to run' })
    @IsEnum(AnalyticsTaskType)
    taskType: AnalyticsTaskType;

    @ApiProperty({ description: 'Configuration for the task in JSON format' })
    @IsObject()
    @IsOptional()
    config?: any;

    @ApiProperty({ description: 'Whether the schedule is active' })
    @IsBoolean()
    @IsOptional()
    active?: boolean = true;
}
