"use client";

import Link from "next/link";
import Image from "next/image";
import posthog from "posthog-js";
import { displayEventTime } from "@/lib/events/display-time";
import { formatEventDate } from "@/lib/events/format-date";
import type { FeaturedEvent } from "@/types/event";

const EventCards = ({
  title,
  image,
  slug,
  location,
  date,
  time,
}: FeaturedEvent) => {
  return (
    <Link
      href={`/events/${slug}`}
      id="event-card"
      onClick={() => {
        if (
          process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() &&
          process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()
        ) {
          posthog.capture("featured_event_clicked", { event_slug: slug });
        }
      }}
    >
      <Image
        src={image}
        alt={title}
        width={410}
        height={300}
        className="poster"
      />

      <div className="flex flex-row gap-2">
        <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
        <p>{location}</p>
      </div>
      <p className="title">{title}</p>

      <div>
        <div className="flex flex-row gap-2">
          <Image
            src="/icons/calendar.svg"
            alt=""
            width={14}
            height={14}
          />
          <p>{formatEventDate(date)}</p>
        </div>

        <div className="flex flex-row gap-2">
          <Image src="/icons/clock.svg" alt="location" width={14} height={14} />
          <p>{displayEventTime(time)}</p>
        </div>
      </div>
    </Link>
  );
};

export default EventCards;
