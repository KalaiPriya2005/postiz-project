import { Metadata } from 'next';
import { SMContentIdeasGeneratorComponent } from '@gitroom/frontend/components/dashboard/sm-content-ideas-generator.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'Content Ideas - Aram Analytics',
        description: 'Generate high-quality social media content ideas for your brand.',
    };
}

export default async function SMContentIdeasPage() {
    return <SMContentIdeasGeneratorComponent />;
}
