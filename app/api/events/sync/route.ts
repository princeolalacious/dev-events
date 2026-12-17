import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Conference } from "@/database/conference.model";
import { fetchConfsTechConferences } from "@/lib/events/confs-tech";

export async function POST(request: Request) {
  const syncSecret = process.env.EVENT_SYNC_SECRET;
  if (!syncSecret) {
    return NextResponse.json(
      { message: "Event sync is not configured on this server." },
      { status: 503 },
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${syncSecret}`) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const { conferences, skipped } = await fetchConfsTechConferences();
    await connectToDatabase();

    const syncedAt = new Date();
    const result =
      conferences.length > 0
        ? await Conference.bulkWrite(
            conferences.map((conference) => ({
              updateOne: {
                filter: { sourceId: conference.sourceId },
                update: {
                  $set: { ...conference, lastSyncedAt: syncedAt },
                },
                upsert: true,
              },
            })),
            { ordered: false },
          )
        : undefined;

    return NextResponse.json({
      message: "Conference data synced successfully.",
      source: "Confs.tech community conference data",
      received: conferences.length + skipped,
      skipped,
      inserted: result?.upsertedCount ?? 0,
      updated: result?.modifiedCount ?? 0,
      syncedAt: syncedAt.toISOString(),
    });
  } catch (error) {
    console.error("Failed to sync conference data.", error);
    return NextResponse.json(
      {
        message: "Could not sync conference data.",
        error: error instanceof Error ? error.message : "Unknown error.",
      },
      { status: 502 },
    );
  }
}
