"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import bistroImg from "@/public/images/bistro.png";

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "project", label: "Projects" },
  { key: "research", label: "Research" },
];

const DESCRIPTION_CHAR_LIMIT = 120;

/**
 * Truncates long descriptions cleanly at a word boundary so cards stay compact and uniform.
 */
function truncateDescription(text, maxLength = DESCRIPTION_CHAR_LIMIT) {
  if (!text) return "";
  const cleaned = text.trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

function ProjectSkeletonCard() {
  return (
    <div className="bg-white dark:bg-red-900/10 border border-gray-200 dark:border-white/10 rounded-xl shadow-lg overflow-hidden animate-pulse">
      <div className="w-full h-52 bg-gray-200 dark:bg-gray-800" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded-full" />
        <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-800 rounded" />
        <div className="space-y-2">
          <div className="h-3.5 w-full bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="h-3.5 w-5/6 bg-gray-200 dark:bg-gray-800 rounded" />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Projects & Research grid supporting category filter tabs,
 * description truncation, skeleton loaders, and cached fetches.
 */
export default function ProjectsGrid({
  limit,
  showViewAll = false,
  sectionClassName = "px-6 md:px-10 py-16",
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const cacheRef = useRef({});

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      // On the full page (no limit), fetching "all" once lets us filter in memory instantly
      const fetchKey = limit ? activeCategory : "all";

      if (cacheRef.current[fetchKey]) {
        setItems(cacheRef.current[fetchKey]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (limit) params.set("limit", String(limit));
        if (limit && activeCategory !== "all") params.set("category", activeCategory);

        const queryStr = params.toString();
        const url = queryStr ? `/api/projects?${queryStr}` : "/api/projects";
        const res = await fetch(url);
        const data = await res.json();
        const normalized = Array.isArray(data) ? data : data.projects || [];

        cacheRef.current[fetchKey] = normalized;
        if (!cancelled) {
          setItems(normalized);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
        if (!cancelled) {
          setItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProjects();
    return () => {
      cancelled = true;
    };
  }, [activeCategory, limit]);

  const visibleProjects = useMemo(() => {
    if (limit || activeCategory === "all") return items;
    return items.filter(
      (item) => item.category?.toLowerCase() === activeCategory
    );
  }, [items, activeCategory, limit]);

  const counts = useMemo(() => {
    if (limit) return null;
    return {
      all: items.length,
      project: items.filter((i) => i.category?.toLowerCase() === "project").length,
      research: items.filter((i) => i.category?.toLowerCase() === "research").length,
    };
  }, [items, limit]);

  return (
    <div id="projects" className={sectionClassName}>
      <h2 className="text-4xl font-bold mb-6 text-center text-gray-900 dark:text-white">
        My Projects &amp; Research
      </h2>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter projects and research"
        className="flex flex-wrap justify-center gap-3 mb-10"
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition cursor-pointer border ${
                isActive
                  ? "bg-red-600 text-white border-red-600 shadow-sm"
                  : "bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-300 border-gray-300 dark:border-white/10 hover:border-red-600/60 hover:text-red-600 dark:hover:text-red-400"
              }`}
            >
              {cat.label}
              {counts ? ` (${counts[cat.key]})` : ""}
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {Array.from({ length: limit || 6 }).map((_, idx) => (
            <ProjectSkeletonCard key={idx} />
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <p className="text-center py-12 text-gray-600 dark:text-gray-400">
          No items found in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {visibleProjects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="flex flex-col bg-white dark:bg-red-900/15 border border-gray-200 dark:border-white/10 rounded-xl shadow-lg overflow-hidden hover:scale-[1.03] transition transform duration-300"
            >
              <div className="w-full h-52 relative shrink-0">
                <Image
                  src={project.img?.trim() || bistroImg}
                  alt={project.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                  quality={65}
                />
              </div>

              <div className="p-5 flex flex-col flex-1">
                {project.category && (
                  <span className="self-start mb-2 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide rounded-full bg-red-100 dark:bg-red-600/20 text-red-700 dark:text-red-400">
                    {project.category}
                  </span>
                )}
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white line-clamp-2">
                  {project.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-4">
                  {truncateDescription(project.description)}
                </p>
                <span className="mt-auto text-xs font-medium text-red-600 dark:text-red-400">
                  Read more &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showViewAll && (
        <div className="flex justify-center mt-16">
          <Link
            href="/projects"
            className="px-6 py-2 bg-red-600 text-white hover:bg-gray-900 dark:hover:bg-black border border-transparent hover:border-gray-900 dark:hover:border-white rounded-full transition"
          >
            View all Projects and Research
          </Link>
        </div>
      )}
    </div>
  );
}
