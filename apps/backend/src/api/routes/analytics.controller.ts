import { Controller, Get, Post, Delete, Body, Param, Query, Req } from '@nestjs/common';
import { Organization, User } from '@prisma/client';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { IntegrationService } from '@gitroom/nestjs-libraries/database/prisma/integrations/integration.service';
import { PostsService } from '@gitroom/nestjs-libraries/database/prisma/posts/posts.service';
import { AnalyticsProcessorService } from '@gitroom/nestjs-libraries/analytics/analytics-processor.service';
import { AnalyzeSentimentDto, EngagementMetricsDto } from '@gitroom/nestjs-libraries/dtos/analytics/analytics-processing.dto';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';

import { AnalyticsService } from '@gitroom/nestjs-libraries/database/prisma/analytics/analytics.service';
import { CreateAnalyticsScheduleDto } from '@gitroom/nestjs-libraries/dtos/analytics/analytics-schedule.dto';
import { TemporalService } from 'nestjs-temporal-core';

@ApiTags('Analytics')
@Controller('/analytics')
export class AnalyticsController {
  constructor(
    private _integrationService: IntegrationService,
    private _postsService: PostsService,
    private _analyticsProcessorService: AnalyticsProcessorService,
    private _analyticsService: AnalyticsService,
    private _temporalService: TemporalService
  ) { }

  @Post('/schedules')
  @ApiOperation({ summary: 'Create a new analytics background schedule' })
  async createSchedule(
    @GetOrgFromRequest() org: Organization,
    @Body() body: CreateAnalyticsScheduleDto
  ) {
    const schedule = await this._analyticsService.createSchedule(org.id, body);

    // Start the background workflow in Temporal
    await this._temporalService.client
      .getRawClient()
      ?.workflow.start('scheduledAnalyticsWorkflow', {
        args: [schedule.id, 3600000], // Default 1 hour interval
        taskQueue: 'main',
        workflowId: `analytics-schedule-${schedule.id}`,
      });

    return schedule;
  }

  @Get('/schedules')
  @ApiOperation({ summary: 'List active analytics schedules' })
  async getSchedules(@GetOrgFromRequest() org: Organization) {
    return this._analyticsService.getActiveSchedules();
  }

  @Delete('/schedules/:id')
  @ApiOperation({ summary: 'Remove an analytics background schedule' })
  async deleteSchedule(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string
  ) {
    return this._analyticsService.removeSchedule(org.id, id);
  }

  @Get('/dashboard-summary')
  @ApiOperation({ summary: 'Get aggregated dashboard-ready metrics' })
  async getDashboardSummary(@GetOrgFromRequest() org: Organization) {
    return this._analyticsProcessorService.getDashboardSummary(org.id);
  }

  @Post('/analyze-sentiment')
  @ApiOperation({ summary: 'Analyze sentiment of a text string' })
  async analyzeSentiment(
    @GetUserFromRequest() user: User,
    @GetOrgFromRequest() org: Organization,
    @Body() body: AnalyzeSentimentDto
  ) {
    return this._analyticsProcessorService.analyzeSentiment(body.text, user.id, org.id);
  }

  @Post('/calculate-engagement')
  @ApiOperation({ summary: 'Calculate engagement metrics for a specific post' })
  async calculateEngagement(
    @GetOrgFromRequest() org: Organization,
    @Body() body: EngagementMetricsDto
  ) {
    return this._analyticsProcessorService.calculateEngagement(body.postId, body.platform, org.id);
  }

  @Get('/detect-patterns')
  @ApiOperation({ summary: 'Detect usage patterns and trends' })
  async detectPatterns(@GetOrgFromRequest() org: Organization) {
    return this._analyticsProcessorService.detectPatterns(org.id);
  }

  @Get('/platforms')
  @ApiOperation({ summary: 'Get analytics for all connected platforms' })
  async getAllPlatformsAnalytics(@GetOrgFromRequest() org: Organization) {
    return this._analyticsProcessorService.getAllPlatformsAnalytics(org.id);
  }

  @Get('/platform/:platform')
  @ApiOperation({ summary: 'Get analytics for a specific platform' })
  async getPlatformAnalytics(
    @GetOrgFromRequest() org: Organization,
    @Param('platform') platform: string
  ) {
    return this._analyticsProcessorService.getPlatformAnalytics(org.id, platform);
  }

  @Get('/best-time')
  @ApiOperation({ summary: 'Calculate best day and hour to post based on engagement' })
  async getBestTime(@GetOrgFromRequest() org: Organization) {
    return this._analyticsProcessorService.getBestTimeToPost(org.id);
  }

  @Get('/:integration')
  async getIntegration(
    @GetOrgFromRequest() org: Organization,
    @Param('integration') integration: string,
    @Query('date') date: string
  ) {
    return this._integrationService.checkAnalytics(org, integration, date);
  }

  @Get('/post/:postId')
  async getPostAnalytics(
    @GetOrgFromRequest() org: Organization,
    @Param('postId') postId: string,
    @Query('date') date: string
  ) {
    return this._postsService.checkPostAnalytics(org.id, postId, +date);
  }
}
