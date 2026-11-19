import { BrandPublicLandingView } from "@/components/brands/BrandPublicLandingView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: `${slug.toUpperCase()} — Official Brand Card & Care | MLAHFNA OS`,
    description: `Official offline-ready contact card, authenticity guarantee, and customer support for ${slug}.`,
  };
}

export default async function BrandPublicLandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ src?: string }>;
}) {
  const { slug } = await params;
  const { src } = await searchParams;
  return <BrandPublicLandingView slug={slug} sourceTag={src ?? "pkg_qr"} />;
}
