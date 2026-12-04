import type { Metadata } from "next";
import { SponsorsClient } from "@/components/sponsors/SponsorsClient";

export const metadata: Metadata = {
  title: "Sponsors",
  description:
    "Explore the brands, institutions, and innovation partners powering Global Entrepreneurship Summit 2027.",
};

export default function SponsorsPage() {
  return <SponsorsClient />;
}
