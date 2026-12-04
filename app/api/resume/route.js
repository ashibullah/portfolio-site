// MongoDB implementation kept for reference during the migration.
// import { connectionStr } from "@/app/database/dbconnect";
// import { Resume } from "@/app/database/models/Resume";
// import mongoose from "mongoose";
import { supabaseRest } from "@/app/database/supabaseRest";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const rows = await supabaseRest(
      "resume?select=download_link&order=created_at.asc&limit=1"
    );

    if (!rows[0]) {
      return NextResponse.json(null);
    }

    return NextResponse.json({
      downloadLink: rows[0].download_link || "",
    });
  } catch (error) {
    console.error("Error fetching resume from Supabase:", error);
    return NextResponse.json(
      { error: "Failed to load resume" },
      { status: 500 }
    );
  }
}
