import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/database/event.model";

type EventDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function formatEventDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;

  const [, year, monthValue, dayValue] = match;
  const month = monthNames[Number(monthValue) - 1];
  const day = Number(dayValue);
  if (!month || day < 1 || day > 31) return value;

  return `${month} ${day}, ${year}`;
}

async function EventDetails({ params }: EventDetailsPageProps) {
  const { slug } = await params;
  await connection();
  await connectToDatabase();

  const event = await Event.findOne({ slug }).lean().exec();
  if (!event) notFound();

  return (
    <>
      <header className="header">
        <h1>{event.title}</h1>
        <p>{event.description}</p>
      </header>

      <div className="details">
        <article className="content">
          <Image
            src={event.image}
            alt={event.title}
            width={1200}
            height={600}
            className="banner"
            style={{ height: "auto" }}
          />

          <section className="flex-col-gap-2">
            <h2>Overview</h2>
            <p>{event.overview}</p>
          </section>
        </article>

        <aside className="booking">
          <div className="signup-card">
            <h2>Event Details</h2>
            <div className="flex-col-gap-2">
              <p>
                <strong>Date:</strong>{" "}
                <time dateTime={event.date}>{formatEventDate(event.date)}</time>
              </p>
              <p>
                <strong>Time:</strong> {event.time}
              </p>
              <p>
                <strong>Venue:</strong> {event.venue}
              </p>
              <p>
                <strong>Location:</strong> {event.location}
              </p>
              <p>
                <strong>Mode:</strong> {event.mode}
              </p>
              <p>
                <strong>Audience:</strong> {event.audience}
              </p>
              <p>
                <strong>Organizer:</strong> {event.organizer}
              </p>
            </div>

            <section className="agenda">
              <h2>Agenda</h2>
              <ul>
                {event.agenda.map((item, index) => (
                  <li key={`${item}-${index}`}>{item}</li>
                ))}
              </ul>
            </section>

            <div className="flex flex-wrap gap-2">
              {event.tags.map((tag, index) => (
                <span className="pill" key={`${tag}-${index}`}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export default function EventDetailsPage({ params }: EventDetailsPageProps) {
  return (
    <section id="event">
      <Suspense
        fallback={
          <div className="header" aria-busy="true">
            <p role="status">Loading event details...</p>
          </div>
        }
      >
        <EventDetails params={params} />
      </Suspense>
    </section>
  );
}
