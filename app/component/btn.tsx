"use client";

import posthog from "posthog-js";

const ExploreButton = () => {
  return (
    <a
      href="https://confs.tech"
      target="_blank"
      rel="noreferrer"
      onClick={() => {
        if (
          process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() &&
          process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()
        ) {
          posthog.capture("explore_events_clicked");
        }
      }}
      className="explore-link primary-action-color primary-link mx-auto mt-7 gap-2"
    >
      Explore Events
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M7 17 17 7M7 7h10v10" />
      </svg>
    </a>
  );
};

export default ExploreButton;
