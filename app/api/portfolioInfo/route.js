// MongoDB implementation kept for reference during the migration.
// import { connectionStr } from "@/app/database/dbconnect";
// import { Portfolio } from "@/app/database/models/Portfolio";
// import mongoose from "mongoose";
import { supabaseRest } from "@/app/database/supabaseRest";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const infoRows = await supabaseRest(
      "ashibullah_info?select=id&order=created_at.asc&limit=1"
    );

    if (!infoRows[0]) {
      return NextResponse.json(null);
    }

    const tabs = await supabaseRest(
      `ashibullah_info_tabs?select=name,slug,content,sort_order&info_id=eq.${infoRows[0].id}&order=sort_order.asc,id.asc`
    );

    return NextResponse.json({ tabs });
  } catch (error) {
    console.error("Error fetching portfolio info from Supabase:", error);
    return NextResponse.json(
      { error: "Failed to load portfolio information" },
      { status: 500 }
    );
  }
}
