export type DemoCarColor = {
  name: string;
  hex: string;
};

export type DemoCar = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  tagline: string;
  colors: DemoCarColor[];
  specs: { label: string; value: string }[];
  accent: string;
};

export const demoCars: DemoCar[] = [
  {
    id: "apex-velocity-gt",
    slug: "apex-velocity-gt",
    name: "Apex Velocity GT",
    brand: "APEX Atelier",
    price: 189000,
    tagline: "Low, wide, and tuned for the long lap.",
    colors: [
      { name: "Cerulean", hex: "#2f6bff" },
      { name: "Neon Pink", hex: "#ff2e88" },
      { name: "Titanium", hex: "#c8cad4" },
    ],
    specs: [
      { label: "Power", value: "640 hp" },
      { label: "0-100", value: "3.1s" },
      { label: "Top speed", value: "332 km/h" },
    ],
    accent: "#2f6bff",
  },
  {
    id: "veloce-911-rs",
    slug: "veloce-911-rs",
    name: "Veloce 911 RS",
    brand: "Veloce Motorsport",
    price: 245000,
    tagline: "A rear-engine silhouette with race-bred restraint.",
    colors: [
      { name: "Midnight", hex: "#111827" },
      { name: "Cerulean", hex: "#2f6bff" },
      { name: "Signal Red", hex: "#e11d48" },
    ],
    specs: [
      { label: "Power", value: "520 hp" },
      { label: "0-100", value: "3.4s" },
      { label: "Weight", value: "1,380 kg" },
    ],
    accent: "#7aa2ff",
  },
  {
    id: "carbon-rs",
    slug: "carbon-rs",
    name: "Carbon RS",
    brand: "Carbon Atelier",
    price: 312000,
    tagline: "Autoclave-cured surfaces, zero excess.",
    colors: [
      { name: "Carbon", hex: "#1f2937" },
      { name: "Cerulean", hex: "#2f6bff" },
      { name: "Neon Pink", hex: "#ff2e88" },
    ],
    specs: [
      { label: "Power", value: "700 hp" },
      { label: "0-100", value: "2.9s" },
      { label: "Drag", value: "0.29 Cd" },
    ],
    accent: "#ff2e88",
  },
  {
    id: "neon-gt",
    slug: "neon-gt",
    name: "Neon GT",
    brand: "Night Division",
    price: 178000,
    tagline: "Built for the city after dark.",
    colors: [
      { name: "Jetblack", hex: "#05070a" },
      { name: "Neon Pink", hex: "#ff2e88" },
      { name: "Electric Blue", hex: "#38bdf8" },
    ],
    specs: [
      { label: "Power", value: "580 hp" },
      { label: "Range", value: "420 km" },
      { label: "Charge", value: "18 min" },
    ],
    accent: "#ff2e88",
  },
  {
    id: "titan-f1",
    slug: "titan-f1",
    name: "Titan F1",
    brand: "Titan Works",
    price: 420000,
    tagline: "A single-seat study in titanium and air.",
    colors: [
      { name: "Titanium", hex: "#c8cad4" },
      { name: "Cerulean", hex: "#2f6bff" },
      { name: "Carbon", hex: "#1f2937" },
    ],
    specs: [
      { label: "Power", value: "820 hp" },
      { label: "0-100", value: "2.6s" },
      { label: "Downforce", value: "940 kg" },
    ],
    accent: "#c8cad4",
  },
];