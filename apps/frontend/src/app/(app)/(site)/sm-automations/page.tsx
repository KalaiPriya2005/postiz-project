import { Metadata } from 'next';
import { PlaceholderComponent } from '@gitroom/frontend/components/dashboard/placeholder.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'SM Automations - Aram Analytics',
        description: 'Automate your social media interactions.',
    };
}

export default async function SMAutomationsPage() {
    return <PlaceholderComponent
        title="SM Automations"
        description="Set up automated replies, scheduling, and cross-platform workflows."
    />;
}
