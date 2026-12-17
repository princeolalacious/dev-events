import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import BookEvent from "@/Component/bookevent";
import EventCard from "@/components/EventCards";
import { getSimilarEventBySlug } from "@/lib/actions/event.actions";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type EventResponse = {
  event?: {
    description: string;
    image: string;
    overview: string;
    time: string;
    date: string;
    location: string;
    mode: string;
    audience: string;
    registrationUrl?: string;
    agenda?: string[] | string;
    tags?: string[] | string;
    organizer: string;
  };
};

const bookings = 10;

const parseStringArray = (value: string[] | string | undefined): string[] => {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (
      Array.isArray(parsed) &&
      parsed.every((item): item is string => typeof item === "string")
    ) {
      return parsed;
    }
  } catch {
    // Treat plain text as a single item for records saved before JSON arrays.
  }

  return [value];
};

const EventDetails = ({
  icon,
  alt,
  label,
}: {
  icon: string;
  alt: string;
  label: string;
}) => (
  <div className="flex-row-gap-2 items-center">
    <Image src={icon} alt={alt} width={17} height={17} />
    <p>{label}</p>
  </div>
);

const EventAgenda = ({ agendaItems }: { agendaItems: string[] }) => (
  <div className="agenda">
    <h2>Agenda</h2>
    <ul>
      {agendaItems.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);

const EventTags = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-row-gap-1.5">
    {tags.map((tag) => (
      <div className="pill" key={tag}>
        {tag}
      </div>
    ))}
  </div>
);

const EventDetailsContent = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;
  const similarEvents = await getSimilarEventBySlug(slug);

  const request = await fetch(`${BASE_URL}/api/events/${slug}`);
  const { event }: EventResponse = await request.json();
  if (!request.ok || !event) notFound();

  const {
    description,
    image,
    overview,
    time,
    date,
    location,
    mode,
    audience,
    agenda,
    tags,
    organizer,
    registrationUrl,
  } = event;

  const agendaItems = parseStringArray(agenda);
  const tagItems = parseStringArray(tags);

  return (
    <section id="event">
      <div id="header">
        <h1>
          Event Description: <br /> {slug}
        </h1>
        <p className="mt-5">{description}</p>
      </div>

      <div className="details">
        {/*Left side - event content */}
        <div className="content">
          <Image
            src={image}
            alt="Event Banner"
            width={800}
            height={800}
            className="Bannner mt-3"
          />

          <section className="flex-col-gap-2 mt-5">
            <h2>Overview</h2>
            <p>{overview}</p>
          </section>

          <section className="flex-col-gap-2 mt-5">
            <h2>Event Details</h2>
            <EventDetails
              icon="/icons/calendar.svg"
              alt="calendar"
              label={date}
            />
            <EventDetails icon="/icons/clock.svg" alt="clock" label={time} />
            <EventDetails icon="/icons/pin.svg" alt="pin" label={location} />
            <EventDetails icon="/icons/mode.svg" alt="mode" label={mode} />
            <EventDetails
              icon="/icons/audience.svg"
              alt="audience"
              label={audience}
            />

            <EventAgenda agendaItems={agendaItems} />

            <section className="flex-col-gap-2">
              <h2>About the Organizer</h2>
              <p>{organizer}</p>
            </section>

            <EventTags tags={tagItems} />
          </section>
        </div>

        {/*Right side - event content */}
        <aside className="booking">
          <div className="signup-card">
            <h2>Book Your Spot</h2>
            {bookings > 0 ? (
              <p className="text-sm">
                Join {bookings} people who have already booked their spot
              </p>
            ) : (
              <p>Be the first to book your spot!</p>
            )}
          </div>
          <BookEvent registrationUrl={registrationUrl} />
        </aside>
      </div>

      <div className="flex w-full flex-col gap-4 pt-20">
        <h2>Similar Events</h2>
        <div className="events">
          {similarEvents.length > 0 &&
            similarEvents.map((similarEvent) => (
              <EventCard key={similarEvent._id.toString()} {...similarEvent} />
            ))}
        </div>
      </div>
    </section>
  );
};

const EventDetailsPage = ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => (
  <Suspense fallback={<p className="text-light-100">Loading event...</p>}>
    <EventDetailsContent params={params} />
  </Suspense>
);

export default EventDetailsPage;
