import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Event } from "@/database/event.model";
import { connectToDatabase } from "@/lib/mongodb";
import EventCards from "@/components/EventCards";
import type { FeaturedEvent } from "@/types/event";

const FeaturedEvents = async () => {
  await connection();
  await connectToDatabase();

  const eventRecords = await Event.find()
    .select("title image slug location date time")
    .sort({ createdAt: -1 })
    .lean()
    .exec();
  const events: FeaturedEvent[] = eventRecords.map(
    ({ title, image, slug, location, date, time }) => ({
      title,
      image,
      slug,
      location,
      date,
      time,
    }),
  );

  return (
    <ul className="events">
      {events.length > 0 &&
        events.map((event) => (
          <li key={event.title} className="list-none">
            <EventCards {...event} />
          </li>
        ))}
    </ul>
  );
};

const page = () => {
  return (
    <section>
      <h1 className="text-center">
        The Hub For Every Dev <br /> Event You Can&apos;t Miss
      </h1>
      <p className="text-center mt-5">
        Hackathons, Meetups and Conferences, All in one Place{" "}
      </p>
      <Link className="primary-link mx-auto mt-4" href="/events">
        Browse all worldwide events
      </Link>

      <div id="events" className="mt-20 space-y-7">
        <h3>Featured Events </h3>
        <Suspense
          fallback={
            <ul className="events" aria-busy="true">
              <li className="list-none">Loading events...</li>
            </ul>
          }
        >
          <FeaturedEvents />
        </Suspense>
      </div>
    </section>
  );
};

export default page;
