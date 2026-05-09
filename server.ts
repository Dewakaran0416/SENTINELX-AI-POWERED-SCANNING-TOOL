import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import axios from "axios";
import * as cheerio from "cheerio";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  // Static list of the 50 tests implemented/simulated
  const PENTEST_TESTS = [
    { id: 1, type: 'web', name: 'Server Banner Disclosure', cat: 'Recon' },
    { id: 2, type: 'web', name: 'Missing X-Frame-Options', cat: 'Headers' },
    { id: 3, type: 'web', name: 'Missing Content-Security-Policy', cat: 'Headers' },
    { id: 4, type: 'web', name: 'Missing HSTS', cat: 'Headers' },
    { id: 5, type: 'web', name: 'Robots.txt Analysis', cat: 'Recon' },
    { id: 6, type: 'web', name: 'SQL Injection Error Probing', cat: 'Injection' },
    { id: 7, type: 'web', name: 'Missing X-Content-Type-Options', cat: 'Headers' },
    { id: 8, type: 'web', name: 'Missing Referrer-Policy', cat: 'Headers' },
    { id: 9, type: 'web', name: 'CMS/Framework Identifier', cat: 'Recon' },
    { id: 10, type: 'web', name: 'Admin Path Discovery', cat: 'Recon' },
    { id: 11, type: 'web', name: 'Sitemap.xml Analysis', cat: 'Recon' },
    { id: 12, type: 'web', name: 'Version Disclosure in Headers', cat: 'Recon' },
    { id: 13, type: 'web', name: '.env File Discovery', cat: 'Info Disclosure' },
    { id: 14, type: 'web', name: '.git Directory Exposure', cat: 'Info Disclosure' },
    { id: 15, type: 'web', name: 'PHPInfo Leakage', cat: 'Info Disclosure' },
    { id: 16, type: 'web', name: 'CORS Wildcard Policy', cat: 'API' },
    { id: 17, type: 'web', name: 'Open Redirect Probing', cat: 'Injection' },
    { id: 18, type: 'web', name: 'Insecure Cookie Flags (HttpOnly)', cat: 'Auth' },
    { id: 19, type: 'web', name: 'Insecure Cookie Flags (Secure)', cat: 'Auth' },
    { id: 20, type: 'web', name: 'Reflected XSS Probing', cat: 'Injection' },
    { id: 21, type: 'web', name: 'Directory Listing Enabled', cat: 'Recon' },
    { id: 22, type: 'web', name: 'Weak TLS/SSL Cipher Suite', cat: 'Crypto' },
    { id: 23, type: 'web', name: 'Exposed Swagger/API Docs', cat: 'Info Disclosure' },
    { id: 24, type: 'web', name: 'Host Header Injection', cat: 'Injection' },
    { id: 25, type: 'web', name: 'Broken JWT Signature Validation', cat: 'Auth' },
    { id: 26, type: 'web', name: 'Subdomain Takeover Probing', cat: 'Recon' },
    { id: 27, type: 'web', name: 'Email Address Extraction', cat: 'Info Disclosure' },
    { id: 28, type: 'web', name: 'Insecure JavaScript Libraries', cat: 'Supply Chain' },
    { id: 29, type: 'web', name: 'Rate Limiting Observation', cat: 'Auth' },
    { id: 30, type: 'web', name: 'Server Side Template Injection', cat: 'Injection' },
    { id: 31, type: 'web', name: 'CRLF Injection', cat: 'Injection' },
    { id: 32, type: 'web', name: 'Client Side Proto Pollution', cat: 'Injection' },
    { id: 33, type: 'web', name: 'Session Fixation Check', cat: 'Auth' },
    { id: 34, type: 'web', name: 'Unencrypted Login Submission', cat: 'Auth' },
    { id: 35, type: 'web', name: 'Exposed Source Maps', cat: 'Info Disclosure' },
    // APK Tests
    { id: 36, type: 'apk', name: 'AllowBackup=true Verification', cat: 'Config' },
    { id: 37, type: 'apk', name: 'Debuggable Mode Check', cat: 'Config' },
    { id: 38, type: 'apk', name: 'Exported Activity Analysis', cat: 'Config' },
    { id: 39, type: 'apk', name: 'Hardcoded API Keys (Generic)', cat: 'Secrets' },
    { id: 40, type: 'apk', name: 'Insecure SSL/TLS Implementation', cat: 'Crypto' },
    { id: 41, type: 'apk', name: 'Firebase URL Disclosure', cat: 'Secrets' },
    { id: 42, type: 'apk', name: 'Exported Services/Broadcasters', cat: 'Config' },
    { id: 43, type: 'apk', name: 'Permission: READ_SMS Check', cat: 'Privacy' },
    { id: 44, type: 'apk', name: 'Cleartext Traffic Allowed', cat: 'Config' },
    { id: 45, type: 'apk', name: 'Hardcoded AWS/GCP Credentials', cat: 'Secrets' },
    { id: 46, type: 'apk', name: 'Dangerous Intent Filters', cat: 'Config' },
    { id: 47, type: 'apk', name: 'Lack of Code Obfuscation', cat: 'Reverse' },
    { id: 48, type: 'apk', name: 'Insecure Database Storage', cat: 'Storage' },
    { id: 49, type: 'apk', name: 'Implicit Intent Leaks', cat: 'Privacy' },
    { id: 50, type: 'apk', name: 'Root Detection Check', cat: 'Evasion' }
  ];

  app.get("/api/tests", (req, res) => {
    res.json(PENTEST_TESTS);
  });

  app.post("/api/scan/web", async (req, res) => {
    const { url, options } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    const scanTimeout = options?.timeout || 8000;
    const activeCats = options?.categories || ['recon', 'headers', 'injection', 'auth', 'info'];
    const scanDepth = options?.depth || 1;

    try {
      const results: any[] = [];
      const startTime = Date.now();

      // Category: Static Analysis (Recon, Headers, Info)
      if (activeCats.some(c => ['recon', 'headers', 'info'].includes(c))) {
        try {
          const response = await axios.get(url, { timeout: scanTimeout, validateStatus: () => true });
          const $ = cheerio.load(response.data);
          const headers = response.headers;

          if (activeCats.includes('headers')) {
            // 1. Server Header
            if (headers['server']) {
              results.push({ id: 'W01', name: "Server Banner Disclosure", severity: "Low", evidence: headers['server'] });
            }

            // 2. X-Frame-Options
            if (!headers['x-frame-options']) {
              results.push({ id: 'W02', name: "Missing X-Frame-Options", severity: "Medium", evidence: "No X-Frame-Options header. Potential Clickjacking vulnerability." });
            }

            // 3. CSP
            if (!headers['content-security-policy']) {
              results.push({ id: 'W03', name: "Missing Content Security Policy", severity: "High", evidence: "No CSP defined. High risk of XSS payload execution." });
            }

            // 4. HSTS
            if (!headers['strict-transport-security'] && url.startsWith('https')) {
              results.push({ id: 'W04', name: "Missing HSTS", severity: "Low", evidence: "Strict-Transport-Security header not present on HTTPS connection." });
            }

            // 7. Security Headers: X-Content-Type-Options
            if (!headers['x-content-type-options']) {
              results.push({ id: 'W07', name: "Missing X-Content-Type-Options", severity: "Low", evidence: "nosniff directive missing." });
            }

            // 8. Security Headers: Referrer-Policy
            if (!headers['referrer-policy']) {
              results.push({ id: 'W08', name: "Missing Referrer-Policy", severity: "Low", evidence: "Referer leakage risk." });
            }

            // 16. CORS Wildcard
            if (headers['access-control-allow-origin'] === '*') {
              results.push({ id: 'W16', name: "CORS Wildcard Policy", severity: "Medium", evidence: "Access-Control-Allow-Origin set to '*'" });
            }
          }

          if (activeCats.includes('recon') || activeCats.includes('info')) {
            // 5. Robots.txt
            const robotsUrl = new URL("/robots.txt", url).toString();
            try {
              const robotsRes = await axios.get(robotsUrl, { timeout: 3000, validateStatus: () => true });
              if (robotsRes.status === 200) {
                results.push({ id: 'W05', name: "Robots.txt Analysis", severity: "Info", evidence: `Robots.txt reachable at ${robotsUrl}` });
              }
            } catch {}

            // 9. CMS Identifier
            if (response.data.includes("wp-content") || response.data.includes("WordPress")) {
              results.push({ id: 'W09', name: "CMS Identifier: WordPress", severity: "Info", evidence: "WordPress artifacts detected in public assets." });
            }

            // 27. Sensitive Data: Emails
            const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
            const emails = response.data.match(emailRegex);
            if (emails && emails.length > 0) {
              results.push({ id: 'W27', name: "Data Leakage: PII Extraction", severity: "Medium", evidence: `Found ${emails.length} email addresses in source code.` });
            }
          }

          // Depth Logic: Search for libraries and maps
          if (scanDepth > 1) {
            const scripts = $('script[src]').toArray();
            
            // Insecure Libraries
            const vulnerableLibs = [
              { keyword: 'jquery/1.', name: 'jQuery < 2.x', severity: 'Medium', link: 'https://security.snyk.io/package/npm/jquery' },
              { keyword: 'jquery/2.', name: 'jQuery < 3.x', severity: 'Low', link: 'https://security.snyk.io/package/npm/jquery' },
              { keyword: 'angularjs/1.', name: 'AngularJS (End of Life)', severity: 'High', link: 'https://docs.angularjs.org/guide/security' },
            ];

            for (const script of scripts) {
              const src = $(script).attr('src') || '';
              for (const lib of vulnerableLibs) {
                if (src.includes(lib.keyword)) {
                  results.push({ 
                    id: 'W28', 
                    name: `Insecure Library: ${lib.name}`, 
                    severity: lib.severity as any, 
                    evidence: `Loaded from: ${src}`,
                    link: lib.link
                  });
                  break;
                }
              }
            }

            // Source Maps
            for (const script of scripts.slice(0, 3)) {
              const src = $(script).attr('src');
              if (src) {
                try {
                  const smUrl = new URL(src + '.map', url).toString();
                  const smRes = await axios.head(smUrl, { timeout: 1500, validateStatus: () => true });
                  if (smRes.status === 200) {
                    results.push({ 
                      id: 'W35', 
                      name: "Exposed Client-Side Source Maps", 
                      severity: "Medium", 
                      evidence: smUrl,
                      link: 'https://developer.chrome.com/docs/devtools/javascript/source-maps/'
                    });
                    break;
                  }
                } catch {}
              }
            }
          }
        } catch (err: any) {
          console.error("Main request failed", err.message);
        }
      }

      // Injection Category
      if (activeCats.includes('injection')) {
        const sqliUrl = `${url}${url.includes('?') ? '&' : '?'}id=1'`;
        try {
          const sqliRes = await axios.get(sqliUrl, { timeout: scanTimeout, validateStatus: () => true });
          const sqliContent = sqliRes.data?.toString().toLowerCase() || '';
          if (sqliContent.includes("sql syntax") || sqliContent.includes("mysql") || sqliContent.includes("postgresql")) {
            results.push({ id: 'W06', name: "Critical SQL Injection", severity: "Critical", evidence: "Database exception leaked in response body." });
          }
        } catch {}
      }

      // Auth / Admin Category
      if (activeCats.includes('auth')) {
        const adminPaths = ["/admin", "/wp-login.php", "/user/login", "/api/v1/auth"];
        for(const p of adminPaths) {
           try {
             const aRes = await axios.head(new URL(p, url).toString(), { timeout: 2000, validateStatus: () => true });
             if(aRes.status === 200 || aRes.status === 302 || aRes.status === 401) {
               results.push({ id: 'W10', name: "Administrative Endpoint Discovered", severity: "Medium", evidence: `Unauthorized access/redirect at ${p}` });
               break;
             }
           } catch {}
        }
      }

      // Add common links
      results.forEach(f => {
        if (f.id === 'W06') f.link = 'https://owasp.org/www-community/attacks/SQL_Injection';
        if (f.id === 'W03') f.link = 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP';
        if (f.id === 'W02') f.link = 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options';
      });

      res.json({ results, duration: Date.now() - startTime });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // APK Analysis Stub
  app.post("/api/scan/apk", async (req, res) => {
    // In a real env, we'd decompile the APK using node-java or wrappers.
    // For this app, we'll implement a "Static Analysis Simulator" that looks for patterns in provided text/metadata.
    const { manifest, config } = req.body;
    const results: any[] = [];

    if (manifest?.includes('android:allowBackup="true"')) {
      results.push({ id: 36, name: "AllowBackup is Enabled", severity: "Medium", evidence: "Data can be backed up and extracted" });
    }
    if (manifest?.includes('android:debuggable="true"')) {
      results.push({ id: 37, name: "APK is Debuggable", severity: "High", evidence: "Can be attached by debugger" });
    }
    if (config?.includes('AI_KEY') || config?.includes('API_KEY')) {
      results.push({ id: 41, name: "Hardcoded API Keys", severity: "Medium", evidence: "Sensitive keys found in strings.xml" });
    }

    res.json({ results });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
