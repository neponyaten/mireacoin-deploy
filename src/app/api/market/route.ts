import { marketCatalog } from "@/lib/market/catalog";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ items: marketCatalog });
}
