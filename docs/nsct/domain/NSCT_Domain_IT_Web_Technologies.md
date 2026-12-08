# NSCT Web Technologies: Complete Preparation Guide (BS IT Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Information Technology). It follows the HEC NSCT 2027 course outline for Web Technologies.

## Course Map

| # | Topic |
|---|-------|
| 1 | Internet and web architecture |
| 2 | HTTP |
| 3 | HTML5 |
| 4 | CSS3 |
| 5 | Responsive design |
| 6 | JavaScript and the DOM |
| 7 | Client-side frameworks |
| 8 | Server-side programming (Node.js and PHP) |
| 9 | RESTful services and APIs |
| 10 | Database connectivity |
| 11 | Sessions and authentication |
| 12 | Web security basics |
| 13 | Web hosting and deployment |
| 14 | Master fact sheet |

---

# 1. Internet and Web Architecture

## 1.1 Internet vs Web
- **Internet:** the global network of networks using **TCP/IP** (since ARPANET, 1969).
- **World Wide Web:** a service on the Internet of linked hypertext documents, invented by **Tim Berners-Lee** at CERN (**1989–1991**) with **HTML**, **HTTP** and **URLs**.
- **W3C** (standards for HTML/CSS), **WHATWG** (HTML Living Standard), **IETF** (HTTP and Internet protocols), **ECMA** (JavaScript/ECMAScript), **ICANN** (domain names and IP allocation).

## 1.2 Client-Server Model
**Client** (browser) sends **requests**; **server** (web server: Apache, Nginx, IIS, Node.js) returns **responses**. Stateless by default.

