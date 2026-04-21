import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { DashboardComponent } from '@gitroom/frontend/components/dashboard/dashboard.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const isGeneral = isGeneralServerSide();
    return {
        title: isGeneral ? 'Aram Analytics Dashboard' : 'Postiz Dashboard',
        description: 'Manage your social media channels.',
    };
}

export default async function DashboardPage() {
    return <DashboardComponent />;
}
