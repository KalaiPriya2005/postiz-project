import { Metadata } from 'next';
import { PlaceholderComponent } from '@gitroom/frontend/components/dashboard/placeholder.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'SM Calendars - Aram Analytics',
        description: 'Schedule and view your social media posts.',
    };
}

export default async function SMCalendarsPage() {
    return <PlaceholderComponent
        title="SM Calendars"
        description="A unified calendar view for all your scheduled social media content."
    />;
}
