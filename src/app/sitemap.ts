import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { config } from "@/server/config";
import { stayApi } from "@/services/app/state/source";

const PAGES = ["/", "/rooms", "/reserve", "/around", "/location"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = config.SITE_URL;
  if (!base) return [];
  const { rooms } = await stayApi.find();
  return [...PAGES, ...rooms.map(({ slug }) => `/rooms/${slug}`)].map((path) => ({
    url: new URL(path, base).href,
    changeFrequency: "weekly",
  }));
}
