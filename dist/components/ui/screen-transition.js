/*
 * INNORA screen transitions, adapted from the supplied Corbel dashboard
 * by Code and Chill: AnimatePresence page exits and Land card entrances.
 * Uses the same EXPO / BACK curves with shorter distances and timings for
 * frequent desk operations. Native Web Animations keeps this app buildless.
 */
(() => {
  'use strict';

  const motionTokens = Object.freeze({
    duration: { exit: 160, enter: 420, fade: 280, reduced: 140 },
    easing: { expo: 'cubic-bezier(0.16, 1, 0.3, 1)', calm: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    distance: { exit: -8, title: 8, card: 16 },
    scale: 0.985,
    delay: { enter: 40, stagger: 35, max: 140 },
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  const outgoing = new Set();

  function cancel() {
    animations.forEach(animation => animation.cancel());
    animations.clear();
    outgoing.forEach(element => element.remove());
    outgoing.clear();
  }

  function play(element, frames, options, onFinish = () => {}) {
    if (!element || typeof element.animate !== 'function') {
      onFinish();
      return;
    }
    const animation = element.animate(frames, { fill: 'both', ...options });
    animations.add(animation);
    const finish = () => {
      animations.delete(animation);
      onFinish();
      // Release fill effects so focus, printing, and later renders use CSS.
      animation.cancel();
    };
    animation.finished.then(finish, finish);
  }

  function shouldAnimate() {
    return !reducedMotion.matches && !(navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
  }

  function enter(view, delay = 0) {
    const fullMotion = shouldAnimate();
    play(view, [{ opacity: 0 }, { opacity: 1 }], {
      duration: fullMotion ? motionTokens.duration.fade : motionTokens.duration.reduced,
      easing: motionTokens.easing.calm,
      delay: fullMotion ? delay : 0,
    });
    if (!fullMotion) return;

    const title = view.querySelector('h1');
    play(title, [
      { transform: `translateY(${motionTokens.distance.title}px)` },
      { transform: 'translateY(0)' },
    ], { duration: motionTokens.duration.enter, easing: motionTokens.easing.expo, delay });

    // Animate outer cards only; nested panels and table rows move with them.
    const cards = [...view.querySelectorAll('.metric, .panel')]
      .filter(card => !card.parentElement.closest('.panel'))
      .filter(card => {
        const bounds = card.getBoundingClientRect();
        return bounds.top < window.innerHeight && bounds.bottom > 0;
      });
    cards.forEach((card, index) => play(card, [
      { opacity: 0, transform: `translateY(${motionTokens.distance.card}px) scale(${motionTokens.scale})` },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], {
      duration: motionTokens.duration.enter,
      easing: motionTokens.easing.expo,
      delay: delay + Math.min(index * motionTokens.delay.stagger, motionTokens.delay.max),
    }));
  }

  function rememberFocus(view) {
    const element = document.activeElement;
    if (!view?.contains(element)) return null;
    const attribute = ['id', 'name', 'aria-label', 'placeholder', 'onclick']
      .find(name => element.hasAttribute(name));
    if (!attribute) return null;
    return {
      tag: element.tagName, attribute, value: element.getAttribute(attribute),
      start: element.selectionStart, end: element.selectionEnd,
    };
  }

  function restoreFocus(view, saved) {
    if (!saved) return;
    const element = [...view.querySelectorAll(saved.tag)]
      .find(candidate => candidate.getAttribute(saved.attribute) === saved.value);
    element?.focus({ preventScroll: true });
    if (element && typeof saved.start === 'number') element.setSelectionRange(saved.start, saved.end);
  }

  function show(stage, html, key, focusSelector = 'h1') {
    const previous = stage.querySelector(':scope > .screen-view:not(.screen-leaving)');
    const changed = stage.dataset.screenKey !== key;
    const savedFocus = changed ? null : rememberFocus(previous);
    cancel();

    const view = document.createElement('div');
    view.className = 'screen-view';
    view.innerHTML = html;
    stage.replaceChildren(view);
    stage.dataset.screenKey = key;

    if (!changed) {
      restoreFocus(view, savedFocus);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    // Navigation is synchronous: rapid clicks always leave the newest page
    // active. The old screen is only a short-lived, noninteractive visual.
    if (previous && shouldAnimate() && typeof previous.animate === 'function' && 'inert' in previous) {
      previous.classList.add('screen-leaving');
      previous.inert = true;
      previous.setAttribute('aria-hidden', 'true');
      previous.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      outgoing.add(previous);
      stage.append(previous);
      play(previous, [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: `translateY(${motionTokens.distance.exit}px)` },
      ], {
        duration: motionTokens.duration.exit,
        easing: motionTokens.easing.calm,
      }, () => { previous.remove(); outgoing.delete(previous); });
    }

    enter(view, previous ? motionTokens.delay.enter : 0);
    const heading = view.querySelector(focusSelector);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  reducedMotion.addEventListener('change', cancel);
  window.addEventListener('beforeprint', cancel);
  window.addEventListener('pagehide', cancel);
  window.InnoraMotion = Object.freeze({ show, enter, cancel });
})();
