export interface HtmlTemplate {
  id: string;
  label: string;
  slug: string;
  title: string;
  html: string;
}

export const HTML_TEMPLATES: HtmlTemplate[] = [
  {
    id: 'launch-card',
    label: 'Product Launch Page',
    slug: 'launch-page',
    title: 'Northstar Studio — Summer Release',
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Northstar Studio — Summer Release</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.6;
    }
    .container { max-width: 960px; margin: 0 auto; padding: 64px 24px; }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 24px;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 56px;
    }
    .brand { font-weight: 700; font-size: 18px; letter-spacing: -0.02em; }
    .cta {
      display: inline-block;
      background: #2563eb;
      color: #ffffff;
      text-decoration: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
    }
    h1 {
      font-size: clamp(32px, 5vw, 52px);
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin: 0 0 20px;
      max-width: 16ch;
    }
    .lead { font-size: 18px; color: #475569; max-width: 56ch; margin: 0 0 32px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-top: 48px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 24px;
    }
    .card h3 { margin: 0 0 8px; font-size: 16px; }
    .card p { margin: 0; font-size: 14px; color: #475569; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">Northstar Studio</div>
      <a class="cta" href="#updates">Join Waitlist</a>
    </header>
    <main>
      <h1>Build crisp pages that open anywhere.</h1>
      <p class="lead">
        Paste your own HTML file into the editor on the left, or upload an existing .html document from your computer to preview and publish it live.
      </p>
      <a class="cta" href="#features">Explore Release</a>
      <section id="features" class="grid">
        <div class="card">
          <h3>Instant Preview</h3>
          <p>Verify desktop, tablet, and mobile layouts before sharing your link.</p>
        </div>
        <div class="card">
          <h3>Direct URLs</h3>
          <p>Publish to a clean standalone link served directly as native HTML.</p>
        </div>
        <div class="card">
          <h3>Portable Links</h3>
          <p>Generate self-contained links that work anywhere without server state.</p>
        </div>
      </section>
    </main>
  </div>
</body>
</html>`,
  },
  {
    id: 'profile-links',
    label: 'Personal Profile Page',
    slug: 'my-profile',
    title: 'Alex Rivera — Designer & Engineer',
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Alex Rivera — Designer & Engineer</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #0f172a;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    main {
      width: 100%;
      max-width: 440px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 32px;
    }
    h1 { margin: 0 0 6px; font-size: 24px; }
    .role { color: #94a3b8; font-size: 14px; margin: 0 0 24px; }
    .links { display: grid; gap: 12px; }
    a {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 10px;
      color: #f8fafc;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
    }
    a:hover { border-color: #60a5fa; }
  </style>
</head>
<body>
  <main>
    <h1>Alex Rivera</h1>
    <p class="role">Independent Product Designer & Web Engineer</p>
    <div class="links">
      <a href="#work"><span>Selected Case Studies</span><span>&rarr;</span></a>
      <a href="#notes"><span>Design Engineering Notes</span><span>&rarr;</span></a>
      <a href="mailto:hello@example.com"><span>Email Me</span><span>&rarr;</span></a>
    </div>
  </main>
</body>
</html>`,
  },
  {
    id: 'blank-html5',
    label: 'Minimal HTML5 Starter',
    slug: 'blank-page',
    title: 'My HTML Page',
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>My HTML Page</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      max-width: 720px;
      margin: 64px auto;
      padding: 0 24px;
      line-height: 1.65;
      color: #0f172a;
    }
  </style>
</head>
<body>
  <h1>Hello, world</h1>
  <p>Replace this markup with your own HTML page and click Publish Page.</p>
</body>
</html>`,
  },
];
