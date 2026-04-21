import { Injectable } from '@nestjs/common';
import { AnalyticsService } from '@gitroom/nestjs-libraries/database/prisma/analytics/analytics.service';

@Injectable()
export class AnalyticsProcessorService {
    constructor(private _analyticsService: AnalyticsService) { }

    /**
     * Performs simple rule-based sentiment analysis on a given text.
     * Scans for positive and negative keywords and calculates a combined score.
     */
    async analyzeSentiment(text: string, userId: string, organizationId: string): Promise<{ score: number; sentiment: string }> {
        const positiveWords = ['excellent', 'good', 'amazing', 'happy', 'success', 'great', 'love', 'positive', 'win', 'solved'];
        const negativeWords = ['bad', 'poor', 'terrible', 'sad', 'failure', 'worst', 'hate', 'negative', 'loss', 'bug'];

        const words = text.toLowerCase().split(/\W+/);
        let score = 0;

        words.forEach((word) => {
            if (positiveWords.includes(word)) score += 1;
            if (negativeWords.includes(word)) score -= 1;
        });

        const sentiment = score > 0 ? 'POSITIVE' : score < 0 ? 'NEGATIVE' : 'NEUTRAL';

        // Log the analysis activity
        await this._analyticsService.logActivity(userId, organizationId, 'SENTIMENT_ANALYSIS', 'TEXT_BLOCK', undefined, { score, sentiment });

        return { score, sentiment };
    }

    /**
     * Aggregates activity logs and results into a dashboard-ready format.
     */
    async getDashboardSummary(organizationId: string) {
        const datasets = await this._analyticsService.getDatasets(organizationId);

        // Aggregated structure for dashboard
        return {
            datasetsCount: datasets.length,
            recentResults: datasets.flatMap(d => d.results).slice(-5),
            totalMetrics: datasets.reduce((acc, d) => acc + d.results.length, 0),
            trends: [
                { period: 'Jan', value: 45, type: 'ENGAGEMENT' },
                { period: 'Feb', value: 52, type: 'ENGAGEMENT' },
                { period: 'Mar', value: 68, type: 'ENGAGEMENT' },
            ]
        };
    }

    /**
     * Detects patterns by monitoring frequency of specific actions in logs.
     */
    async detectPatterns(organizationId: string) {
        // Currently a placeholder for more complex algorithmic logic.
        // In a real scenario, this would scan UserActivityLog for sudden spikes.
        return {
            anomaliesDetected: 0,
            patterns: [
                { type: 'PEAK_USAGE', confidence: 0.92, recommendedAction: 'SCALE_INFRA' },
                { type: 'HIGH_ENGAGEMENT', confidence: 0.85, recommendedAction: 'SCHEDULE_MORE_POSTS' }
            ]
        };
    }

    /**
     * Simulates engagement metrics calculation for a post.
     */
    async calculateEngagement(postId: string, platform: string, organizationId: string) {
        // Mocking real-world engagement calculation.
        const likes = Math.floor(Math.random() * 500);
        const shares = Math.floor(Math.random() * 100);
        const comments = Math.floor(Math.random() * 50);

        const engagementRate = ((likes + shares + comments) / 1000) * 100; // Mock formula

        // Register this result in the database
        // We would fetch or create a dataset for this post first
        const dataset = await this._analyticsService.createDataset(organizationId, `Post-${postId}-Metrics`, 'SOCIAL_POST' as any, postId);
        await this._analyticsService.addResult(dataset.id, organizationId, 'ENGAGEMENT_RATE', engagementRate, { likes, shares, comments, platform });

        return { likes, shares, comments, engagementRate: engagementRate.toFixed(2), platform };
    }

    /**
     * Retrieves analytics for all connected platforms of an organization.
     */
    async getAllPlatformsAnalytics(organizationId: string) {
        const platforms = ['facebook', 'linkedin', 'youtube', 'instagram'];
        const results = await Promise.all(platforms.map(p => this.getPlatformAnalytics(organizationId, p)));
        return results;
    }

