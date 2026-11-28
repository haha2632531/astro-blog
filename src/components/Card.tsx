import { slugifyStr } from "@utils/slugify";
import Datetime from "./Datetime";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: CollectionEntry<"blog">["data"];
  secHeading?: boolean;
}

export default function Card({ href, frontmatter, secHeading = true }: Props) {
  const { title, pubDatetime, modDatetime, description } = frontmatter;
  const Heading = secHeading ? "h2" : "h3";

  return (
    <li className="search-result">
      <a href={href} className="search-result-link">
        <Heading style={{ viewTransitionName: slugifyStr(title) }}>
          {title}
        </Heading>
        <Datetime pubDatetime={pubDatetime} modDatetime={modDatetime} />
        {description && <p className="search-result-desc">{description}</p>}
      </a>
    </li>
  );
}
