import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { GrowthAnalyticsComponent } from '@gitroom/frontend/components/growth-analytics/growth-analytics.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const isGeneral = isGeneralServerSide();
  return {
    title: isGeneral ? 'Aram Analytics - Website Analytics' : 'Postiz - Website Analytics',
    description: 'Track website visitors, lead forms, proposals and payment conversions — all feeding into the Pirate Funnel.',
  };
}

export default async function WebsiteAnalyticsPage() {
  return <GrowthAnalyticsComponent />;
}
