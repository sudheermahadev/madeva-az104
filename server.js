import http from 'node:http';

const PORT = process.env.PORT || 3000;

const renderPage = ({ envName, host, badgeColor, bannerText }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hi Kanakesh :) Madeva — Production </title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 0;
      background: #0f172a;
      color: #f8fafc;
      display: grid;
      place-items: center;
      min-height: 100vh;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2.5rem;
      max-width: 480px;
      text-align: center;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    }
    .badge {
      display: inline-block;
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      background: ${badgeColor};
      color: #0f172a;
      margin-bottom: 1rem;
    }
    h1 { margin: 0.5rem 0; font-size: 1.8rem; }
    p { color: #94a3b8; line-height: 1.6; }
    code { color: #38bdf8; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">${envName}</span>
    <h1>madeva.in</h1>
    <p>${bannerText}</p>
    <p><small>Host: <code>${host}</code> | Runtime: <code>Node ${process.version}</code></small></p>
  </div>
</body>
</html>`;

const server = http.createServer((req, res) => {
  // Strip port number if testing locally (e.g., staging.madeva.in:3000)
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host || '';
  const host = rawHost.split(':')[0].toLowerCase();

  // Health check endpoint for load balancers / reverse proxies
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok', host, node: process.version }));
  }

  const isStaging =
    host === 'staging.madeva.in' || process.env.APP_ENV === 'staging';

  const config = isStaging
    ? {
        envName: 'Staging Environment',
        host: host || 'staging.madeva.in',
        badgeColor: '#f59e0b',
        bannerText: 'You are viewing the staging build for testing and QA.',
      }
    : {
        envName: 'Production',
        host: host || 'prod.madeva.in',
        badgeColor: '#22c55e',
        bannerText: 'Welcome to the live production site of Madeva.',
      };

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderPage(config));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0:${PORT} (Node ${process.version})`);
});
