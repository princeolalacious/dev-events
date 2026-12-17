import "server-only";

import { model, models, Schema, type Model } from "mongoose";

interface EventRecord {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  registrationUrl?: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeDate(value: string): string {
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Event date must be a valid date.");
  }

  return parsedDate.toISOString();
}

function normalizeTime(value: string): string {
  const trimmedValue = value.trim();
  if (/^all day$/i.test(trimmedValue)) return "All day";

  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(
    trimmedValue,
  );
  if (!match) {
    throw new Error("Event time must be HH:mm or h:mm AM/PM.");
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] === undefined ? 0 : Number(match[3]);
  const meridiem = match[4]?.toUpperCase();

  if (
    minutes > 59 ||
    seconds !== 0 ||
    (meridiem ? hours < 1 || hours > 12 : hours > 23)
  ) {
    throw new Error("Event time must be a valid time with minute precision.");
  }

  if (meridiem) {
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

const eventSchema = new Schema<EventRecord>(
  {
    title: { type: String, required: true, trim: true, minlength: 1 },
    slug: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true, minlength: 1 },
    overview: { type: String, required: true, trim: true, minlength: 1 },
    image: { type: String, required: true, trim: true, minlength: 1 },
    registrationUrl: { type: String, trim: true },
    venue: { type: String, required: true, trim: true, minlength: 1 },
    location: { type: String, required: true, trim: true, minlength: 1 },
    date: { type: String, required: true, trim: true, minlength: 1 },
    time: { type: String, required: true, trim: true, minlength: 1 },
    mode: { type: String, required: true, trim: true, minlength: 1 },
    audience: { type: String, required: true, trim: true, minlength: 1 },
    agenda: {
      type: [String],
      required: true,
      validate: {
        validator: (items: string[]) =>
          items.length > 0 && items.every((item) => item.trim().length > 0),
        message: "Agenda must contain at least one non-empty item.",
      },
    },
    organizer: { type: String, required: true, trim: true, minlength: 1 },
    tags: {
      type: [String],
      required: true,
      validate: {
        validator: (items: string[]) =>
          items.length > 0 && items.every((item) => item.trim().length > 0),
        message: "Tags must contain at least one non-empty item.",
      },
    },
  },
  { timestamps: true },
);

// Normalize event fields before Mongoose runs its built-in validators.
eventSchema.pre("validate", function () {
  if (this.isNew || this.isModified("title")) {
    if (typeof this.title === "string" && this.title.trim()) {
      this.slug = slugify(this.title);
    }
  }

  if (typeof this.date === "string" && this.date.trim()) {
    this.date = normalizeDate(this.date);
  }
  if (typeof this.time === "string" && this.time.trim()) {
    this.time = normalizeTime(this.time);
  }
});

eventSchema.pre("save", function () {
  // Regenerate the slug only for new events or when the title has changed.
  if (this.isNew || this.isModified("title")) {
    this.slug = slugify(this.title);
    if (!this.slug) {
      throw new Error("Event title must produce a valid URL slug.");
    }
  }
});

export const Event: Model<EventRecord> =
  (models.Event as Model<EventRecord> | undefined) ??
  model<EventRecord>("Event", eventSchema);
