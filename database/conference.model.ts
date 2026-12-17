import "server-only";

import { model, models, Schema, type Model } from "mongoose";

export interface ConferenceRecord {
  sourceId: string;
  title: string;
  url: string;
  startDate: Date;
  endDate: Date;
  city?: string;
  country?: string;
  online: boolean;
  topics: string[];
  cfpUrl?: string;
  cfpEndDate?: Date;
  lastSyncedAt: Date;
}

const conferenceSchema = new Schema<ConferenceRecord>(
  {
    sourceId: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    city: { type: String, trim: true },
    country: { type: String, trim: true },
    online: { type: Boolean, default: false },
    topics: { type: [String], default: [] },
    cfpUrl: { type: String, trim: true },
    cfpEndDate: { type: Date },
    lastSyncedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

conferenceSchema.index({ startDate: 1 });

export const Conference: Model<ConferenceRecord> =
  (models.Conference as Model<ConferenceRecord> | undefined) ??
  model<ConferenceRecord>("Conference", conferenceSchema);
