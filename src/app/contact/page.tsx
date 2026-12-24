"use client";

import { useState } from "react";

const field = "w-full rounded-3xl border border-white/20 bg-white/5 px-6 py-4 backdrop-blur-2xl";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div dir="ltr" className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2">
      <h1>Talk<br />to <span className="text-[#ff2434]">us.</span></h1>
      {sent ? (
        <div className="raised p-10" role="status">
          <h2 className="text-3xl">Message received</h2>
          <p className="mt-4 text-white/60">This is a demo, so no email was sent.</p>
          <button onClick={() => setSent(false)} className="mt-6 rounded-full border border-white/25 px-6 py-2">Write another</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <input required aria-label="Name" placeholder="Name" className={field} />
          <input required type="email" aria-label="Email" placeholder="Email" className={field} />
          <textarea required rows={5} aria-label="Message" placeholder="Message" className={field} />
          <button className="rounded-full bg-[#ee1622] px-10 py-4 font-semibold">Send message</button>
        </form>
      )}
    </div>
  );
}
