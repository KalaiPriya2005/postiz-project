export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { PlatformAnalytics } from '@gitroom/frontend/components/platform-analytics/platform.analytics';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
export const metadata: Metadata = {
  title: `Channel Analytics`,
  description: 'Detailed channel performance and platform analytics.',
};
export default async function Index() {
  return <PlatformAnalytics />;
}
