import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import ExploreButton from "../component/btn";
import EventCard from "@/components/EventCards";
import { Conference } from "@/database/conference.model";
import { Event } from "@/database/event.model";
import { connectToDatabase } from "@/lib/mongodb";

function formatConferenceDates(startDate: Date, endDate: Date): string {
  const formatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const start = formatter.format(startDate);
  return startDate.getTime() === endDate.getTime()
    ? start
    : `${start} - ${formatter.format(endDate)}`;
}

async function EventCollections() {
  await connection();
  await connectToDatabase();

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const [communityEventRecords, conferences] = await Promise.all([
    Event.find({ date: { $gte: today.toISOString() } })
      .select("title image slug location date time")
      .sort({ date: 1 })
      .lean()
      .exec(),
    Conference.find({ startDate: { $gte: today } })
      .sort({ startDate: 1 })
      .limit(200)
      .lean()
      .exec(),
  ]);
  const communityEvents = communityEventRecords.map(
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
    <>
      <section className="event-section">
        <h2>Community events</h2>
        {communityEvents.length > 0 ? (
          <div className="events">
            {communityEvents.map((event) => (
              <EventCard key={event.slug} {...event} />
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No upcoming community-submitted events yet.
          </p>
        )}
      </section>

      <section className="event-section">
        <h2>Worldwide tech conferences</h2>
        {conferences.length > 0 ? (
          <div className="conference-grid">
            {conferences.map((conference) => (
              <article className="conference-card" key={conference.sourceId}>
                <div className="conference-topline">
                  <span>{conference.online ? "Online" : "In person"}</span>
                  <time dateTime={conference.startDate.toISOString()}>
                    {formatConferenceDates(
                      conference.startDate,
                      conference.endDate,
                    )}
                  </time>
                </div>
                <h3>{conference.title}</h3>
                <p className="conference-location">
                  {[conference.city, conference.country]
                    .filter(Boolean)
                    .join(", ") || "Location not listed"}
                </p>
                <div className="conference-topics">
                  {conference.topics.map((topic) => (
                    <span className="pill" key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
                <a
                  className="conference-link"
                  href={conference.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit event site
                </a>
                {conference.cfpUrl && (
                  <a
                    className="source-link"
                    href={conference.cfpUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Call for papers
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            The conference calendar has not been synced yet. Please check back
            after the next data sync.
          </p>
        )}
        <ExploreButton />
        <p className="source-attribution">
          Conference listings are community-maintained by{" "}
          <a href="https://confs.tech" target="_blank" rel="noreferrer">
            Confs.tech
          </a>
          {" "}(
          <a
            href="https://github.com/tech-conferences/conference-data/blob/main/LICENSE.md"
            target="_blank"
            rel="noreferrer"
          >
            MIT license
          </a>
          ). Confirm dates and registration with each event organizer.
        </p>
      </section>
    </>
  );
}

export default function EventsPage() {
  return (
    <section className="w-full">
      <div className="page-intro-block">
        <h1 className="page-heading">Tech events around the world</h1>
        <p>
          Discover upcoming developer conferences and community-submitted
          events. Event details and registration are provided by their
          organizers.
        </p>
        <Link className="primary-link" href="/create-event">
          Submit an event
        </Link>
      </div>
      <Suspense
        fallback={<p className="empty-state">Loading upcoming events...</p>}
      >
        <EventCollections />
      </Suspense>
    </section>
  );
}
