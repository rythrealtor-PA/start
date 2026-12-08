/**
 * Wires the page together: fills the config-driven contact details, boots the
 * scroll stage, the listings carousel, and the contact form.
 */
import { CONFIG } from './config.js';
import { T, SITE_ROOT } from './i18n.js';
import { Stage } from './stage.js';
import { VideoSequence } from './video-sequence.js';
import { initDebug } from './debug.js';
import { initCarousel, card, testimonial } from './carousel.js';
import { loadListings, loadTestimonials } from './listings.js';
import { initContact } from './contact.js';
import { renderFooter, loadAnalytics } from './footer.js';
import { initCta } from './cta.js';

/**
 * The contact facts, social links and footer licence line are written into
 * index.html by tools/prerender.mjs (so they are in the HTML source, not only
 * injected here). Nothing to render; only drop the social list if it is empty.
 */
function tidySocial(root) {
  if (root && !root.querySelector('li')) root.remove();
}

function renderTopics(select) {
  select.append(
    ...T.topics.map((topic) => new Option(topic, topic)),
  );
}

function renderPortrait(img) {
  if (CONFIG.portrait) img.src = SITE_ROOT + CONFIG.portrait;
  img.alt = T.portraitAlt(CONFIG.name);
}

function renderBrandMarks() {
  const team = document.querySelector('[data-team-mark]');
  const broker = document.querySelector('[data-broker-mark]');
  if (CONFIG.team) team.alt = CONFIG.team; else team.closest('.footer__brand').remove();
  // The brokerage mark is a logo image or, until one arrives, the name as text.
  if (!CONFIG.brokerage) broker.closest('.footer__brand').remove();
  else if (broker.tagName === 'IMG') broker.alt = CONFIG.brokerage;
}

function renderContactLinks() {
  document.querySelectorAll('[data-email-link]').forEach((el) => {
    el.href = `mailto:${CONFIG.contact.email}`;
    el.textContent = CONFIG.contact.email;
  });
  document.querySelectorAll('[data-phone-link]').forEach((el) => {
    el.textContent = CONFIG.contact.phone;
    if (CONFIG.contact.phoneHref) {
      el.href = `tel:${CONFIG.contact.phoneHref}`;
    } else {
      // No number yet — keep the text visible but do not offer a dead link.
      el.removeAttribute('href');
    }
  });
  // Icon-only links (the floating call button) keep their contents.
  document.querySelectorAll('[data-phone-href]').forEach((el) => {
    if (CONFIG.contact.phoneHref) el.href = `tel:${CONFIG.contact.phoneHref}`;
    else el.remove();
  });
}

/** Fills one carousel from its data file, or says so in place if it cannot. */
function hydrate(name, load, renderItem, failureMessage) {
  const root = document.querySelector(`[data-carousel="${name}"]`);
  // The usual case: the cards are already in the HTML. Use them as they are.
  if (root.querySelector('[data-carousel-item]')) {
    initCarousel(root, null, renderItem);
    return;
  }
  // Fallback for HTML that has not been regenerated: load the data file.
  load()
    .then((items) => {
      // Nothing to show (e.g. between listings): drop the whole section rather
      // than leave a heading over an empty row.
      if (!items.length) {
        root.hidden = true;
        return;
      }
      initCarousel(root, items, renderItem);
    })
    .catch((error) => {
      console.error(`[${name}]`, error);
      root.querySelector('[data-carousel-status]').textContent = failureMessage;
    });
}

function boot() {
  document.querySelectorAll('[data-name]').forEach((el) => {
    el.textContent = CONFIG.name;
  });
  document.documentElement.classList.remove('no-js');

  tidySocial(document.querySelector('[data-social]'));
  renderTopics(document.querySelector('#topic'));
  renderPortrait(document.querySelector('[data-portrait]'));
  renderContactLinks();
  renderBrandMarks();
  renderFooter();

  // Both carousels read their data over the network, so they fill in a moment
  // after the rest of the page. Everything else is already rendered. They load
  // independently, so one failing does not take the other down.
  hydrate('listings', loadListings, card, T.listingsDown);
  hydrate('testimonials', loadTestimonials, testimonial, T.testimonialsDown);
  initContact(document.querySelector('[data-contact-form]'));

  initCta(document.querySelector('[data-cta]'));
  loadAnalytics();

  const stage = new Stage({
    section: document.querySelector('[data-stage]'),
    canvas: document.querySelector('[data-stage-canvas]'),
    title: document.querySelector('[data-stage-title]'),
    cue: document.querySelector('[data-stage-cue]'),
    progressBar: document.querySelector('[data-stage-progress]'),
    // Laptops and desktops scrub a real video (decoded by the GPU's video
    // engine); phones keep the stills. The page opts in with data-hero="video"
    // on <html> — remove it to put every visitor back on the stills.
    useVideo:
      document.documentElement.dataset.hero === 'video' &&
      window.matchMedia('(min-width: 768px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      VideoSequence.pickSource() !== null,
  });
  stage.init();

  // Exposed so the scroll animation can be driven and inspected from a test
  // harness (and from the console when tuning the pacing).
  window.__stage = stage;
  initDebug(stage);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
