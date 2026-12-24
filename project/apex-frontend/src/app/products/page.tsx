import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];

export const instant = false;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; q?: string; limited?: string }>;
}) {
  const params = await searchParams;
  if (!isSupabaseConfigured) redirect("/cars");
  let query = supabase.from("products").select("*").eq("status", "active");

  if (params.category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .single();
    if (cat) query = query.eq("category_id", (cat as { id: string }).id);
  }
  if (params.brand) {
    const { data: br } = await supabase
      .from("brands")
      .select("id")
      .eq("slug", params.brand)
      .single();
    if (br) query = query.eq("brand_id", (br as { id: string }).id);
  }
  if (params.limited === "true") {
    query = query.eq("is_limited_edition", true);
  }
  if (params.q) {
    query = query.ilike("name", `%${params.q}%`);
  }

  let products: Product[] = [];
  let loadError: string | null = null;

  try {
    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;
    products = (data ?? []) as Product[];
  } catch {
    loadError = "Catalog temporarily unavailable";
  }

  const typedProducts = products;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-12">
        <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Catalog</p>
        <h1>{params.limited === "true" ? "Limited editions" : "All objects"}</h1>
        <p className="mt-2 text-[var(--text-secondary)]">
          {loadError ?? `${typedProducts.length} pieces available`}
        </p>
        {loadError && (
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Configure a valid Supabase project in `.env.local` to load the catalog.
          </p>
        )}
        <form method="get" className="mt-6 flex flex-wrap gap-3">
          {params.category && <input type="hidden" name="category" value={params.category} />}
          {params.brand && <input type="hidden" name="brand" value={params.brand} />}
          {params.limited === "true" && <input type="hidden" name="limited" value="true" />}
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search objects"
            className="min-w-64 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-[var(--accent-apex)] px-6 py-3 text-sm font-semibold text-white"
          >
            Search
          </button>
          <Link
            href="/products"
            className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm font-semibold"
          >
            Clear
          </Link>
        </form>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(typedProducts).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}