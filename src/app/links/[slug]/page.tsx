import { BrandPublicLandingView } from "@/components/brands/BrandPublicLandingView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: `${slug.toUpperCase()} — Official Brand Links & Care | MLAHFNA OS`,
    description: `Official offline-ready contact card, authenticity guarantee, and customer support for ${slug}.`,
  };
}

export default async function BrandPublicLinksPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BrandPublicLandingView slug={slug} />;
}
