"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, CarFront, ChartNoAxesCombined, FileText, LogOut, Plus, Settings2, Trash2 } from "lucide-react";

type AdminProduct = { id: string; name: string; price: string; category: string; description: string; status: "Published" | "Draft"; stock: string };
type SiteContent = { heroTitle: string; heroSubtitle: string; cta: string };
type SiteSettings = { siteName: string; contactEmail: string; accent: string; currency: string };
const initialProducts: AdminProduct[] = [
  { id: "p1", name: "Velocity GT — Studio Edition", price: "189000", category: "Concept cars", description: "Aero-focused grand tourer concept.", status: "Published", stock: "1" },
  { id: "p2", name: "Veloce 911 RS", price: "245000", category: "Track series", description: "Rear-engine track-focused concept.", status: "Published", stock: "2" },
  { id: "p3", name: "Carbon RS", price: "312000", category: "Carbon series", description: "Lightweight carbon monocoque concept.", status: "Published", stock: "1" },
];
const initialContent: SiteContent = { heroTitle: "Objects that move before you do.", heroSubtitle: "A living collection of performance, form and obsession.", cta: "Explore the machines" };
const initialSettings: SiteSettings = { siteName: "APEX Atelier", contactEmail: "studio@apex.example", accent: "#2f6bff", currency: "USD" };
const tabs = [
  { id: "overview", label: "Overview", icon: ChartNoAxesCombined },
  { id: "products", label: "Products", icon: CarFront },
  { id: "content", label: "Content", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings2 },
];

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [draft, setDraft] = useState({ name: "", price: "", category: "Concept cars", description: "", stock: "1" });
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/admin/session", { cache: "no-store" });
        const data = await response.json() as { authenticated?: boolean };
        if (cancelled) return;
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          try { setProducts(JSON.parse(localStorage.getItem("apex_admin_products") || "null") || initialProducts); } catch { setProducts(initialProducts); }
          try { setContent({ ...initialContent, ...JSON.parse(localStorage.getItem("apex_admin_content") || "{}") }); } catch { setContent(initialContent); }
          try { setSettings({ ...initialSettings, ...JSON.parse(localStorage.getItem("apex_admin_settings") || "{}") }); } catch { setSettings(initialSettings); }
        }
      } catch { if (!cancelled) setAuthenticated(false); }
      finally { if (!cancelled) setChecking(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => ({ count: products.length, published: products.filter(p => p.status === "Published").length, inventory: products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0), value: products.reduce((sum, p) => sum + (Number(p.price) || 0), 0) }), [products]);

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      if (!response.ok) throw new Error("Those credentials did not match.");
      setAuthenticated(true); setUsername(""); setPassword("");
      setProducts(JSON.parse(localStorage.getItem("apex_admin_products") || "null") || initialProducts);
      setContent({ ...initialContent, ...JSON.parse(localStorage.getItem("apex_admin_content") || "{}") });
      setSettings({ ...initialSettings, ...JSON.parse(localStorage.getItem("apex_admin_settings") || "{}") });
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setBusy(false); }
  };
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); setAuthenticated(false); setTab("overview"); };
  const persistProducts = (next: AdminProduct[]) => { setProducts(next); localStorage.setItem("apex_admin_products", JSON.stringify(next)); window.dispatchEvent(new Event("apex-demo-products-updated")); };
  const addProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!draft.name.trim() || !draft.price.trim()) return;
    persistProducts([{ ...draft, id: crypto.randomUUID(), status: "Published" }, ...products]);
    setDraft({ name: "", price: "", category: "Concept cars", description: "", stock: "1" }); setNotice("Product added to the demo catalog.");
  };
  const saveContent = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); localStorage.setItem("apex_admin_content", JSON.stringify(content)); window.dispatchEvent(new Event("apex-demo-content-updated")); setNotice("Homepage content saved in this browser."); };
  const saveSettings = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); localStorage.setItem("apex_admin_settings", JSON.stringify(settings)); window.dispatchEvent(new Event("apex-demo-settings-updated")); setNotice("Settings saved in this browser."); };

  if (checking) return <div className="mx-auto max-w-6xl px-6 py-32 text-white/50">Opening control room…</div>;
  if (!authenticated) return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-6 py-20">
      <p className="mb-4 text-xs uppercase tracking-[.32em] text-[var(--accent-neon)]">APEX / Private access</p><h1 className="mb-8 text-6xl">Control<br/>room.</h1>
      <form onSubmit={login} className="liquid-glass flex flex-col gap-4 rounded-[2rem] p-7">
        <label className="text-xs uppercase tracking-widest text-white/55">Username<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base normal-case tracking-normal text-white outline-none focus:border-white/35" /></label>
        <label className="text-xs uppercase tracking-widest text-white/55">Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base normal-case tracking-normal text-white outline-none focus:border-white/35" /></label>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button disabled={busy} className="mt-2 rounded-full bg-[var(--accent-apex)] px-6 py-4 text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50">{busy ? "Authenticating…" : "Enter the atelier ↗"}</button>
      </form>
      <p className="mt-5 text-xs leading-6 text-white/35">Demo control panel. Changes are saved locally in this browser and do not update a live store.</p>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-8 md:px-10 lg:grid-cols-[230px_1fr]">
      <aside className="liquid-glass h-fit rounded-[1.8rem] p-4 lg:sticky lg:top-24">
        <div className="border-b border-white/10 px-3 pb-5"><p className="text-lg font-bold tracking-[.2em]">APEX</p><p className="mt-1 text-[9px] uppercase tracking-[.28em] text-white/35">Atelier / CMS</p></div>
        <nav className="mt-4 space-y-1">{tabs.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setTab(item.id); setNotice(""); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-all ${tab === item.id ? "bg-white text-black" : "text-white/55 hover:bg-white/8 hover:text-white"}`}><Icon size={16}/>{item.label}</button>; })}</nav>
        <button onClick={logout} className="mt-8 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-300 transition-colors hover:bg-red-400/10"><LogOut size={16}/> Sign out</button>
      </aside>
      <main className="min-w-0 space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-3 text-[10px] uppercase tracking-[.32em] text-[var(--accent-neon)]">APEX / Management</p><h1 className="text-5xl md:text-7xl">{tabs.find(t => t.id === tab)?.label}.</h1></div><div className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/45"><Activity className="mr-2 inline" size={13}/> Demo mode · Local data</div></header>
        {notice && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}
        {tab === "overview" && <section className="space-y-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{ label: "Total listings", value: stats.count, hint: "Catalog entries" }, { label: "Published", value: stats.published, hint: "Visible demo items" }, { label: "Inventory units", value: stats.inventory, hint: "Illustrative stock" }, { label: "Catalog value", value: `$${stats.value.toLocaleString("en-US")}`, hint: "Not actual revenue" }].map(s => <article key={s.label} className="liquid-glass rounded-[1.6rem] p-6"><p className="text-xs text-white/45">{s.label}</p><p className="mt-4 text-4xl font-semibold tracking-tight">{s.value}</p><p className="mt-2 text-[10px] uppercase tracking-widest text-white/30">{s.hint}</p></article>)}</div><div className="liquid-glass rounded-[1.8rem] p-6 md:p-8"><p className="text-xs uppercase tracking-[.25em] text-white/40">Activity snapshot</p><h2 className="mt-4 text-3xl">A curated demo, not a live transaction system.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">The numbers on this screen are calculated from the products you manage here. There are no real orders, payments, customer records or revenue events connected to this portfolio project.</p><button onClick={() => setTab("products")} className="mt-6 rounded-full bg-white px-6 py-3 text-xs font-bold text-black transition-transform hover:-translate-y-1">Manage catalog ↗</button></div></section>}
        {tab === "products" && <section className="space-y-6"><form onSubmit={addProduct} className="liquid-glass grid gap-3 rounded-[1.8rem] p-5 md:grid-cols-2 md:p-7"><div className="md:col-span-2"><p className="text-xs uppercase tracking-[.25em] text-white/40">New listing</p><h2 className="mt-2 text-3xl">Add a machine or object.</h2></div><input value={draft.name} onChange={e => setDraft({...draft,name:e.target.value})} required placeholder="Product name" className="admin-field"/><input value={draft.price} onChange={e => setDraft({...draft,price:e.target.value})} required type="number" min="0" placeholder="Price (USD)" className="admin-field"/><input value={draft.category} onChange={e => setDraft({...draft,category:e.target.value})} placeholder="Category" className="admin-field"/><input value={draft.stock} onChange={e => setDraft({...draft,stock:e.target.value})} type="number" min="0" placeholder="Demo inventory" className="admin-field"/><textarea value={draft.description} onChange={e => setDraft({...draft,description:e.target.value})} placeholder="Short description" rows={3} className="admin-field md:col-span-2"/><button className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent-apex)] px-6 py-4 text-sm font-bold text-white md:col-span-2"><Plus size={16}/> Add to demo catalog</button></form><div className="space-y-3">{products.map(product => <article key={product.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.025] p-5"><div className="min-w-0"><p className="font-semibold">{product.name}</p><p className="mt-1 text-xs text-white/40">{product.category} · ${Number(product.price).toLocaleString("en-US")} · {product.stock} units · {product.status}</p><p className="mt-2 text-sm text-white/55">{product.description}</p></div><button aria-label={`Delete ${product.name}`} onClick={() => persistProducts(products.filter(p => p.id !== product.id))} className="rounded-full border border-red-300/15 p-3 text-red-300 transition-colors hover:bg-red-400/10"><Trash2 size={16}/></button></article>)}</div></section>}
        {tab === "content" && <form onSubmit={saveContent} className="liquid-glass space-y-5 rounded-[1.8rem] p-6 md:p-8"><div><p className="text-xs uppercase tracking-[.25em] text-white/40">Homepage editor</p><h2 className="mt-3 text-4xl">Set the first impression.</h2></div><label className="admin-label">Hero headline<input value={content.heroTitle} onChange={e => setContent({...content,heroTitle:e.target.value})} className="admin-field"/></label><label className="admin-label">Hero description<textarea rows={3} value={content.heroSubtitle} onChange={e => setContent({...content,heroSubtitle:e.target.value})} className="admin-field"/></label><label className="admin-label">Primary button label<input value={content.cta} onChange={e => setContent({...content,cta:e.target.value})} className="admin-field"/></label><button className="rounded-full bg-[var(--accent-apex)] px-7 py-4 text-sm font-bold text-white">Save homepage content</button></form>}
        {tab === "settings" && <form onSubmit={saveSettings} className="liquid-glass space-y-5 rounded-[1.8rem] p-6 md:p-8"><div><p className="text-xs uppercase tracking-[.25em] text-white/40">Brand configuration</p><h2 className="mt-3 text-4xl">Tune the atelier.</h2></div><label className="admin-label">Site name<input value={settings.siteName} onChange={e => setSettings({...settings,siteName:e.target.value})} className="admin-field"/></label><label className="admin-label">Contact email<input type="email" value={settings.contactEmail} onChange={e => setSettings({...settings,contactEmail:e.target.value})} className="admin-field"/></label><label className="admin-label">Currency<select value={settings.currency} onChange={e => setSettings({...settings,currency:e.target.value})} className="admin-field"><option>USD</option><option>EUR</option><option>GBP</option></select></label><label className="admin-label">Accent color<div className="flex gap-3"><input type="color" value={settings.accent} onChange={e => setSettings({...settings,accent:e.target.value})} className="h-12 w-16 rounded-lg border border-white/10 bg-transparent"/><span className="self-center font-mono text-sm text-white/50">{settings.accent}</span></div></label><button className="rounded-full bg-[var(--accent-apex)] px-7 py-4 text-sm font-bold text-white">Save settings</button></form>}
      </main>
    </div>
  );
}
