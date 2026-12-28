import type { Metadata } from "next";

import StocksApp from "@/components/products/StocksApp";

export const metadata: Metadata = { title: "Sadesk Stocks & Équipements | Sphorix France", robots: { index: false, follow: false } };

export default function StocksPage() {
  return <div className="sd-product"><StocksApp /></div>;
}
