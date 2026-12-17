"use server";
import { Booking } from "@/database/booking.model";
import { connectToDatabase } from "./mongodb";

export const creatBooking = async ({
  eventId,
  email,
}: {
  eventId: string;
  email: string;
}) => {
  try {
    connectToDatabase();
    const booking = (await Booking.create({ eventId, email })).toObject();
    return { success: true, booking };
  } catch (e) {
    console.error("Creat Booking Faile", e);
    return { success: false, e: e };
  }
};
