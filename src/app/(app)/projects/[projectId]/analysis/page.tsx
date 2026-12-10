import { AnalysisWorkspace } from '@/modules/analysis';
import { isMockEnabled } from '@/shared/mock-mode';

export default async function ProjectAnalysisPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const mockMode = isMockEnabled('analysis');

  return <AnalysisWorkspace projectId={projectId} mockMode={mockMode} />;
}