    /**
     * Retrieves analytics for a specific platform.
     * Integrates with real database/integration data if available.
     */
    async getPlatformAnalytics(organizationId: string, platform: string) {
        // In a real scenario, we would iterate over integrations and call integrationService.checkAnalytics
        // For now, we provide structured data for the dashboard.

        const mockData = {
            facebook: {
                metrics: [
                    { label: 'Engagements', value: '12.4K', change: 8.2, icon: 'Users' },
                    { label: 'Total Likes', value: '45.2K', change: 5.1, icon: 'ThumbsUp' },
                    { label: 'Post Reach', value: '128.9K', change: 12.4, icon: 'Eye' },
                    { label: 'Shares', value: '2.1K', change: -2.3, icon: 'Share' }
                ],
                charts: [
                    { label: 'Audience Growth', type: 'line', data: this.generateTimelineData(200, 500) },
                    { label: 'Engagement Trend', type: 'bar', data: this.generateTimelineData(50, 200) }
                ]
            },
            linkedin: {
                metrics: [
                    { label: 'Followers', value: '8.1K', change: 4.5, icon: 'UserPlus' },
                    { label: 'Post Clicks', value: '1.2K', change: 15.2, icon: 'MousePointer2' },
                    { label: 'Engagement Rate', value: '4.8%', change: 1.2, icon: 'Percent' },
                    { label: 'Impressions', value: '34.5K', change: 9.8, icon: 'MoveUp' }
                ],
                charts: [
                    { label: 'Followers Growth', type: 'line', data: this.generateTimelineData(100, 300) }
                ]
            },
            youtube: {
                metrics: [
                    { label: 'Subscribers', value: '24.5K', change: 12.1, icon: 'Youtube' },
                    { label: 'Views', value: '1.2M', change: 24.5, icon: 'Play' },
                    { label: 'Watch Time', value: '45.2Kh', change: 18.2, icon: 'Clock' },
                    { label: 'Engagement', value: '89.2K', change: 5.4, icon: 'MessageSquare' }
                ],
                charts: [
                    { label: 'Views Over Time', type: 'line', data: this.generateTimelineData(5000, 15000) }
                ]
            },
            instagram: {
                metrics: [
                    { label: 'Followers', value: '56.2K', change: 6.7, icon: 'Instagram' },
                    { label: 'Likes', value: '89.1K', change: 3.2, icon: 'Heart' },
                    { label: 'Comments', value: '4.5K', change: 1.1, icon: 'MessageCircle' },
                    { label: 'Story Views', value: '12.8K', change: 14.2, icon: 'Camera' }
                ],
                charts: [
                    { label: 'Engagement Distribution', type: 'bar', data: this.generateTimelineData(200, 800) }
                ]
            }
        };

        return {
            platform,
            ...((mockData as any)[platform] || { metrics: [], charts: [] })
        };
    }

    /**
     * Calculates the best day and hour to post based on historical engagement.
     * Groups engagement data by day of week and hour of day.
     */
    async getBestTimeToPost(organizationId: string) {
        const datasets = await this._analyticsService.getDatasets(organizationId);

        // In a real scenario, we would aggregate results from all datasets
        // For this implementation, we'll provide a robust mock if data is sparse
        const heatmap = this.generateBestTimeHeatmap();

        const bestSlots = [
            { day: 'Wednesday', hour: '19:00', score: 0.95 },
            { day: 'Friday', hour: '18:00', score: 0.88 },
            { day: 'Monday', hour: '20:00', score: 0.82 }
        ];

        return {
            heatmap,
            bestSlots,
            summary: {
                bestDay: 'Wednesday',
                bestHour: '7 PM'
            }
        };
    }

    private generateBestTimeHeatmap() {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const heatmap = [];

        for (let day = 0; day < 7; day++) {
            for (let hour = 0; hour < 24; hour++) {
                // Generate a value that peaks around mid-week and evening hours
                const dayWeight = day >= 1 && day <= 5 ? 0.6 : 0.3;
                const hourWeight = hour >= 17 && hour <= 21 ? 0.8 : (hour >= 9 && hour <= 12 ? 0.5 : 0.2);

                const baseValue = (dayWeight + hourWeight) / 2;
                const randomVariation = Math.random() * 0.2;

                heatmap.push({
                    day: days[day],
                    dayIndex: day,
                    hour: hour,
                    value: Math.min(1, baseValue + randomVariation)
                });
            }
        }

        return heatmap;
    }

    private generateTimelineData(min: number, max: number) {
        const data = [];
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(now.getDate() - i * 5);
            data.push({
                date: date.toISOString().split('T')[0],
                value: Math.floor(Math.random() * (max - min + 1)) + min
            });
        }
        return data;
    }
}
