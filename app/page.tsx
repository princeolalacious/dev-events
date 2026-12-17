import { Suspense } from "react";
import Link from "next/link";
import EventCards from "@/components/EventCards";
import type { FeaturedEvent } from "@/types/event";
import { cacheLife } from "next/cache";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const FeaturedEvents = async () => {
  "use cache";
  cacheLife("hours");
  const response = await fetch(`${BASE_URL}/api/events`);
  const { events }: { events: FeaturedEvent[] } = await response.json();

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
