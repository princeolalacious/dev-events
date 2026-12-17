"use server";
import { Booking } from "@/database/booking.model";
import { connectToDatabase } from "./mongodb";

export const creatBooking = async ({
  eventId,
  slug,
  email,
}: {
  eventId: string;
  slug: string;
  email: string;
}) => {
  try {
    connectToDatabase();
    const booking = (await Booking.create({ eventId, slug, email })).lean();
    return { success: true, booking };
  } catch (e) {
    console.error("Creat Booking Faile", e);
    return { success: false, e: e };
  }
};
