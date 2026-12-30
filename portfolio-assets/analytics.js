/* Cloudflare Web Analytics: public portfolio only; exclude local previews and browser opt-out signals. */
(() => {
  if (location.hostname !== 'wellwellwell-m.github.io' || !location.pathname.startsWith('/meng-portfolio/')) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', '{"token":"42216e5214ee44de900e5e690fa43510"}');
  script.crossOrigin = 'anonymous';
  script.fetchPriority = 'low';
  document.body.appendChild(script);
})();
