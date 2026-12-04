// MongoDB implementation kept for reference during the migration.
// import { connectionStr } from "@/app/database/dbconnect";
// import { Project } from "@/app/database/models/Projects";
// import mongoose from "mongoose";
import { supabaseRest } from "@/app/database/supabaseRest";
import { NextResponse } from "next/server";

const ALLOWED_CATEGORIES = new Set(["project", "research"]);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const limitParam = searchParams.get("limit");
    const categoryParam = searchParams.get("category")?.toLowerCase();

    const params = new URLSearchParams({
      select: "legacy_id,title,category,img,description,livelink,repolink,repo_link",
      order: "legacy_id.asc",
    });

    if (categoryParam && ALLOWED_CATEGORIES.has(categoryParam)) {
      params.set("category", `eq.${categoryParam}`);
    }

    const limit = limitParam ? Number(limitParam) : null;
    if (limit && !Number.isNaN(limit) && limit > 0) {
      params.set("limit", String(limit));
    }

    const rows = await supabaseRest(`projects?${params.toString()}`);
    const data = rows.map((project) => ({
      id: project.legacy_id,
      title: project.title,
      category: project.category,
      img: project.img || "",
      description: project.description || "",
      livelink: project.livelink || "",
      repolink: project.repolink || project.repo_link || "",
    }));

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Error fetching projects from Supabase:", error);
    return NextResponse.json({ error: "Failed to load projects" }, { status: 500 });
  }
}
