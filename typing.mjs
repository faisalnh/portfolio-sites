const duration = 5000;

export function charactersAt(total, elapsed) {
  return Math.floor(total * Math.min(1, Math.max(0, elapsed / duration)));
}

export function outputWeight(length, isPortrait) {
  return isPortrait ? Math.min(length, 160) : length;
}

export function typeSection(section, onComplete) {
  const segmenter = new Intl.Segmenter();
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  const lines = [];
  let total = 0;

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!node.data.trim()) continue;
    if (parent.closest('details:not([open])') && !parent.closest('summary')) continue;
    if (!parent.getClientRects().length) continue;

    const text = node.data;
    const isPortrait = parent.matches('.terminal-portrait');
    const ends = isPortrait ? null : [0, ...Array.from(segmenter.segment(text), ({ index, segment }) => index + segment.length)];
    const length = ends ? ends.length - 1 : text.length;
    const weight = outputWeight(length, isPortrait);
    lines.push({ node, text, ends, length, weight, start: total, visible: 0 });
    total += weight;
    node.data = '';
  }

  section.inert = true;
  const started = performance.now();
  let frame = requestAnimationFrame(draw);

  function stop() {
    cancelAnimationFrame(frame);
    for (const { node, text } of lines) node.data = text;
    section.inert = false;
  }

  function draw(now) {
    const count = charactersAt(total, now - started);
    for (const line of lines) {
      const fraction = Math.min(1, Math.max(0, (count - line.start) / line.weight));
      const visible = Math.floor(line.length * fraction);
      if (visible === line.visible) continue;
      line.node.data = line.text.slice(0, line.ends ? line.ends[visible] : visible);
      line.visible = visible;
    }
    if (count < total) {
      frame = requestAnimationFrame(draw);
    } else {
      stop();
      onComplete();
    }
  }

  return stop;
}
