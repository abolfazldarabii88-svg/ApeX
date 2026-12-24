import { notFound } from "next/navigation";
import { demoCars } from "@/lib/demo-cars";
import { CarDetailView } from "@/components/CarDetailView";

export const instant = false;

export default async function CarPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ color?: string }>;
}) {
  const { slug } = await params;
  const { color } = await searchParams;
  const car = demoCars.find((item) => item.slug === slug);

  if (!car) notFound();

  return <CarDetailView car={car} initialColor={color} />;
}