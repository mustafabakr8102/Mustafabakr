import { useState } from 'react';
import { Check, Copy, ExternalLink, FileCode2, Search, Trash2 } from 'lucide-react';
import { formatBytes } from '../lib/portableUrl';

export interface PageSummary {
  slug: string;
  title: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

interface PublishedPagesViewProps {
  pages: PageSummary[];
  loading: boolean;
  error: string | null;
  baseOrigin: string;
  onRefresh: () => void;
  onLoadPage: (slug: string) => void;
  onDeletePage: (slug: string) => Promise<void>;
  onGoToEditor: () => void;
}

export function PublishedPagesView({
  pages,
  loading,
  error,
  baseOrigin,
  onRefresh,
  onLoadPage,
  onDeletePage,
  onGoToEditor,
}: PublishedPagesViewProps) {
  const [query, setQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredPages = normalizedQuery
    ? pages.filter(
        (page) =>
          page.title.toLowerCase().includes(normalizedQuery) ||
          page.slug.toLowerCase().includes(normalizedQuery)
      )
    : pages;

  const handleCopyUrl = async (slug: string) => {
    const url = `${baseOrigin}/p/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleConfirmDelete = async (slug: string) => {
    setDeletingSlug(slug);
    try {
      await onDeletePage(slug);
    } finally {
      setDeletingSlug(null);
      setConfirmDeleteSlug(null);
    }
  };

  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Published Pages
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Standalone HTML pages hosted on this workspace, served directly at their public URL.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title or slug"
              aria-label="Filter published pages"
              className="h-10 w-64 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="h-10 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="whitespace-nowrap shrink-0 font-medium underline underline-offset-2 hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-medium text-slate-500">
            Loading hosted pages
          </div>
          <div className="divide-y divide-slate-100">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex h-12 items-center justify-between px-4">
                <div className="h-4 w-56 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <FileCode2 className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
            {pages.length === 0 ? 'No hosted pages yet' : 'No matching pages found'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {pages.length === 0
              ? 'Paste or upload an HTML file in the editor and publish it to generate a live URL.'
              : 'Try a different search term or clear your filter to see all published pages.'}
          </p>
          {pages.length === 0 ? (
            <button
              type="button"
              onClick={onGoToEditor}
              className="mt-5 inline-flex h-10 items-center whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Open HTML Editor
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-5 inline-flex h-10 items-center whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Clear Filter
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-4 py-3 font-medium">Page Title</th>
                <th className="px-4 py-3 font-medium">Public Path</th>
                <th className="px-4 py-3 text-right font-medium">Size</th>
                <th className="px-4 py-3 text-right font-medium">Updated</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPages.map((page) => {
                const liveUrl = `${baseOrigin}/p/${page.slug}`;
                const updatedText = new Date(page.updatedAt).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr key={page.slug} className="h-12 transition-colors hover:bg-slate-50/80">
                    <td className="max-w-[260px] truncate px-4 font-medium text-slate-900">
                      {page.title}
                    </td>
                    <td className="px-4 font-mono text-xs text-slate-600">/p/{page.slug}</td>
                    <td className="px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {formatBytes(page.sizeBytes)}
                    </td>
                    <td className="px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {updatedText}
                    </td>
                    <td className="px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadPage(page.slug)}
                          className="h-8 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(page.slug)}
                          className="inline-flex h-8 items-center gap-1 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          {copiedSlug === page.slug ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                              <span>Copy URL</span>
                            </>
                          )}
                        </button>
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        {confirmDeleteSlug === page.slug ? (
                          <span className="inline-flex items-center gap-1 pl-1">
                            <button
                              type="button"
                              disabled={deletingSlug === page.slug}
                              onClick={() => handleConfirmDelete(page.slug)}
                              className="h-8 whitespace-nowrap shrink-0 rounded-md bg-red-600 px-2.5 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                            >
                              {deletingSlug === page.slug ? 'Deleting' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlug(null)}
                              className="h-8 whitespace-nowrap shrink-0 rounded-md px-2 text-xs text-slate-600 hover:bg-slate-100"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlug(page.slug)}
                            aria-label={`Delete ${page.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
