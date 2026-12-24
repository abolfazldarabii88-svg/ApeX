import Link from "next/link";

export default function AboutPage() {
  return (
    <div dir="ltr" className="mx-auto max-w-7xl px-6 py-24">
      <h1>More than<br /><span className="text-[#ff2434]">a store.</span></h1>
      <div className="mt-24 grid gap-10 md:grid-cols-12">
        <p className="text-2xl text-white/70 md:col-span-5 md:col-start-7">APEX is a concept showroom for people who notice panel gaps, paint depth and the sound of a cold start.</p>
      </div>
      <div className="mt-32 grid gap-8 md:grid-cols-3">
        {[["Choose", "Swipe through the cars and find your shape."], ["Paint", "Try each colour under studio light."], ["Reserve", "Place a demo reservation. Nothing is charged."]].map(([t, d]) => (
          <div key={t} className="raised p-8"><h2 className="text-3xl">{t}</h2><p className="mt-4 text-white/60">{d}</p></div>
        ))}
      </div>
      <Link href="/cars" className="mt-16 inline-block rounded-full bg-[#ee1622] px-8 py-4 font-semibold">See the cars ›</Link>
    </div>
  );
}
