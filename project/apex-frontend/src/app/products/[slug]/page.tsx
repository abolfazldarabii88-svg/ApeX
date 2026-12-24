import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductActions } from "@/components/ProductActions";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];
type Variant = Database["public"]["Tables"]["product_variants"]["Row"];

export const instant = false;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSupabaseConfigured) notFound();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (productError || !product) notFound();

  const p = product as Product;

  let typedVariants: Variant[] = [];
  let primaryImageUrl: string | null = null;

  try {
    const { data: variants, error: variantsError } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", p.id)
      .eq("is_active", true);
    if (variantsError) throw variantsError;
    typedVariants = (variants ?? []) as Variant[];

    const { data: images, error: imagesError } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", p.id)
      .order("sort_order", { ascending: true });
    if (imagesError) throw imagesError;
    const typedImages = (images ?? []) as Database["public"]["Tables"]["product_images"]["Row"][];
    const primaryImage = typedImages.find((img) => img.is_primary) ?? typedImages[0];
    if (primaryImage) {
      primaryImageUrl = supabase.storage.from("product-images").getPublicUrl(primaryImage.storage_path).data.publicUrl;
    }
  } catch {
    // Optional media/variant data should not block the product page.
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <nav className="mb-8 text-sm text-[var(--text-secondary)]">
        <Link href="/products" className="hover:text-[var(--text-primary)]">
          Catalog
        </Link>
        <span className="mx-2">/</span>
        <span>{p.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--surface)]">
          {primaryImageUrl ? (
            <Image
              src={primaryImageUrl}
              alt={p.name}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--text-muted)]">
              {p.name}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            {p.sku}
          </p>
          <h1 className="mt-2">{p.name}</h1>
          <p className="mt-4 text-3xl font-semibold">
            ${p.base_price.toLocaleString()}
            {p.compare_at_price && (
              <span className="ml-3 text-lg text-[var(--text-muted)] line-through">
                ${p.compare_at_price.toLocaleString()}
              </span>
            )}
          </p>
          <p className="mt-6 text-[var(--text-secondary)]">{p.description}</p>

          <ProductActions product={p} variants={typedVariants} />

          {p.specifications && Object.keys(p.specifications as Record<string, unknown>).length > 0 && (
            <div className="mt-12 border-t border-[var(--border-subtle)] pt-8">
              <h3 className="mb-4 text-lg">Specifications</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                {Object.entries(p.specifications as Record<string, string>).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                      {k}
                    </dt>
                    <dd className="mt-1 text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}