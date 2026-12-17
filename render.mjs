function escape(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, character => entities[character]);
}

function httpsLink(url, label) {
  if (!URL.canParse(url) || new URL(url).protocol !== 'https:') return '';
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`;
}

function metrics(items) {
  return `<dl class="metrics">${items.map(({ value, label }) => `
    <div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
}

export function renderPortfolio(content) {
  const { name, role, headline, intro, focus, strategy, achievement, studentCouncil, projects, progress, training, appreciation, archiveUrl, portrait } = content;
  return `<!doctype html>
<html lang="en" data-theme="terminal">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(intro)}">
  <title>${escape(name)} · Portfolio</title>
  <script type="module" src="./theme.js"></script>
  <link rel="stylesheet" href="./style.css">
</head>
<body>
  <svg class="crt-optics" width="0" height="0" aria-hidden="true">
    <filter id="crt-convex" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">
      <feImage id="crt-displacement-map" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="glass"/>
      <feDisplacementMap in="SourceGraphic" in2="glass" scale=".055" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </svg>
  <div class="crt-monitor">
    <div class="crt-screen">
      <div class="crt-scroll" id="crt-scroll" role="region" aria-label="Terminal output" tabindex="0">
      <pre id="crt-boot" class="crt-boot" aria-hidden="true" hidden>FN DISPLAY BIOS v1.0

Memory test ............. 640K OK
Checking drive C: ....... OK
Starting MS-DOS...

C:\\&gt;PORTFOLIO.BAT
Loading portfolio ........ OK<span class="boot-cursor">_</span></pre>
      <div class="page" id="top">
    <div class="terminal-title" aria-hidden="true">[ portfolio :: ~/faisal ]</div>
    <header class="topbar">
      <a class="brand" href="#top"><span aria-hidden="true">&gt;_</span> ${escape(name)}</a>
      <nav aria-label="Portfolio">
        <a href="#strategy">Strategic Plan</a><a href="#progress">Performance &amp; Achievements</a>
        ${training ? '<a href="#learning">Professional Development</a>' : ''}
        <a href="#appreciation">Appreciation</a>
      </nav>
    </header>
    <main>
      <p class="command" id="terminal-complete" tabindex="-1" hidden><span>$</span> cat ./portfolio.txt <span>— all sections</span></p>
      <section class="hero" aria-labelledby="headline" data-terminal-step>
        <div><p class="command" aria-hidden="true"><span>faisal@portfolio:~$</span> whoami</p>
          <div class="portrait-frame" role="region" aria-label="ASCII portrait of ${escape(name)}" tabindex="0">
            <pre class="terminal-portrait" aria-hidden="true">${escape(portrait)}</pre>
          </div>
          <p class="eyebrow">${escape(name)} / ${escape(role)}</p>
          <h1 id="headline">${escape(headline)}</h1><p class="intro">${escape(intro)}</p>
          ${focus ? `<h2 class="hero-focus">My Focus</h2><p>${escape(focus)}</p>` : ''}
          <a class="button" href="#work">Explore the work <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <section class="section" id="strategy" aria-labelledby="strategy-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> cat ./strategy.md</p>
        <h2 id="strategy-title">01 / Strategic Plan</h2>
        <p>${escape(strategy.summary)} The semester’s results are in <code>performance.log</code>.</p>
      </section>
      <section class="section progress" id="progress" aria-labelledby="progress-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> cat ./performance.log</p>
        <h2 id="progress-title">02 / Performance &amp; Achievements</h2>
        <p class="eyebrow">MAD Labs semester scorecard · ${escape(progress.period)}</p>
        <p>${escape(progress.summary)}</p>${metrics(progress.counts)}
        ${progress.appDevelopmentUrl ? `<p>${httpsLink(progress.appDevelopmentUrl, 'MAD Labs on GitHub')}</p>` : ''}
        <article class="project-grid">
          <p class="project-meta">Featured achievement</p>
          <h3>${escape(achievement.title)}</h3>
          <p class="measure">${escape(achievement.description)}</p>${achievement.metrics?.length ? metrics(achievement.metrics) : ''}
          ${achievement.contribution ? `<p><strong>My contribution:</strong> ${escape(achievement.contribution)}</p>` : ''}
          ${achievement.repositories?.map(({ url, label }) => `<p>${httpsLink(url, label)}</p>`).join('') ?? ''}
        </article>
        ${studentCouncil ? `<article class="project-grid">
          <p class="project-meta">Featured achievement</p>
          <h3>Student Council Mentor</h3>
          <p><strong>My contribution:</strong> ${escape(studentCouncil.contribution)}</p>
          <ul>${studentCouncil.activities.map(({ label, url }) => `<li>${httpsLink(url, label) || escape(label)}</li>`).join('')}</ul>
        </article>` : ''}
        <div class="project-grid" id="work"><h3>Semester 1 deliveries</h3>${projects.map((project, index) => `
          <article class="project">
            <p class="project-meta"><span aria-hidden="true">[${String(index + 1).padStart(2, '0')}] </span>${escape(project.category)}</p>
            <h4>${escape(project.title)}</h4><p>${escape(project.description ?? '')}</p>
            <div class="project-access">${project.access === 'Public' ? httpsLink(project.url, 'Visit project') : 'Internal tool'}</div>
            ${project.evidence ? `<p>${httpsLink(project.evidence.url, project.evidence.label)}</p>` : ''}
          </article>`).join('')}
        </div>
      </section>
      ${training ? `<section class="section" id="learning" aria-labelledby="learning-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> ls ./certifications</p>
        <h2 id="learning-title">03 / Professional Development</h2>
        <p class="eyebrow">Training &amp; Certifications</p>
        <article class="project">
          <p class="project-meta">${escape(training.cohort)}</p>
          <h3>${escape(training.title)}</h3>
          <p>${escape(training.description)}</p>
          <p>${escape(training.followUp)}</p>
          <p class="project-access"><a href="./${encodeURIComponent(training.certificate)}" target="_blank" rel="noopener noreferrer">View certificate (opens in a new tab)</a></p>
        </article>
        ${training.project ? `<article class="project">
          <p class="project-meta">VIA26 follow-up project</p>
          <h3>${escape(training.project.title)}</h3>
          <p>${escape(training.project.description)}</p>
          <p class="project-access">${httpsLink(training.project.repository, 'Kudos repository (GitHub access required)')}</p>
        </article>` : ''}
      </section>` : ''}
      <section class="section" id="appreciation" aria-labelledby="appreciation-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> cat ./appreciation.log</p>
        <h2 id="appreciation-title">04 / Appreciation</h2>
        <p>${escape(appreciation)}</p>
      </section>
    <div id="terminal-controls" hidden>
        <p id="terminal-status" role="status" aria-atomic="true"></p>
        <p class="command" id="terminal-next-line" hidden><span aria-hidden="true">$</span> <button type="button" id="terminal-next">Next</button></p>
      </div>
    </main>
    <footer><span>${escape(name)} · ${escape(role)}</span>${httpsLink(archiveUrl, 'June 2026 portfolio archive')}</footer>
      </div>
      </div>
    </div>
    <div class="crt-panel" aria-hidden="true">
      <span class="crt-model">[ FN / DISPLAY 01 ]</span><span class="crt-vents"></span><span class="crt-power"></span>
    </div>
  </div>
</body>
</html>`;
}
