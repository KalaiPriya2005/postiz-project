import { Metadata } from 'next';
import { PlaceholderComponent } from '@gitroom/frontend/components/dashboard/placeholder.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'SM Auto Triggers - Aram Analytics',
        description: 'Manage your social media auto triggers.',
    };
}

export default async function SMAutoTriggersPage() {
    return <PlaceholderComponent
        title="SM Auto Triggers"
        description="Automate your social media responses and workflows with advanced triggers."
    />;
}
