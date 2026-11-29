import { connectionStr } from "@/app/database/dbconnect";
import { Project } from "@/app/database/models/Projects";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

const ALLOWED_CATEGORIES = new Set(["project", "research"]);

export async function GET(req) {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(connectionStr);
        }

        const { searchParams } = new URL(req.url);
        const limitParam = searchParams.get("limit");
        const categoryParam = searchParams.get("category")?.toLowerCase();

        const query =
            categoryParam && ALLOWED_CATEGORIES.has(categoryParam)
                ? { category: categoryParam }
                : {};

        const limit = limitParam ? Number(limitParam) : null;

        let dbQuery = Project.find(query)
            .select("id title category img description livelink repolink")
            .lean();

        if (limit && !Number.isNaN(limit) && limit > 0) {
            dbQuery = dbQuery.limit(limit);
        }

        const data = await dbQuery;

        return NextResponse.json(data, {
            headers: {
                "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            },
        });
    } catch (error) {
        console.error("Error fetching projects:", error);
        return NextResponse.json({ error: "Failed to load projects" }, { status: 500 });
    }
}
