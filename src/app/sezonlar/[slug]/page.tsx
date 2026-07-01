import { notFound } from "next/navigation";
import { getSeasonBySlug } from "@/lib/standings";
import { SeasonView } from "@/components/SeasonView";

export const dynamic = "force-dynamic";

export default async function SeasonDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const season = await getSeasonBySlug(slug);

  if (!season) notFound();

  return <SeasonView season={season} />;
}
