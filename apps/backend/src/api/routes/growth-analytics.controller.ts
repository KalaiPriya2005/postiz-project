import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Growth Analytics')
@Controller('/growth-analytics')
export class GrowthAnalyticsController {

  /**
   * GET /growth-analytics/funnel
   * Returns platform-wide AAARRR pirate funnel metrics.
   * These are aggregate numbers across ALL channels — not per-channel.
   */
  @Get('/funnel')
  @ApiOperation({ summary: 'Get platform-wide pirate funnel metrics' })
  async getPlatformFunnel() {
    // In production these would come from a real analytics aggregation pipeline.
    // Right now, since analytics aren't populated, we return an empty array
    // so the frontend natively falls back to its 0-values default state.
    const stages = [];

    return { stages };
  }
}
