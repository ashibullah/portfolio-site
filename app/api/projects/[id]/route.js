// MongoDB implementation kept for reference during the migration.
// import { connectionStr } from "@/app/database/dbconnect";
// import { Project } from "@/app/database/models/Projects";
// import mongoose from "mongoose";
import { supabaseRest } from "@/app/database/supabaseRest";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { pathname } = new URL(request.url);
    const idStr = pathname.split("/").pop();
    const id = Number(idStr);

    if (Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
    }

    const rows = await supabaseRest(
      `projects?select=legacy_id,title,category,img,description,livelink,repolink,repo_link&legacy_id=eq.${id}&limit=1`
    );

    const project = rows[0];

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: project.legacy_id,
      title: project.title,
      category: project.category,
      img: project.img || "",
      description: project.description || "",
      livelink: project.livelink || "",
      repolink: project.repolink || project.repo_link || "",
    });
  } catch (error) {
    console.error("Error fetching project from Supabase:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
