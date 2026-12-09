'use strict';
/** Server-rendered shell for /career; public/js/career.js draws every view into #career. */

function render() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<script src="/js/consent.js?v1"></script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Career Paths & Skill Assessment | EchoLens</title>
<meta name="description" content="Explore 12 technology career tracks, take a free skill assessment, see your strengths and gaps, and follow a personalised roadmap built from EchoLens courses.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0FBFA8">
<link rel="canonical" href="https://www.echolens.digital/career">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..650&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css?v1451">
<link rel="stylesheet" href="/css/career.css?v32">
</head>
<body class="career-page career-app">
<a class="cx-skip" href="#career">Skip to career content</a>
<header class="ca-header">
  <a class="ca-brand" href="/career" aria-label="EchoLens Career Paths"><img src="/img/logo.png" alt=""><span class="ca-name">ECHOLENS</span><span class="ca-sep">|</span><span class="ca-sub">Career Paths</span></a>
  <nav class="ca-links" aria-label="Site">
    <a href="/">Home</a><a href="/open#free">Courses</a><a href="/nsct">NSCT Prep</a><a href="/compiler">Compiler</a>
    <a class="ca-btn" id="signinBtn" data-public-login href="/login">Sign in</a>
  </nav>
</header>
<div class="ca-layout">
  <aside class="ca-side" aria-label="Career sections">
    <div class="ca-side-title">Career Paths</div>
    <nav id="caNav">
      <a href="#me" data-k="me">Dashboard</a>
      <a href="#discover" data-k="discover">Discover your career</a>
      <a href="#tracks" data-k="tracks">Explore careers</a>
      <a href="#report" data-k="report">Skill evidence</a>
      <a href="#roadmap" data-k="roadmap">Learning plan</a>
      <a href="#history" data-k="history">Learning history</a>
    </nav>
    <div class="ca-side-foot"><a href="/home">My Account</a><a href="/open#announcements">Announcements</a><a href="/open#feedback">Feedback</a></div>
  </aside>
  <main id="career" class="cr-wrap" tabindex="-1" aria-live="polite"><p class="cr-muted">Loading&hellip;</p></main>
</div>
<script src="/js/workflow-ui.js?v2"></script>
<script src="/js/coderunner.js?v1422"></script>
<script src="/js/career-ui.js?v4"></script>
<script src="/js/career-discovery.js?v4"></script>
<script src="/js/career-learning.js?v2"></script>
<script src="/js/career-curriculum.js?v3"></script>
<script src="/js/career.js?v14"></script>
</body>
</html>`;
}
module.exports = { render };
