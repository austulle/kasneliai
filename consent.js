/* Kąsneliai: cookie consent + Meta Pixel + GA4 with Google Consent Mode v2.
   IDs live in config.js (KASNELIAI_PIXEL_ID, KASNELIAI_GA4_ID). Nothing loads, and no banner
   shows, until at least one ID is set. Trackers load only after the visitor accepts. */
(function () {
  var PIXEL = (window.KASNELIAI_PIXEL_ID || '').trim();
  var GA4 = (window.KASNELIAI_GA4_ID || '').trim();
  var KEY = 'kasneliai-consent';
  var enabled = !!(PIXEL || GA4);

  // Consent Mode v2 defaults: everything denied until the visitor chooses.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted',
    wait_for_update: 500
  });

  function read() { try { return localStorage.getItem(KEY); } catch (_) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (_) {} }

  var loaded = false;
  function loadTrackers() {
    if (loaded) return; loaded = true;
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    if (GA4) {
      var s = document.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4);
      document.head.appendChild(s);
      gtag('js', new Date());
      gtag('config', GA4);
    }
    if (PIXEL) {
      /* Meta Pixel base code */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', PIXEL);
      fbq('track', 'PageView');
    }
    document.dispatchEvent(new Event('kasneliai:trackers'));
  }

  // Fire a lead event now if trackers are on, otherwise once they load (e.g. on /aciu after consent).
  window.kasneliaiLead = function () {
    var fire = function () {
      try { if (window.fbq) fbq('track', 'Lead'); if (GA4) gtag('event', 'generate_lead'); } catch (_) {}
    };
    if (loaded) fire(); else document.addEventListener('kasneliai:trackers', fire, { once: true });
  };

  function banner() {
    if (document.getElementById('cookiebar')) return;
    var css = document.createElement('style');
    css.textContent =
      '#cookiebar{position:fixed;z-index:50;left:max(16px,env(safe-area-inset-left,0px));right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:560px;margin:0 auto;background:#111;color:#F2F2F0;border-radius:22px;padding:18px 20px;box-shadow:0 20px 50px -20px rgba(0,0,0,.5);font:15px/1.5 "Inter Tight","Helvetica Neue",system-ui,sans-serif;display:flex;flex-direction:column;gap:14px}' +
      '#cookiebar p{margin:0;color:rgba(242,242,240,.85)}#cookiebar a{color:#E6D7A6}' +
      '#cookiebar .cb-row{display:flex;gap:8px;flex-wrap:wrap}' +
      '#cookiebar button{font:inherit;font-weight:600;border:0;border-radius:999px;min-height:44px;padding:0 20px;cursor:pointer}' +
      '#cookiebar .cb-yes{background:#E6D7A6;color:#111}#cookiebar .cb-no{background:rgba(255,255,255,.12);color:#F2F2F0}' +
      '#cookiebar button:focus-visible{outline:2px solid #fff;outline-offset:2px}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.id = 'cookiebar'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Slapukų nustatymai');
    d.innerHTML = '<p>Naudojame slapukus, kad suprastume, kurios reklamos atveda žmones į šį puslapį (Meta ir Google Analytics). Juos įjungsime tik jums sutikus. <a href="/privatumas#slapukai">Daugiau</a></p>' +
      '<div class="cb-row"><button type="button" class="cb-yes">Sutinku</button><button type="button" class="cb-no">Tik būtini</button></div>';
    document.body.appendChild(d);
    d.querySelector('.cb-yes').addEventListener('click', function () { write('granted'); d.remove(); loadTrackers(); });
    d.querySelector('.cb-no').addEventListener('click', function () { var was = read(); write('denied'); d.remove(); if (was === 'granted') location.reload(); });
  }

  // "Slapukų nustatymai" links reopen the banner.
  window.kasneliaiCookieSettings = function () {
    if (!enabled) return;
    banner();
  };

  if (!enabled) return;
  var choice = read();
  function start() {
    document.querySelectorAll('[data-cookie-settings]').forEach(function (el) { el.hidden = false; });
    if (choice === 'granted') loadTrackers(); else if (choice !== 'denied') banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
