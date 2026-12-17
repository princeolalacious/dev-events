import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/database/event.model";

function getStringValues(formData: FormData, name: string): string[] | null {
  const values = formData.getAll(name);
  const strings = values.filter(
    (value): value is string => typeof value === "string",
  );
  return strings.length === values.length ? strings : null;
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    const agenda = getStringValues(formData, "agenda");
    const tags = getStringValues(formData, "tags");
    if (agenda === null || tags === null) {
      return NextResponse.json(
        { message: "Agenda and tags must be text fields." },
        { status: 400 },
      );
    }

    let event;

    try {
      event = {
        ...Object.fromEntries(
          [...formData.entries()].filter(
            ([key]) => !["image", "agenda", "tags"].includes(key),
          ),
        ),
        agenda,
        tags,
      };
    } catch {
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

    const registrationUrl = formData.get("registrationUrl");
    if (registrationUrl !== null && typeof registrationUrl !== "string") {
      return NextResponse.json(
        { message: "Registration URL must be a text field." },
        { status: 400 },
      );
    }
    if (registrationUrl?.trim()) {
      try {
        const parsedUrl = new URL(registrationUrl);
        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          throw new Error("Unsupported protocol.");
        }
      } catch {
        return NextResponse.json(
          { message: "Registration URL must be a valid HTTP or HTTPS URL." },
          { status: 400 },
        );
      }
    }

    await new Event(event).validate({ pathsToSkip: ["image"] });

    const file = imageField;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "image",
            folder: "DevEvent",
            allowed_formats: ["jpg", "jpeg", "png", "webp", "gif", "avif"],
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }
            if (!result) {
              reject(new Error("Cloudinary upload returned no result."));
              return;
            }
            resolve(result);
          },
        )
        .end(buffer);
    });

    const createdEvent = await Event.create({
      ...event,
      image: uploadResult.secure_url,
    }).catch(async (error: unknown) => {
      try {
        const deletion = await cloudinary.uploader.destroy(
          uploadResult.public_id,
          { resource_type: "image" },
        );
        if (deletion.result !== "ok" && deletion.result !== "not found") {
          console.error("Failed to delete uploaded event image.", deletion);
        }
      } catch (cleanupError) {
        console.error("Failed to delete uploaded event image.", cleanupError);
      }
      throw error;
    });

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
