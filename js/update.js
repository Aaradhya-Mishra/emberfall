// Keeps the download button on the newest release without editing the page.
// On GitHub Pages it asks GitHub for the latest release of the same repository;
// if that fails (or anywhere else) it uses version.js.
(() => {
  'use strict';
  const all = (s) => document.querySelectorAll(s);
  const text = (s, t) => all(s).forEach(e => { e.textContent = t; });
  let shown = null;

  // the Android buttons appear only when a release really has an .apk
  function showApk(a) {
    all('[data-apk]').forEach(e => { if (a) { e.href = a.url; e.hidden = false; } else e.hidden = true; });
    all('[data-apk-box]').forEach(e => { e.hidden = !a; });
    text('[data-apk-size]', a && a.size ? ' \u00b7 ' + Math.round(a.size / 1048576) + ' MB' : '');
  }

  function show(r) {
    if (!r || !r.url) return;
    shown = r;
    showApk(r.apk);
    all('[data-dl]').forEach(a => { a.href = r.url; });
    text('[data-version]', r.version);
    text('[data-size-dot]', r.size ? ' \u00b7 ' + Math.round(r.size / 1048576) + ' MB' : '');
    text('[data-date]', r.date ? ', released ' + new Date(r.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '');
    text('[data-sha]', r.sha256 || '');
    all('[data-sha-row]').forEach(e => { e.hidden = !r.sha256; });
    const zip = /\.zip$/i.test(r.url);
    text('[data-step1]', zip ? 'Download the zip and unzip it somewhere normal, for example C:\\Games.' : 'Download the installer.');
    text('[data-step2]', zip ? 'Open the game folder and double-click the .exe file.' : 'Double-click it, follow the setup, then start Heliarch from your desktop.');
  }

  // "you.github.io/emberfall/" -> "you/emberfall"
  function repo() {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/i);
    const name = location.pathname.split('/')[1];
    return m ? m[1] + '/' + (name && !name.includes('.') ? name : location.hostname) : '';
  }

  async function check() {
    const slug = repo();
    if (!slug) return;
    try {
      const res = await fetch('https://api.github.com/repos/' + slug + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return;
      const rel = await res.json();
      const a = (rel.assets || []).find(x => /\.exe$/i.test(x.name)) || (rel.assets || []).find(x => /\.zip$/i.test(x.name));
      if (!a) return;
      const version = String(rel.tag_name || '').replace(/^v/, '');
      const k = (rel.assets || []).find(x => /\.apk$/i.test(x.name));
      const apk = k ? { url: k.browser_download_url, size: k.size } : null;
      if (shown && shown.url === a.browser_download_url && shown.sha256) return showApk(apk);
      show({ version, url: a.browser_download_url, size: a.size, sha256: String(a.digest || '').replace(/^sha256:/, ''), date: rel.published_at, apk });
    } catch { /* offline or rate limited: keep what version.js said */ }
  }

  show(window.EMBER_RELEASE);
  check();
  // a tab left open picks up a new release too (GitHub allows 60 checks an hour)
  setInterval(() => { if (!document.hidden) check(); }, 10 * 60 * 1000);
})();
