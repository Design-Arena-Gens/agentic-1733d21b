const TARGET_URL = "https://nrega.nic.in/";
const PREVIEW_LIMIT = 20000;

async function fetchSiteSnapshot() {
  const startedAt = Date.now();

  try {
    const response = await fetch(TARGET_URL, {
      cache: "no-store",
      headers: {
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36"
      }
    });

    const html = await response.text();
    const finishedAt = Date.now();

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      durationMs: finishedAt - startedAt,
      contentLength: html.length,
      preview: html.slice(0, PREVIEW_LIMIT),
      html,
      error: null as string | null
    };
  } catch (error) {
    const finishedAt = Date.now();

    return {
      ok: false,
      status: 0,
      statusText: "FETCH_ERROR",
      durationMs: finishedAt - startedAt,
      contentLength: 0,
      preview: "",
      html: "",
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export default async function Page() {
  const snapshot = await fetchSiteSnapshot();

  return (
    <main>
      <h1>NREGA Site Snapshot</h1>
      <p>
        The latest response from <a href={TARGET_URL}>nrega.nic.in</a> is captured below for
        quick inspection. The fetch happens on the server at request time, so the
        data reflects the upstream site in real time.
      </p>

      <section>
        <h2>Request Details</h2>
        <p>Status: {snapshot.status} {snapshot.statusText}</p>
        <p>Success: {snapshot.ok ? "Yes" : "No"}</p>
        <p>Duration: {formatDuration(snapshot.durationMs)}</p>
        <p>Characters received: {formatNumber(snapshot.contentLength)}</p>
        {snapshot.error ? <p>Error: {snapshot.error}</p> : null}
      </section>

      <section>
        <h2>HTML Preview</h2>
        <p>
          Showing the first {formatNumber(Math.min(snapshot.contentLength, PREVIEW_LIMIT))} characters of
          the response body. Copy or export as needed.
        </p>
        <textarea
          readOnly
          value={snapshot.preview || "No content retrieved."}
          aria-label="Raw HTML preview"
        />
      </section>

      <footer>
        Data fetched directly from {TARGET_URL} at runtime. Refresh the page to
        retrieve a latest snapshot.
      </footer>
    </main>
  );
}
