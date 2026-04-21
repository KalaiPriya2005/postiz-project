import { Metadata } from 'next';
import { SMHashtagFinderComponent } from '@gitroom/frontend/components/dashboard/sm-hashtag-finder.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'Hashtag Finder - Aram Analytics',
        description: 'Discover trending hashtags and maximize your social media reach.',
    };
}

export default async function SMHashtagFinderPage() {
    return <SMHashtagFinderComponent />;
}
