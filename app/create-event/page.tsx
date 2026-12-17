import CreateEventForm from "@/components/CreateEventForm";

export default function CreateEventPage() {
  return (
    <section className="mx-auto w-full max-w-3xl">
      <h1 className="page-heading">Add a tech event</h1>
      <p className="page-intro">
        Share a conference, meetup, or other developer event with the
        community.
      </p>
      <CreateEventForm />
    </section>
  );
}
