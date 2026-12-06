interface ShareGuideViewProps {
  baseOrigin: string;
  onGoToEditor: () => void;
}

export function ShareGuideView({ baseOrigin, onGoToEditor }: ShareGuideViewProps) {
  return (
    <section className="mx-auto w-full max-w-[960px] px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Make Any HTML Page Accessible Everywhere
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          PageHost gives you two complementary links whenever you publish an HTML document, so your
          page loads cleanly across devices and browsers.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-medium text-slate-500">01 · Clean Short Link</p>
          <h2 className="mt-2 font-display text-lg font-semibold text-slate-900">
            Hosted Page URL
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Your HTML is saved on the studio server and served directly at a readable path such as{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              {baseOrigin}/p/your-slug
            </code>
            . Any visitor opening that link receives your raw HTML document immediately.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-medium text-slate-500">02 · Zero-Server Fallback</p>
          <h2 className="mt-2 font-display text-lg font-semibold text-slate-900">
            Portable Self-Contained Link
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Your compressed HTML is encoded right inside the URL fragment (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              /#p=...
            </code>
            ). Because the entire page travels with the link, it keeps working everywhere even if the
            server restarts or sleeps.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Three-Step Publishing Workflow
        </h2>
        <ol className="mt-4 space-y-3 text-sm text-slate-700">
          <li>
            <span className="font-semibold text-slate-900">1. Add your HTML:</span> Drag and drop an{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.html</code> file into the
            editor or paste your markup directly. Inline CSS, JavaScript, and external CDN links all
            render in the live preview.
          </li>
          <li>
            <span className="font-semibold text-slate-900">2. Verify responsiveness:</span> Switch
            between Desktop, Tablet, and Mobile frames to confirm layout and typography before
            sharing.
          </li>
          <li>
            <span className="font-semibold text-slate-900">3. Share publicly:</span> Publish to copy
            either your short hosted link or portable link, and make sure the app itself is shared
            using AI Studio&apos;s Share App URL so anyone outside your session can open it.
          </li>
        </ol>
        <div className="mt-6">
          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex h-10 items-center whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Back to HTML Editor
          </button>
        </div>
      </div>
    </section>
  );
}
