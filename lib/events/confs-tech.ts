const CONFERENCE_DATA_API =
  "https://api.github.com/repos/tech-conferences/conference-data/contents/conferences";
const CONFERENCE_DATA_RAW =
  "https://raw.githubusercontent.com/tech-conferences/conference-data/main/conferences";

type ConferenceData = {
  name?: unknown;
  url?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  city?: unknown;
  country?: unknown;
  online?: unknown;
  cfpUrl?: unknown;
  cfpEndDate?: unknown;
};

type GithubFile = {
  name: string;
  type: string;
};

export type ImportedConference = {
  sourceId: string;
  title: string;
  url: string;
  startDate: Date;
  endDate: Date;
  city?: string;
  country?: string;
  online: boolean;
  topics: string[];
  cfpUrl?: string;
  cfpEndDate?: Date;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseDate(value: unknown): Date | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseHttpUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function topicLabel(value: string): string {
  return value
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function normalizeConference(
  value: unknown,
  topic: string,
): ImportedConference | undefined {
  if (!isRecord(value)) return undefined;

  const conference = value as ConferenceData;
  const title =
    typeof conference.name === "string" ? conference.name.trim() : "";
  const url = parseHttpUrl(conference.url);
  const startDate = parseDate(conference.startDate);
  const endDate = parseDate(conference.endDate) ?? startDate;

  if (!title || !url || !startDate || !endDate || endDate < startDate) {
    return undefined;
  }

  const canonicalUrl = new URL(url);
  canonicalUrl.search = "";
  canonicalUrl.hash = "";
  canonicalUrl.pathname = canonicalUrl.pathname.replace(/\/+$/, "") || "/";

  const city =
    typeof conference.city === "string" ? conference.city.trim() : undefined;
  const country =
    typeof conference.country === "string"
      ? conference.country.trim()
      : undefined;
  const cfpUrl = parseHttpUrl(conference.cfpUrl);
  const cfpEndDate = parseDate(conference.cfpEndDate);

  return {
    sourceId: `${canonicalUrl.origin}${canonicalUrl.pathname}|${startDate.toISOString().slice(0, 10)}`,
    title,
    url,
    startDate,
    endDate,
    ...(city ? { city } : {}),
    ...(country ? { country } : {}),
    online: conference.online === true,
    topics: [topicLabel(topic)],
    ...(cfpUrl ? { cfpUrl } : {}),
    ...(cfpEndDate ? { cfpEndDate } : {}),
  };
}

async function getYearFiles(year: number): Promise<GithubFile[]> {
  const response = await fetch(`${CONFERENCE_DATA_API}/${year}?ref=main`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "DevEvent",
    },
    cache: "no-store",
  });

  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(
      `Could not list conference data for ${year}: ${response.status} ${response.statusText}`,
    );
  }

  const contents: unknown = await response.json();
  if (!Array.isArray(contents)) {
    throw new Error(`Conference data listing for ${year} was not an array.`);
  }

  return contents.filter(
    (item): item is GithubFile =>
      isRecord(item) &&
      typeof item.name === "string" &&
      item.name.endsWith(".json") &&
      item.type === "file",
  );
}

async function fetchTopicFile(
  year: number,
  file: GithubFile,
): Promise<{ topic: string; conferences: unknown[] }> {
  const topic = file.name.replace(/\.json$/, "");
  const response = await fetch(
    `${CONFERENCE_DATA_RAW}/${year}/${encodeURIComponent(file.name)}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error(
      `Could not fetch ${year}/${file.name}: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`Conference data in ${year}/${file.name} was not an array.`);
  }

  return { topic, conferences: data };
}

async function mapWithConcurrency<T, R>(
  values: T[],
  concurrency: number,
  mapper: (value: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let index = 0; index < values.length; index += concurrency) {
    const batch = values.slice(index, index + concurrency);
    results.push(...(await Promise.all(batch.map(mapper))));
  }
  return results;
}

export async function fetchConfsTechConferences(): Promise<{
  conferences: ImportedConference[];
  skipped: number;
}> {
  const firstYear = new Date().getUTCFullYear();
  const years = [firstYear, firstYear + 1, firstYear + 2];
  const yearFiles = await Promise.all(
    years.map(async (year) => ({
      year,
      files: await getYearFiles(year),
    })),
  );
  const files = yearFiles.flatMap(({ year, files }) =>
    files.map((file) => ({ year, file })),
  );
  const topicData = await mapWithConcurrency(files, 8, ({ year, file }) =>
    fetchTopicFile(year, file),
  );

  const conferencesBySource = new Map<string, ImportedConference>();
  let skipped = 0;

  for (const { topic, conferences } of topicData) {
    for (const item of conferences) {
      const conference = normalizeConference(item, topic);
      if (!conference) {
        skipped += 1;
        continue;
      }

      const existing = conferencesBySource.get(conference.sourceId);
      if (existing) {
        existing.topics = [...new Set([...existing.topics, ...conference.topics])];
      } else {
        conferencesBySource.set(conference.sourceId, conference);
      }
    }
  }

  return {
    conferences: [...conferencesBySource.values()],
    skipped,
  };
}
