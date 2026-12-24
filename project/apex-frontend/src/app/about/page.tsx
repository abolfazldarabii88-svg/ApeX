import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24">
      <p className="mb-4 text-sm font-medium text-[var(--accent-apex)]">Atelier</p>
      <h1 className="mb-8 text-5xl">Built for the long lap.</h1>

      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <p className="text-[var(--text-secondary)]">
            APEX is an independent motoring atelier exploring the intersection of performance engineering, sculptural design and modern automotive culture. The machines in this collection are fictional concepts created for this interactive portfolio experience.
          </p>
          <p className="mt-4 text-[var(--text-secondary)]">
            Every vehicle, specification and listed price is illustrative. APEX is a visual concept store, not a dealership and does not accept real orders.
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-xl">Our rules</h2>
          <ul className="space-y-3 text-[var(--text-secondary)]">
            <li>We make concept specifications easy to explore.</li>
            <li>We use a consistent visual language across every machine.</li>
            <li>We keep every interaction purposeful.</li>
            <li>We treat the interface as part of the driving experience.</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link
          href="/cars"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          Explore the machines
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-8 py-4 text-sm font-semibold"
        >
          Contact the workshop
        </Link>
      </div>
    </div>
  );
}