## 1.3 URL Structure
`https://www.example.com:443/path/page.html?query=1&x=2#section`
- **Scheme** (https), **host/domain** (www.example.com), **port** (443; default 80 for HTTP), **path**, **query string** (key=value pairs after ?), **fragment** (after #, handled by the browser).
- URI (identifier) ⊇ URL (locator) and URN (name). Special characters are **percent-encoded** (space = %20).

## 1.4 What Happens When You Type a URL
1. Browser checks cache; **DNS** resolution turns the domain into an IP address (browser cache → OS → resolver → root → TLD → authoritative).
2. **TCP** connection (3-way handshake) and **TLS** handshake for HTTPS.
3. Browser sends an **HTTP request**; server processes it (maybe running server-side code and database queries) and returns an **HTTP response**.
4. Browser **parses HTML** → builds the **DOM**; parses CSS → **CSSOM**; combines into the **render tree** → **layout** → **paint** → composite. JavaScript can modify the DOM.
5. Additional requests fetch CSS, JS, images, fonts.

## 1.5 Web Architecture Tiers
- **Presentation** (browser: HTML, CSS, JS), **application/business logic** (server-side code), **data** (database) → **three-tier architecture**.
- Patterns: **MVC** (Model-View-Controller), monolith vs **microservices**, **SPA** (single-page application) vs **MPA** (multi-page), **server-side rendering (SSR)**, **static site generation (SSG)**, **JAMstack**, serverless.
- Supporting components: load balancers, reverse proxies, **CDNs**, caches (Redis), message queues.
- **Web 1.0** (static, read-only) → **Web 2.0** (interactive, user-generated, social) → Web 3.0 (semantic web / decentralised).

---

# 2. HTTP

## 2.1 Basics
**HyperText Transfer Protocol:** an application-layer, **stateless**, request–response protocol over TCP (port 80) or TLS (**HTTPS**, port 443).

## 2.2 Request and Response
```
GET /api/courses?id=5 HTTP/1.1
Host: example.com
Accept: application/json
Cookie: sid=abc123

HTTP/1.1 200 OK
Content-Type: application/json
Set-Cookie: sid=abc123; HttpOnly; Secure
Cache-Control: max-age=3600

{"id":5,"name":"Web Technologies"}
```
Request = **method + path + version**, headers, blank line, optional body. Response = **status line**, headers, body.

## 2.3 Methods
| Method | Purpose | Safe | Idempotent |
|--------|---------|------|-----------|
| **GET** | retrieve | yes | yes |
| **POST** | create / submit data | no | no |
| **PUT** | replace a resource | no | yes |
| **PATCH** | partial update | no | no (not guaranteed) |
| **DELETE** | remove | no | yes |
| HEAD | headers only | yes | yes |
| OPTIONS | allowed methods (CORS preflight) | yes | yes |

GET parameters appear in the URL (bookmarkable, cached, limited length, never for passwords); POST sends data in the body.

## 2.4 Status Codes
| Class | Meaning | Examples |
|-------|---------|----------|
| 1xx | informational | 101 Switching Protocols (WebSocket) |
| **2xx** | success | **200 OK**, **201 Created**, 204 No Content |
| **3xx** | redirection | **301 Moved Permanently**, **302 Found**, **304 Not Modified** (cache) |
| **4xx** | client error | **400 Bad Request**, **401 Unauthorized** (not authenticated), **403 Forbidden** (no permission), **404 Not Found**, 405 Method Not Allowed, 409 Conflict, 429 Too Many Requests |
| **5xx** | server error | **500 Internal Server Error**, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout |

## 2.5 Important Headers
Host, User-Agent, Accept, **Content-Type** (text/html, application/json, multipart/form-data), Content-Length, **Cookie / Set-Cookie**, **Authorization** (Bearer tokens), **Cache-Control**, ETag/If-None-Match, Location (redirects), **Access-Control-Allow-Origin** (CORS), security headers (Content-Security-Policy, Strict-Transport-Security).

## 2.6 HTTP Versions
- **HTTP/1.0** (new connection per request), **HTTP/1.1** (persistent connections, Host header, pipelining; head-of-line blocking).
- **HTTP/2** (binary framing, **multiplexing** many streams over one connection, header compression HPACK, server push).
- **HTTP/3** (over **QUIC** on UDP; faster setup, no TCP head-of-line blocking).
- **WebSockets:** full-duplex persistent connection for real-time apps (chat, live updates); also Server-Sent Events, long polling.
- **Caching:** browser, proxy and CDN caches controlled by Cache-Control, Expires, ETag.

---

# 3. HTML5

## 3.1 Document Structure
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>NSCT Portal</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><nav><a href="/">Home</a></nav></header>
  <main>
    <article><h1>Web Technologies</h1><p>Welcome.</p></article>
    <aside>Related links</aside>
  </main>
  <footer>&copy; 2026</footer>
  <script src="app.js" defer></script>
</body>
</html>
```

## 3.2 Elements
- **Block** (div, p, h1–h6, ul, table, section) vs **inline** (span, a, strong, em, img).
- Text: headings, p, br, hr, strong (importance), em (emphasis), blockquote, code, pre.
- Lists: **ul** (unordered), **ol** (ordered), **dl** (description).
- Links `<a href="" target="_blank" rel="noopener">`, images `<img src="" alt="description">` (alt text for accessibility).
- **Tables:** table, thead, tbody, tr, th, td, colspan, rowspan, caption.
- **Semantic elements (HTML5):** header, nav, main, section, article, aside, footer, figure, figcaption, time, mark. They improve accessibility and SEO.
- **Multimedia:** `<audio>`, `<video controls>` with `<source>` and `<track>` (captions); **canvas** (scriptable 2-D drawing), **SVG** (vector graphics), `<iframe>`.
- **APIs** in HTML5: Geolocation, Web Storage (localStorage, sessionStorage), Drag and Drop, Web Workers, WebSockets, History API, Offline/Service Workers, IndexedDB.

## 3.3 Forms
```html
<form action="/register" method="post">
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required>
  <input type="password" name="pwd" minlength="8" required>
  <select name="programme"><option value="IT">BS IT</option></select>
  <input type="checkbox" name="terms" required> I agree
  <button type="submit">Register</button>
</form>
```
- HTML5 input types: email, url, tel, number, range, date, time, color, search, file.
- Attributes: **required**, placeholder, pattern (regex), min/max, maxlength, autofocus, autocomplete.
- **Client-side validation improves UX, but server-side validation is mandatory for security.**

## 3.4 Accessibility and SEO
Semantic HTML, alt text, labels for inputs, heading hierarchy, keyboard navigation, sufficient contrast, **ARIA** attributes when needed; **WCAG** guidelines (Perceivable, Operable, Understandable, Robust). SEO: title, meta description, semantic structure, clean URLs, sitemaps.

---

# 4. CSS3

## 4.1 Applying CSS
**Inline** (style attribute), **internal** (`<style>` in head), **external** (`<link rel="stylesheet">`: preferred for reuse and caching).

## 4.2 Selectors
| Selector | Example | Matches |
|----------|---------|---------|
| Type | `p` | all paragraphs |
| Class | `.card` | class="card" |
| ID | `#main` | id="main" (unique) |
| Descendant | `nav a` | a inside nav |
| Child | `ul > li` | direct children |
| Attribute | `input[type="email"]` | |
| Pseudo-class | `a:hover`, `li:nth-child(2)`, `:focus` | states |
| Pseudo-element | `p::first-line`, `::before` | parts |
| Grouping | `h1, h2` | both |

## 4.3 Cascade and Specificity
- The **cascade** decides which rule wins: importance (`!important`), **specificity**, then **source order** (later wins).
- **Specificity** (inline, IDs, classes/attributes/pseudo-classes, elements): inline style = (1,0,0,0); `#nav .item a` = (0,1,1,1) beats `.menu .item a` = (0,0,2,1).
- **Inheritance:** text properties (color, font) inherit; box properties (margin, border) don't.

## 4.4 Box Model
Content → **padding** → **border** → **margin**. Default `box-sizing: content-box`: width = content only. With **`box-sizing: border-box`**, width includes padding and border.
- Example: width 200px, padding 10px, border 2px: content-box total = 200 + 20 + 4 = **224px**; border-box total = **200px**.

## 4.5 Layout
- **display:** block, inline, inline-block, none, **flex**, **grid**.
- **position:** static (default), **relative** (offset from normal), **absolute** (relative to nearest positioned ancestor), **fixed** (to viewport), **sticky**; z-index.
- **Flexbox** (1-D): `display:flex; justify-content (main axis); align-items (cross axis); flex-direction; flex-wrap; gap; flex: 1`.
- **CSS Grid** (2-D): `display:grid; grid-template-columns: repeat(3, 1fr); grid-gap; grid-area`.
- Units: **px**, **%**, **em** (relative to parent font size), **rem** (relative to root font size), **vw/vh** (viewport), fr (grid fraction).

## 4.6 CSS3 Features
Rounded corners (border-radius), shadows (box-shadow, text-shadow), gradients, **transitions**, **transforms** (rotate, scale, translate), **animations** (@keyframes), web fonts (@font-face), **custom properties (variables)** `--primary: #0a7;` `color: var(--primary)`, media queries, filters. Preprocessors: Sass/SCSS, Less. Frameworks: **Bootstrap**, **Tailwind CSS**.

---

# 5. Responsive Design

## 5.1 Concept
Websites that adapt to any screen size (phones, tablets, desktops). Coined by Ethan Marcotte (2010): **fluid grids**, **flexible images** and **media queries**.

## 5.2 Techniques
- **Viewport meta tag:** `<meta name="viewport" content="width=device-width, initial-scale=1">` (otherwise mobile browsers render at ~980px and zoom out).
- **Fluid layouts** with %, fr, flex, grid; `max-width: 100%` for images; `srcset`/`<picture>` for responsive images.
- **Media queries:**
```css
.grid { display: grid; grid-template-columns: 1fr; }
@media (min-width: 768px)  { .grid { grid-template-columns: 1fr 1fr; } }
@media (min-width: 1200px) { .grid { grid-template-columns: repeat(3, 1fr); } }
```
- **Mobile-first:** design for small screens first, then add breakpoints with `min-width` (progressive enhancement). Common breakpoints: ~576, 768, 992, 1200px.
- Touch-friendly targets (≥ 44–48px), readable font sizes (≥ 16px), avoid horizontal scrolling, hide or restructure navigation (hamburger menus).
- **Adaptive design** (fixed layouts for specific breakpoints) vs responsive (fluid).
- Testing: browser DevTools device mode, real devices. Performance on mobile: compress images, lazy loading (`loading="lazy"`), minify assets.

---

# 6. JavaScript and the DOM

## 6.1 JavaScript Basics
- High-level, dynamically typed, interpreted/JIT-compiled language; runs in browsers (V8, SpiderMonkey) and servers (Node.js). Standard: **ECMAScript** (ES6/ES2015 added major features).
- Variables: **`let`** (block-scoped, reassignable), **`const`** (block-scoped, not reassignable), `var` (function-scoped, hoisted; avoid).
- Types: number, string, boolean, null, undefined, bigint, symbol, **object** (arrays, functions are objects).
- `==` (loose, type coercion: `"5" == 5` is true) vs **`===`** (strict: false).
- Functions: declarations, expressions, **arrow functions** `(a, b) => a + b`; closures; higher-order functions (map, filter, reduce).
- Objects and **JSON** (`JSON.stringify`, `JSON.parse`); destructuring, spread `...`, template literals `` `Hi ${name}` ``, classes, modules (`import`/`export`).

## 6.2 The DOM
The **Document Object Model** represents the page as a tree of nodes that scripts can read and change.
```js
const btn = document.querySelector('#save');
const list = document.getElementById('items');
btn.addEventListener('click', () => {
  const li = document.createElement('li');
  li.textContent = 'New item';       // textContent is safe; innerHTML can cause XSS
  list.appendChild(li);
  li.classList.add('highlight');
});
```
- Selecting: getElementById, querySelector, querySelectorAll. Modifying: textContent, innerHTML, setAttribute, style, classList. Creating/removing: createElement, appendChild, remove.
- **Events:** click, input, change, submit (`e.preventDefault()`), keydown, load, DOMContentLoaded. **Event bubbling** (from target up to ancestors) and capturing; **event delegation** (one listener on a parent).
- **BOM** (browser object model): window, location, history, navigator, localStorage.

## 6.3 Asynchronous JavaScript
- Single-threaded with an **event loop**, call stack, task (macrotask) queue and **microtask queue** (promises run before the next macrotask).
- Callbacks → **Promises** (`.then/.catch`) → **async/await**.
```js
async function loadCourses() {
  try {
    const res = await fetch('/api/courses');
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    console.log(data);
  } catch (err) { console.error(err); }
}
```
- **AJAX** (XMLHttpRequest, now `fetch`) updates pages without reloading.
- Classic event-loop question: `console.log(1); setTimeout(()=>console.log(2),0); Promise.resolve().then(()=>console.log(3)); console.log(4);` prints **1 4 3 2**.

---

# 7. Client-Side Frameworks

## 7.1 Why Frameworks
Manage complex UIs and state, reusable **components**, routing for SPAs, efficient DOM updates, tooling.

## 7.2 Major Frameworks
| Framework | Notes |
|-----------|-------|
| **React** (Meta) | UI **library**; components (functions) with **JSX**; **virtual DOM** diffing; **one-way data flow**; **props** (inputs) and **state** (`useState`), effects (`useEffect`), hooks; ecosystem: React Router, Redux/Zustand, **Next.js** (SSR/SSG) |
| **Angular** (Google) | full framework in **TypeScript**; modules, components, services, **dependency injection**, two-way data binding, RxJS, CLI |
| **Vue.js** | progressive framework; templates, reactivity, single-file components; Nuxt |
| Svelte | compiles components to efficient JS; no virtual DOM |
| jQuery | older library simplifying DOM manipulation and AJAX |

## 7.3 React Example
```jsx
import { useState } from 'react';
export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

## 7.4 Concepts
SPA routing (client-side), state management, component lifecycle, **build tools** (Vite, Webpack, Babel transpiling ES6+/JSX, npm/yarn packages), **TypeScript** for static typing, CSR vs SSR vs SSG trade-offs (SEO and first-load speed), Progressive Web Apps (manifest + service worker: offline, installable).

---

# 8. Server-Side Programming (Node.js and PHP)

## 8.1 Role of Server-Side Code
Process requests, apply business logic, access databases, authenticate users, generate HTML or JSON, enforce security. Languages/frameworks: **Node.js** (Express, NestJS), **PHP** (Laravel), Python (Django, Flask), Java (Spring Boot), C# (ASP.NET Core), Ruby (Rails), Go.

## 8.2 Node.js and Express
- Node.js runs JavaScript on the server using Chrome's **V8** engine; **event-driven, non-blocking I/O**, single-threaded event loop: efficient for I/O-heavy, real-time apps. **npm** manages packages (`package.json`).
```js
const express = require('express');
const app = express();
app.use(express.json());                        // middleware: parse JSON bodies

app.get('/api/courses', (req, res) => {
  res.json([{ id: 1, name: 'Web Technologies' }]);
});
app.post('/api/courses', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  res.status(201).json({ id: 2, name });
});
app.listen(3000, () => console.log('Listening on 3000'));
```
- **Middleware** `(req, res, next)` handles logging, parsing, authentication, errors in a chain. **Routing** by method and path; route parameters (`/courses/:id` → `req.params.id`), query (`req.query`).
- Templating engines (EJS, Pug) for server-rendered HTML.

## 8.3 PHP
- Server-side scripting embedded in HTML; runs on Apache/Nginx with PHP-FPM; LAMP stack (Linux, Apache, MySQL, PHP).
```php
<?php
$name = htmlspecialchars($_GET['name'] ?? 'guest');   // escape output
echo "<h1>Welcome, $name</h1>";
?>
```
- Superglobals: `$_GET`, `$_POST`, `$_SESSION`, `$_COOKIE`, `$_SERVER`, `$_FILES`. Frameworks: **Laravel** (MVC, Eloquent ORM, Blade templates), Symfony, CodeIgniter. CMS: **WordPress** (powers a large share of websites).

## 8.4 MVC Pattern
**Model** (data and business rules), **View** (presentation), **Controller** (handles input, coordinates model and view). Separation of concerns makes code testable and maintainable.

---

# 9. RESTful Services and APIs

## 9.1 REST Principles (Roy Fielding, 2000)
**Representational State Transfer** architectural constraints: **client-server**, **stateless** (each request carries all needed information), **cacheable**, **uniform interface** (resources identified by URIs, manipulated through representations, self-descriptive messages, HATEOAS), **layered system**, optional code-on-demand.

## 9.2 Resource Design
| Action | Method + URI | Status |
|--------|--------------|--------|
| List courses | GET /courses | 200 |
| Get one | GET /courses/5 | 200 / 404 |
| Create | POST /courses | 201 + Location |
| Replace | PUT /courses/5 | 200 / 204 |
| Partial update | PATCH /courses/5 | 200 |
| Delete | DELETE /courses/5 | 204 |
| Nested | GET /courses/5/topics | 200 |
- Use **nouns** (plural) not verbs in URIs; query parameters for filtering, sorting and pagination (`?page=2&limit=20&sort=name`); versioning (`/api/v1/`); consistent JSON error format; proper status codes.

## 9.3 Data Formats
**JSON** (lightweight, default), XML. Content negotiation with Accept/Content-Type headers.

## 9.4 Alternatives
**SOAP** (XML envelopes, WSDL, strict contracts; enterprise), **GraphQL** (client specifies exactly the fields needed; one endpoint; avoids over-/under-fetching), **gRPC** (binary Protocol Buffers over HTTP/2; microservices), WebSockets (real-time).

## 9.5 API Concerns
Authentication (API keys, **OAuth 2.0**, JWT bearer tokens), **rate limiting**, **CORS** (Cross-Origin Resource Sharing: the server's `Access-Control-Allow-Origin` header tells browsers which other origins may call it; the **same-origin policy** otherwise blocks cross-origin reads), documentation (**OpenAPI/Swagger**), testing (Postman, curl), idempotency.

---

# 10. Database Connectivity

## 10.1 Databases for the Web
- **Relational (SQL):** MySQL/MariaDB, **PostgreSQL**, SQL Server, Oracle, SQLite: tables, schemas, joins, ACID transactions.
- **NoSQL:** **MongoDB** (documents, JSON-like), Redis (key-value cache, sessions), Cassandra, Firebase Firestore.
- Stacks: **LAMP**, **MERN** (MongoDB, Express, React, Node), **MEAN** (Angular), PERN (PostgreSQL).

## 10.2 Connecting from Code
- Drivers/connectors (`pg` for Node/PostgreSQL, `mysql2`, PHP **PDO** or mysqli, JDBC in Java).
- **Connection pooling** reuses connections for performance.
- **Parameterised (prepared) statements** prevent **SQL injection**:
```js
// Node.js + pg
const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
```
```php
// PHP PDO
$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();
```
- **ORMs** map tables to objects: Sequelize, Prisma, TypeORM (Node), Eloquent (Laravel), Django ORM, Hibernate. ODM for MongoDB: **Mongoose**.
- **CRUD:** Create (INSERT), Read (SELECT), Update (UPDATE), Delete (DELETE) mapped to POST, GET, PUT/PATCH, DELETE.
- **Migrations** version the schema; transactions keep multi-step updates consistent; indexes speed queries; store credentials in **environment variables**, not code.

---

# 11. Sessions and Authentication

## 11.1 Maintaining State
HTTP is stateless, so apps use:
- **Cookies:** small data stored by the browser and sent with each request to the domain. Attributes: **HttpOnly** (no JS access), **Secure** (HTTPS only), **SameSite** (Strict/Lax/None: CSRF protection), Expires/Max-Age, Domain, Path.
- **Server-side sessions:** the server stores session data (memory, Redis, DB) keyed by a random **session ID** stored in a cookie (PHP `session_start()`/`$_SESSION`; Express `express-session`).
- **Token-based (stateless):** **JWT (JSON Web Token)** = header.payload.signature (Base64URL, signed with HMAC or RSA; **not encrypted** by default). Sent in the `Authorization: Bearer <token>` header. Short expiry with refresh tokens.
- **Web Storage:** localStorage (persistent) and sessionStorage (per tab): accessible to JS, so avoid storing sensitive tokens (XSS risk).

## 11.2 Authentication vs Authorisation
- **Authentication:** who are you? (login with password, OTP, biometrics, **MFA**, social login).
- **Authorisation:** what may you do? (roles and permissions, **RBAC**, access checks on every request).

## 11.3 Password Handling
Never store plain text; use slow salted hashes: **bcrypt**, Argon2, scrypt, PBKDF2. Enforce strong passwords, rate-limit login attempts, account lockout, secure reset flows (single-use expiring tokens).

## 11.4 Standards
**OAuth 2.0** (delegated authorisation: "Sign in with Google" lets an app access resources without the user's password; flows: authorization code with PKCE, client credentials), **OpenID Connect** (identity layer on OAuth 2.0; ID tokens), **SAML** (enterprise single sign-on), **SSO**.

---

# 12. Web Security Basics

## 12.1 OWASP Top 10 (2021)
1. **Broken access control** (users accessing others' data; IDOR).
2. **Cryptographic failures** (no HTTPS, weak hashing).
3. **Injection** (SQL, NoSQL, command, **XSS**).
4. **Insecure design.**
5. **Security misconfiguration** (default passwords, verbose errors, open directories).
6. **Vulnerable and outdated components.**
7. **Identification and authentication failures.**
8. **Software and data integrity failures.**
9. **Security logging and monitoring failures.**
10. **Server-side request forgery (SSRF).**

## 12.2 Key Attacks and Defences
| Attack | How | Defence |
|--------|-----|---------|
| **SQL injection** | input alters SQL (`' OR '1'='1`) | parameterised queries, ORM, least-privilege DB user |
| **XSS** (stored, reflected, DOM) | attacker script runs in victims' browsers | output encoding/escaping, `textContent` not `innerHTML`, **CSP**, HttpOnly cookies, sanitise HTML |
| **CSRF** | another site triggers authenticated requests | **anti-CSRF tokens**, **SameSite** cookies, check Origin |
| **Session hijacking / fixation** | stolen or preset session IDs | HTTPS, Secure/HttpOnly cookies, regenerate ID on login, timeouts |
| **Clickjacking** | site framed invisibly | `X-Frame-Options: DENY` / CSP `frame-ancestors` |
| **Brute force / credential stuffing** | many login attempts | rate limiting, CAPTCHA, MFA |
| **File upload attacks** | malicious files | validate type and size, store outside web root, rename |
| **Directory traversal** | `../../etc/passwd` | validate paths |
| **DDoS** | flood the server | CDN, rate limits, WAF |

## 12.3 Good Practices
**HTTPS everywhere** (TLS certificates, e.g. Let's Encrypt; **HSTS**), validate input on the server, encode output, least privilege, secure headers (CSP, HSTS, X-Content-Type-Options), keep dependencies updated (`npm audit`), store secrets in environment variables, log and monitor, handle errors without leaking stack traces, use a **WAF**.

---

# 13. Web Hosting and Deployment

## 13.1 Domains and DNS
Register a domain with a **registrar**; configure DNS records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT** (verification, SPF), **NS** (name servers); TTL controls caching.

## 13.2 Hosting Types
| Type | Description |
|------|-------------|
| **Shared hosting** | many sites on one server; cheap, limited control (cPanel) |
| **VPS** (virtual private server) | virtualised server with root access |
| **Dedicated server** | whole physical machine |
| **Cloud (IaaS)** | scalable VMs: AWS EC2, Azure, Google Cloud, DigitalOcean |
| **PaaS** | deploy code, platform manages servers: Heroku, Render, Railway, Google App Engine, Azure App Service |
| **Static hosting / JAMstack** | GitHub Pages, Netlify, Vercel, S3 + CloudFront |
| **Serverless (FaaS)** | AWS Lambda, Cloudflare Workers; pay per execution |
| **Containers** | Docker images orchestrated by Kubernetes |

## 13.3 Deployment Process
- Code in **version control (Git)**; build (bundle, minify, transpile); configure environment variables; run database migrations; deploy; verify.
- Web servers and reverse proxies: **Nginx** or Apache in front of app servers (Node with **PM2**, PHP-FPM, Gunicorn); TLS termination; load balancing.
- **CI/CD pipelines** (GitHub Actions, GitLab CI, Jenkins) run tests and deploy automatically.
- **Docker:** `Dockerfile` packages the app with its dependencies for consistent environments.
- Uploading: **FTP/SFTP**, SSH + git pull, platform CLIs.
- **CDN** for static assets; caching; compression (gzip/Brotli); monitoring (uptime, logs, error tracking), backups, scaling (vertical vs horizontal), zero-downtime deployments (blue-green, rolling).

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| Web inventor | Tim Berners-Lee, CERN, 1989–91 |
| HTTP / HTTPS ports | 80 / 443 |
| HTTP | stateless request–response |
| Idempotent methods | GET, PUT, DELETE (and HEAD, OPTIONS) |
| 201 / 204 | created / no content |
| 301 / 302 / 304 | permanent / temporary redirect / not modified |
| 401 vs 403 | not authenticated vs not permitted |
| HTTP/2 | multiplexing, binary, header compression |
| HTTP/3 | QUIC over UDP |
| HTML5 semantic tags | header, nav, main, section, article, aside, footer |
| Specificity | inline > ID > class > element |
| border-box | width includes padding and border |
| Flexbox vs Grid | 1-D vs 2-D layout |
| rem vs em | root font size vs parent font size |
| Viewport meta | width=device-width, initial-scale=1 |
| Mobile-first | min-width media queries |
| === | strict equality, no coercion |
| let/const | block-scoped |
| Event loop | microtasks (promises) before macrotasks (setTimeout) |
| React | components, JSX, virtual DOM, props, state |
| Node.js | V8, non-blocking event-driven I/O |
| Express middleware | (req, res, next) |
| REST | stateless, resources via URIs, HTTP verbs |
| CORS | server header allows cross-origin calls |
| SQL injection defence | parameterised queries |
| XSS defence | output encoding + CSP |
| CSRF defence | tokens + SameSite cookies |
| Cookie flags | HttpOnly, Secure, SameSite |
| JWT | header.payload.signature (signed, not encrypted) |
| Password storage | bcrypt/Argon2 with salt |
| OAuth 2.0 / OIDC | delegated authorisation / identity |
| DNS A / CNAME / MX | IPv4 / alias / mail |
| PaaS examples | Heroku, Render, App Engine |
