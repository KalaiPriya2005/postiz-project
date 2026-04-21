import { Metadata } from 'next';
import { SMAnalyticsDashboardComponent } from '@gitroom/frontend/components/dashboard/sm-analytics-dashboard.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'SM Analytics - Aram Analytics',
        description: 'Detailed analytics for your social media channels.',
    };
}

export default async function SMAnalyticsPage() {
    return <SMAnalyticsDashboardComponent />;
}
