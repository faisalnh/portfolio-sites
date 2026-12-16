import { typeSection } from './typing.mjs';
import { curveTerminal } from './crt.mjs';

document.addEventListener('DOMContentLoaded', initGuide);

function initGuide() {
    const steps = [...document.querySelectorAll('[data-terminal-step]')];
    const controls = document.getElementById('terminal-controls');
    const status = document.getElementById('terminal-status');
    const next = document.getElementById('terminal-next');
    const nextLine = document.getElementById('terminal-next-line');
    const complete = document.getElementById('terminal-complete');
    const screen = document.getElementById('crt-scroll');
    const boot = document.getElementById('crt-boot');
    const page = document.getElementById('top');
    const nav = document.querySelector('.topbar nav');
    const explore = document.querySelector('.hero .button');
    const footer = document.querySelector('footer');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let step = 0;
    let stopTyping;
    let stopBoot;
    let focusNext = false;

    function finishTyping() {
      stopTyping?.();
      stopTyping = undefined;
      nextLine.hidden = false;
      if (focusNext && document.activeElement === document.body) next.focus();
      focusNext = false;
      if (step < steps.length) {
        status.textContent = `[ ${step + 1}/${steps.length} ] ${step === steps.length - 1 ? 'End of tour.' : 'Ready for the next section.'}`;
      }
    }

    function renderGuide() {
      stopTyping?.();
      stopTyping = undefined;
      const guided = step < steps.length;
      steps.forEach((section, index) => { section.hidden = guided && index !== step; });
      controls.hidden = !guided;
      nav.hidden = guided;
      explore.hidden = guided;
      footer.hidden = guided;
      complete.hidden = guided;
      if (guided) {
        next.textContent = step === steps.length - 1 ? 'Next: Show full portfolio' : 'Next';
      }
      if (guided && !reducedMotion.matches && typeof Intl.Segmenter === 'function') {
        status.textContent = `[ ${step + 1}/${steps.length} ] Printing…`;
        nextLine.hidden = true;
        stopTyping = typeSection(steps[step], () => {
          stopTyping = undefined;
          finishTyping();
        });
      } else if (guided) {
        finishTyping();
      } else {
        focusNext = false;
      }
    }

    reducedMotion.addEventListener('change', ({ matches }) => {
      if (!matches) return;
      if (stopBoot) {
        stopBoot();
        startPortfolio();
      } else if (stopTyping) {
        finishTyping();
      }
    });
    next.addEventListener('click', () => {
      focusNext = document.activeElement === next;
      step += 1;
      renderGuide();
      if (step === steps.length) {
        document.querySelector('#work details').open = true;
        complete.focus({ preventScroll: true });
        screen.scrollTop = 0;
        return;
      }
      const section = steps[step];
      screen.scrollTop += section.getBoundingClientRect().top - screen.getBoundingClientRect().top - screen.clientTop;
    });
    function startPortfolio() {
      stopBoot = undefined;
      boot.hidden = true;
      page.hidden = false;
      screen.scrollTop = 0;
      renderGuide();
    }

    curveTerminal(screen);
    if (reducedMotion.matches || typeof Intl.Segmenter !== 'function') {
      startPortfolio();
    } else {
      page.hidden = true;
      boot.hidden = false;
      stopBoot = typeSection(boot, startPortfolio);
    }
}
