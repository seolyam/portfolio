import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getSelectedProjects } from "@/lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const workEntries: MetadataRoute.Sitemap = getSelectedProjects().map((project) => ({
    url: `${site.url}/work/${project.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    ...workEntries,
    { url: `${site.url}/ask`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
