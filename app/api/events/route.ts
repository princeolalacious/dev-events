import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/database/event.model";

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    let event;

    try {
      event = Object.fromEntries(formData.entries());
    } catch (e) {
      return NextResponse.json(
        { message: "invalid Json data format" },
        { status: 400 },
      );
    }

    const imageField = formData.get("image");
    if (imageField === null) {
      return NextResponse.json(
        {
          message:
            "No 'image' field was found in the request body. Add a file field named 'image' to the multipart form.",
        },
        { status: 400 },
      );
    }
    if (typeof imageField === "string") {
      return NextResponse.json(
        {
          message:
            "The 'image' field arrived as text, not a file. Select the file-upload value for this multipart form field.",
        },
        { status: 400 },
      );
    }

    const file = imageField;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { resource_type: "image", folder: "DevEvent" },
          (error: unknown, result: { secure_url: string } | undefined) => {
            if (error) return reject(error);
            resolve(result);
          },
        )
        .end(buffer);
    });

    event.image = (uploadResult as { secure_url: string }).secure_url;

    const createdEvent = await Event.create(event);
    return NextResponse.json(
      { message: "Event created successfully", event: createdEvent },
      { status: 201 },
    );
  } catch (e) {
    console.log(e);
    return NextResponse.json(
      {
        message: "Event creation Failed",
        error: e instanceof Error ? e.message : "Unknown",
      },
      { status: 400 },
    );
  }
}

export async function GET() {
  try {
    await connectToDatabase();

    const events = await Event.find().sort({ createdAt: -1 });

    return NextResponse.json(
      { mesaage: "Event fetched successfully", events },
      { status: 200 },
    );
  } catch (e) {
    return NextResponse.json(
      { mesaage: "Event fetching Faild", error: e },
      { status: 500 },
    );
  }
}
