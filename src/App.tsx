import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);
  const [alreadyJoined, setAlreadyJoined] = useState(false);

  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const waitlistSectionRef = useRef<HTMLElement | null>(null);

  const handleFocusWaitlist = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    waitlistSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 250);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await res.json()) as {
        joined?: boolean;
        alreadyJoined?: boolean;
        email?: string;
        error?: string;
      };

      if (!res.ok || !data.joined) {
        throw new Error(data.error || 'Could not join the waitlist.');
      }

      setConfirmedEmail(data.email || trimmed);
      setAlreadyJoined(Boolean(data.alreadyJoined));
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join the waitlist.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[960px] px-6 py-16">
      <header className="mb-14 flex items-center justify-between border-b border-[#e2e8f0] pb-6">
        <div className="text-[18px] font-bold tracking-[-0.02em]">Northstar Studio</div>
        <a
          href="#updates"
          onClick={handleFocusWaitlist}
          className="inline-block whitespace-nowrap shrink-0 rounded-[8px] bg-[#2563eb] px-[18px] py-[10px] text-[14px] font-semibold text-white no-underline transition-colors hover:bg-blue-700"
        >
          Join Waitlist
        </a>
      </header>

      <main>
        <h1 className="mb-5 max-w-[16ch] text-[clamp(32px,5vw,52px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Build crisp pages that open anywhere.
        </h1>
        <p className="mb-8 max-w-[56ch] text-[18px] text-[#475569]">
          Paste your own HTML file into the editor on the left, or upload an existing .html document
          from your computer to preview and publish it live.
        </p>
        <a
          className="inline-block whitespace-nowrap shrink-0 rounded-[8px] bg-[#2563eb] px-[18px] py-[10px] text-[14px] font-semibold text-white no-underline transition-colors hover:bg-blue-700"
          href="#features"
        >
          Explore Release
        </a>

        <section
          id="features"
          className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5"
        >
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6">
            <h3 className="mb-2 text-[16px] font-bold">Instant Preview</h3>
            <p className="m-0 text-[14px] text-[#475569]">
              Verify desktop, tablet, and mobile layouts before sharing your link.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6">
            <h3 className="mb-2 text-[16px] font-bold">Direct URLs</h3>
            <p className="m-0 text-[14px] text-[#475569]">
              Publish to a clean standalone link served directly as native HTML.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6">
            <h3 className="mb-2 text-[16px] font-bold">Portable Links</h3>
            <p className="m-0 text-[14px] text-[#475569]">
              Generate self-contained links that work anywhere without server state.
            </p>
          </div>
        </section>

        <section
          id="updates"
          ref={waitlistSectionRef}
          className="mt-12 rounded-[12px] border border-[#e2e8f0] bg-white p-6 sm:p-8"
        >
          <h2 className="m-0 text-[20px] font-bold tracking-[-0.02em] text-[#0f172a]">
            Join the Summer Release Waitlist
          </h2>
          <p className="mt-2 max-w-[52ch] text-[14px] text-[#475569]">
            Enter your email to get notified when new Northstar Studio publishing tools open up.
          </p>

          {confirmedEmail ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-900">
              <span>
                {alreadyJoined
                  ? `${confirmedEmail} is already on the waitlist.`
                  : `You're on the waitlist! We'll reach out at ${confirmedEmail}.`}
              </span>
              <button
                type="button"
                onClick={() => setConfirmedEmail(null)}
                className="whitespace-nowrap shrink-0 text-[13px] font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
              >
                Add another email
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                ref={emailInputRef}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-11 flex-1 rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 text-[14px] text-[#0f172a] placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-11 whitespace-nowrap shrink-0 rounded-[8px] bg-[#2563eb] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'Joining...' : 'Join Waitlist'}
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="mt-3 text-[13px] text-red-600">
              {error}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
