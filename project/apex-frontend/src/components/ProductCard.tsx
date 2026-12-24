import Link from "next/link";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="raised group overflow-hidden transition-transform hover:-translate-y-1">
      <Link href={`/products/${product.slug}`}>
        <div className="aspect-[4/3] w-full bg-[var(--surface)]">
          <div className="flex h-full items-center justify-center text-[var(--text-muted)]">
            <span className="text-xs">{product.sku}</span>
          </div>
        </div>
        <div className="p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
            {product.sku}
          </p>
          <h3 className="mt-2 text-xl">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">
            {product.short_description}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-lg font-semibold">
              ${product.base_price.toLocaleString()}
            </span>
            <span className="text-sm text-[var(--accent-apex)]">View →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}