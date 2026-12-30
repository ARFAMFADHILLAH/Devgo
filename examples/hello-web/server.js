// Minimal dev server for DevGo examples. Binds 0.0.0.0:3000.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Hello DevGo</title>
<style>
  :root { color-scheme: light dark; }
  body { margin:0; font-family: system-ui, sans-serif; min-height:100vh; display:flex; align-items:center; justify-content:center;
         background:#0b1220; color:#e6edf7; }
  .card { background:#16233b; border:1px solid #22304a; border-radius:16px; padding:32px; max-width:420px; text-align:center; }
  h1 { margin:0 0 8px; color:#3b82f6; }
  p { color:#93a4bd; }
  button { margin-top:16px; background:#2563eb; color:#fff; border:none; border-radius:12px; padding:12px 20px; font-size:15px; cursor:pointer; }
  #out { margin-top:12px; font-size:14px; color:#34d399; min-height:20px; }
  @media (prefers-color-scheme: light) {
    body { background:#f5f7fb; color:#0f172a; }
    .card { background:#fff; border-color:#dbe3ef; }
    p { color:#5b6b84; }
  }
</style>
</head>
<body>
  <div class="card">
    <h1>Hello DevGo 👋</h1>
    <p>You are previewing a local project on your phone.</p>
    <button id="btn">Tap me</button>
    <div id="out"></div>
  </div>
  <script>
    document.getElementById('btn').addEventListener('click', async () => {
      const r = await fetch('/api/hello');
      const j = await r.json();
      document.getElementById('out').textContent = j.message + ' @ ' + j.time;
    });
  </script>
</body>
</html>`;

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/hello")) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ message: "Hello from the server", time: new Date().toISOString() }));
      return;
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(page);
  })
  .listen(PORT, "0.0.0.0", () => {
    console.log(`hello-web dev server running at http://0.0.0.0:${PORT}`);
  });
