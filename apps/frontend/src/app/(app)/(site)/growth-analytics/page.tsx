import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { GrowthAnalyticsComponent } from '@gitroom/frontend/components/growth-analytics/growth-analytics.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const isGeneral = isGeneralServerSide();
    return {
        title: isGeneral ? 'Aram Analytics - Growth Analytics' : 'Postiz - Growth Analytics',
        description: 'AAARRR Pirate Metrics mapping your complete user journey.',
    };
}

export default async function GrowthAnalyticsPage() {
    return <GrowthAnalyticsComponent />;
}
