import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { ChannelStatisticsComponent } from '@gitroom/frontend/components/dashboard/channel-statistics.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const isGeneral = isGeneralServerSide();
    return {
        title: isGeneral ? 'Aram Analytics - Channel Statistics' : 'Postiz - Channel Statistics',
        description: 'View statistics for your social media channels.',
    };
}

export default async function ChannelStatisticsPage() {
    return <ChannelStatisticsComponent />;
}
