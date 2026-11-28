import type { CollectionEntry } from "astro:content";
import { slugifyStr } from "./slugify";
import tagLabel from "./tagLabel";

export interface TagGroup {
  name: string;
  tags: { tag: string; label: string; count: number }[];
}

/* 内页标签分组：按标签语义归类，不改动 frontmatter 与 /tags/<slug>/ 路由。
   分组依据来自站点真实标签分布（docs / release / FAQ / 前端框架 / CMS 等）。 */
const groups: { name: string; match: (tag: string) => boolean }[] = [
  {
    name: "站点与文档",
    match: tag =>
      [
        "docs",
        "faq",
        "release",
        "configuration",
        "color-schemes",
        "blog",
        "others",
        "tags",
      ].includes(tag),
  },
  {
    name: "前端技术",
    match: tag =>
      [
        "typescript",
        "javascript",
        "reactjs",
        "nextjs",
        "astro",
        "astro-paper",
        "tailwindcss",
        "contextapi",
        "styled-components",
      ].includes(tag),
  },
  {
    name: "工具与平台",
    match: () => true,
  },
];

export default function groupTags(
  posts: CollectionEntry<"blog">[]
): TagGroup[] {
  const counts = new Map<string, number>();
  posts.forEach(post => {
    (post.data.tags ?? []).forEach(raw => {
      const tag = slugifyStr(raw);
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    });
  });

  const result = groups.map(({ name, match }) => ({
    name,
    tags: [] as TagGroup["tags"],
  }));

  Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .forEach(([tag, count]) => {
      const index = groups.findIndex(group => group.match(tag));
      result[index === -1 ? result.length - 1 : index].tags.push({
        tag,
        label: tagLabel(tag),
        count,
      });
    });

  return result.filter(group => group.tags.length > 0);
}
