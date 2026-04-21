import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { DatabaseComponent } from '@gitroom/frontend/components/database/database.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const isGeneral = isGeneralServerSide();
    return {
        title: isGeneral ? 'Aram Analytics - Database Explorer' : 'Postiz - Database Explorer',
        description: 'Explore the PostgreSQL database directly from the dashboard.',
    };
}

export default async function DatabasePage() {
    return <DatabaseComponent />;
}
