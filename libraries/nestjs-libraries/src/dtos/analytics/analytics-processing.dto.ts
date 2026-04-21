import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AnalyticsSourceType {
    WEBSITE = 'WEBSITE',
    SOCIAL_ACCOUNT = 'SOCIAL_ACCOUNT',
    SOCIAL_POST = 'SOCIAL_POST',
    AD_CAMPAIGN = 'AD_CAMPAIGN',
}

export class AnalyzeSentimentDto {
    @ApiProperty({ description: 'Text to analyze' })
    @IsString()
    @IsNotEmpty()
    text: string;

    @ApiProperty({ description: 'Optional context or dataset ID' })
    @IsString()
    @IsOptional()
    datasetId?: string;
}

export class EngagementMetricsDto {
    @ApiProperty({ description: 'ID of the social post' })
    @IsString()
    @IsNotEmpty()
    postId: string;

    @ApiProperty({ description: 'Platform identifier' })
    @IsString()
    @IsNotEmpty()
    platform: string;
}

export class TrendAnalysisDto {
    @ApiProperty({ description: 'Timespan in days' })
    @IsOptional()
    days?: number = 30;

    @ApiProperty({ description: 'Keywords to track' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    keywords?: string[];
}
