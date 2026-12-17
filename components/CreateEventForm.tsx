"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const inputClassName =
  "w-full rounded-md border border-dark-200 bg-dark-100 px-4 py-3 text-white";

const CreateEventForm = () => {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(formEvent.currentTarget);
    for (const field of ["agenda", "tags"]) {
      const values = String(formData.get(field) ?? "")
        .split(field === "agenda" ? "\n" : ",")
        .map((value) => value.trim())
        .filter(Boolean);
      formData.delete(field);
      values.forEach((value) => formData.append(field, value));
    }

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        body: formData,
      });
      const result: {
        message?: string;
        error?: string;
        event?: { slug?: string };
      } = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Event submission failed.");
      }

      if (!result.event?.slug) {
        throw new Error("The event was saved, but its page link was not returned.");
      }

      router.push(`/events/${result.event.slug}`);
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Event submission failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="event-form" onSubmit={handleSubmit}>
      <label>
        Event name
        <input className={inputClassName} name="title" required />
      </label>

      <label>
        Short description
        <textarea
          className={inputClassName}
          name="description"
          rows={3}
          required
        />
      </label>

      <label>
        Overview
        <textarea
          className={inputClassName}
          name="overview"
          rows={5}
          required
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          Start date
          <input
            className={inputClassName}
            name="date"
            type="date"
            required
          />
        </label>
        <label>
          Start time
          <input
            className={inputClassName}
            name="time"
            type="time"
            required
          />
        </label>
      </div>

      <label>
        Venue
        <input className={inputClassName} name="venue" required />
      </label>

      <label>
        Location (city and country, or “Online”)
        <input className={inputClassName} name="location" required />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          Format
          <select className={inputClassName} name="mode" defaultValue="In-person">
            <option>In-person</option>
            <option>Online</option>
            <option>Hybrid</option>
          </select>
        </label>
        <label>
          Intended audience
          <input className={inputClassName} name="audience" required />
        </label>
      </div>

      <label>
        Organizer
        <input className={inputClassName} name="organizer" required />
      </label>

      <label>
        Registration URL
        <input
          className={inputClassName}
          name="registrationUrl"
          type="url"
          placeholder="https://..."
        />
      </label>

      <label>
        Event image
        <input
          className={inputClassName}
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          required
        />
      </label>

      <label>
        Agenda (one item per line)
        <textarea
          className={inputClassName}
          name="agenda"
          rows={4}
          placeholder={"Opening keynote\nWorkshops\nNetworking"}
          required
        />
      </label>

      <label>
        Topics (comma-separated)
        <input
          className={inputClassName}
          name="tags"
          placeholder="JavaScript, AI, Cloud"
          required
        />
      </label>

      {error && (
        <p className="form-feedback" role="alert">
          {error}
        </p>
      )}

      <button
        className="form-submit primary-action-color"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Submitting event..." : "Submit event"}
      </button>
      <p className="form-help">
        Your event is saved to this site&apos;s database. Add a registration
        URL so attendees can register with the organizer.
      </p>
    </form>
  );
};

export default CreateEventForm;
