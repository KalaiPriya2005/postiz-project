import { Metadata } from 'next';
import { PlaceholderComponent } from '@gitroom/frontend/components/dashboard/placeholder.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'SM Scanning Rules - Aram Analytics',
        description: 'Set up scanning rules for social media monitoring.',
    };
}

export default async function SMScanningRulesPage() {
    return <PlaceholderComponent
        title="SM Scanning Rules"
        description="Monitor keywords, mentions, and trends with custom scanning rules."
    />;
}
