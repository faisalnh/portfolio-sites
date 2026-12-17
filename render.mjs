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
  const { name, role, headline, intro, focus, achievement, projects, progress, training, archiveUrl, portrait } = content;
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
      <nav aria-label="Portfolio"><a href="#work">Work</a><a href="#progress">Impact</a>${training ? '<a href="#learning">Training</a>' : ''}</nav>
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
      <section class="feature" aria-labelledby="feature-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> cat ./achievement.md</p>
        <p class="eyebrow">01 / MAD Labs · Featured achievement</p>
        <h2 id="feature-title">${escape(achievement.title)}</h2>
        <p class="measure">${escape(achievement.description)}</p>${achievement.metrics?.length ? metrics(achievement.metrics) : ''}
        ${achievement.repositories?.map(({ url, label }) => `<p>${httpsLink(url, label)}</p>`).join('') ?? ''}
      </section>
      <section class="section" id="work" aria-labelledby="work-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> ls ./projects</p>
        <p class="eyebrow">02 / MAD Labs · Projects</p><h2 id="work-title">Semester 1 deliveries</h2>
        <div class="project-grid">${projects.map((project, index) => `
          <article class="project">
            <p class="project-meta"><span aria-hidden="true">[${String(index + 1).padStart(2, '0')}] </span>${escape(project.category)}</p>
            <h3>${escape(project.title)}</h3><p>${escape(project.description ?? '')}</p>
            <div class="project-access">${project.access === 'Public' ? httpsLink(project.url, 'Visit project') : 'Internal tool'}</div>
          </article>`).join('')}
        </div>
      </section>
      <section class="section progress" id="progress" aria-labelledby="progress-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> cat ./impact.log</p>
        <p class="eyebrow">03 / Impact · ${escape(progress.period)}</p><h2 id="progress-title">MAD Labs semester scorecard</h2><p>${escape(progress.summary)}</p>${metrics(progress.counts)}
      </section>
      ${training ? `<section class="section" id="learning" aria-labelledby="learning-title" data-terminal-step>
        <p class="command" aria-hidden="true"><span>$</span> ls ./certifications</p>
        <p class="eyebrow">04 / Professional learning</p><h2 id="learning-title">Training &amp; Certifications</h2>
        <article class="project">
          <p class="project-meta">${escape(training.cohort)}</p>
          <h3>${escape(training.title)}</h3>
          <p>${escape(training.description)}</p>
          <p>${escape(training.followUp)}</p>
          <p class="project-access"><a href="./${encodeURIComponent(training.certificate)}" target="_blank" rel="noopener noreferrer">View certificate (opens in a new tab)</a></p>
        </article>
      </section>` : ''}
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
