export type StoredDemoProduct = { id: string; name: string; price: string; category: string; description: string; status: "Published" | "Draft"; stock: string };

export function readDemoProducts(): StoredDemoProduct[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("apex_admin_products") || "[]") as StoredDemoProduct[]; } catch { return []; }
}

export function subscribeDemoProducts(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("apex-demo-products-updated", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("apex-demo-products-updated", callback); };
}

export function getDemoProductsSnapshot() { return typeof window === "undefined" ? "[]" : localStorage.getItem("apex_admin_products") || "[]"; }

export function subscribeDemoContent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("apex-demo-content-updated", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("apex-demo-content-updated", callback); };
}

export function getDemoContentSnapshot() { return typeof window === "undefined" ? "{}" : localStorage.getItem("apex_admin_content") || "{}"; }
