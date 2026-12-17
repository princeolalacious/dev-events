const BookEvent = ({ registrationUrl }: { registrationUrl?: string }) => {
  let safeRegistrationUrl: string | undefined;

  if (registrationUrl) {
    try {
      const parsedUrl = new URL(registrationUrl);
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        safeRegistrationUrl = parsedUrl.toString();
      }
    } catch {
      safeRegistrationUrl = undefined;
    }
  }

  return (
    <div id="book-event">
      {safeRegistrationUrl ? (
        <a
          className="registration-link"
          href={safeRegistrationUrl}
          target="_blank"
          rel="noreferrer"
        >
          Register with organizer
        </a>
      ) : (
        <p>The organizer has not provided a registration link.</p>
      )}
    </div>
  );
};

export default BookEvent;
