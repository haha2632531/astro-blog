import Fuse from "fuse.js";
import { useEffect, useRef, useState, useMemo } from "react";
import Card from "@components/Card";
import type { CollectionEntry } from "astro:content";

export type SearchItem = {
  title: string;
  description: string;
  data: CollectionEntry<"blog">["data"];
  slug: string;
};

export type Suggestion = {
  label: string;
  href: string;
};

interface Props {
  searchList: SearchItem[];
  popularTags?: Suggestion[];
  recentPosts?: Suggestion[];
}

interface SearchResult {
  item: SearchItem;
  refIndex: number;
}

export default function SearchBar({
  searchList,
  popularTags = [],
  recentPosts = [],
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputVal, setInputVal] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(
    null
  );

  const handleChange = (e: React.FormEvent<HTMLInputElement>) => {
    setInputVal(e.currentTarget.value);
  };

  const fuse = useMemo(
    () =>
      new Fuse(searchList, {
        keys: ["title", "description"],
        includeMatches: true,
        minMatchCharLength: 2,
        threshold: 0.5,
      }),
    [searchList]
  );

  useEffect(() => {
    const searchUrl = new URLSearchParams(window.location.search);
    const searchStr = searchUrl.get("q");
    if (searchStr) setInputVal(searchStr);
    setTimeout(function () {
      if (inputRef.current) {
        inputRef.current.selectionStart = inputRef.current.selectionEnd =
          searchStr?.length || 0;
      }
    }, 50);
  }, []);

  useEffect(() => {
    let inputResult = inputVal.length > 1 ? fuse.search(inputVal) : [];
    setSearchResults(inputResult);
    if (inputVal.length > 0) {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set("q", inputVal);
      const newRelativePathQuery =
        window.location.pathname + "?" + searchParams.toString();
      history.replaceState(history.state, "", newRelativePathQuery);
    } else {
      history.replaceState(history.state, "", window.location.pathname);
    }
  }, [inputVal]);

  const isIdle = inputVal.length <= 1;
  const hasNoResult = !isIdle && (searchResults?.length ?? 0) === 0;

  return (
    <div className="search-shell">
      <label className="search-label">
        <span className="search-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg">
            <path d="M19.023 16.977a35.13 35.13 0 0 1-1.367-1.384c-.372-.378-.596-.653-.596-.653l-2.8-1.337A6.962 6.962 0 0 0 16 9c0-3.859-3.14-7-7-7S2 5.141 2 9s3.14 7 7 7c1.763 0 3.37-.66 4.603-1.739l1.337 2.8s.275.224.653.596c.387.363.896.854 1.384 1.367l1.358 1.392.604.646 2.121-2.121-.646-.604c-.379-.372-.885-.866-1.391-1.36zM9 14c-2.757 0-5-2.243-5-5s2.243-5 5-5 5 2.243 5 5-2.243 5-5 5z"></path>
          </svg>
        </span>
        <span className="sr-only">搜索</span>
        <input
          className="search-input"
          placeholder="搜索文章、标签或关键词..."
          type="text"
          name="search"
          value={inputVal}
          onChange={handleChange}
          autoComplete="off"
          ref={inputRef}
        />
      </label>

      {isIdle && (
        <div className="search-idle">
          {popularTags.length > 0 && (
            <div className="search-block">
              <h2>热门标签</h2>
              <div className="search-tags">
                {popularTags.map(item => (
                  <a key={item.href} href={item.href}>
                    #{item.label}
                  </a>
                ))}
              </div>
            </div>
          )}
          {recentPosts.length > 0 && (
            <div className="search-block">
              <h2>最近文章</h2>
              <ul className="search-suggestions">
                {recentPosts.map(item => (
                  <li key={item.href}>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!isIdle && !hasNoResult && (
        <div className="search-results">
          <p className="search-count">
            找到 {searchResults?.length ?? 0} 条与「{inputVal}」相关的结果
          </p>
          <ul>
            {searchResults?.map(({ item, refIndex }) => (
              <Card
                href={`/posts/${item.slug}/`}
                frontmatter={item.data}
                key={`${refIndex}-${item.slug}`}
              />
            ))}
          </ul>
        </div>
      )}

      {hasNoResult && (
        <div className="search-empty">
          <p>没有找到相关内容。</p>
          <p>
            <a href="/tags/">换个关键词，或去看看标签</a>
          </p>
        </div>
      )}
    </div>
  );
}
