import { SwapDetail } from "@/components/swap/swap-detail";

export default async function SwapDetailPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;

  return <SwapDetail matchId={matchId} />;
}
