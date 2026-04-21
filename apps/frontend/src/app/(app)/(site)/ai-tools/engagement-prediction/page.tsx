import { Metadata } from 'next';
import { SMEngagementPredictionComponent } from '@gitroom/frontend/components/dashboard/sm-engagement-prediction.component';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'Engagement Prediction - Aram Analytics',
        description: 'Predict your social media engagement before you post with AI analytics.',
    };
}

export default async function SMEngagementPredictionPage() {
    return <SMEngagementPredictionComponent />;
}
