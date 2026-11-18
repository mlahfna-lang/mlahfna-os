import { BrandStandaloneWorkspace } from "@/components/brands/BrandStandaloneWorkspace";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brandSlug: string }>;
}) {
  const { brandSlug } = await params;
  return {
    title: `${brandSlug.toUpperCase()} — Brand Workspace | MLAHFNA OS`,
    description: `Dedicated isolated workspace, catalog, OMPIC legal vault, and CRM order capture for ${brandSlug}.`,
  };
}

export default async function BrandDynamicPage({
  params,
}: {
  params: Promise<{ brandSlug: string }>;
}) {
  const { brandSlug } = await params;
  return <BrandStandaloneWorkspace brandSlug={brandSlug} />;
}
