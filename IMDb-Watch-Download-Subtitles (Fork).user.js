// ==UserScript==
// @name         IMDb Watch, Download & Subtitles (Fork)
// @namespace    https://www.imdb.com/
// @version      3.0.3.fork
// @description  Watch, Download and Subtitle buttons on IMDb title pages.
// @author       https://greasyfork.org/en/users/1083784-mrrobot, Myst1cX (fork)
// @license      MIT
// @match        *://*.imdb.com/title/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      www.themoviedb.org
// @connect      sub.wyzie.io
// @homepageURL  https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles
// @supportURL   https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles/issues
// @updateURL    https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Fork).user.js
// @downloadURL  https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Fork).user.js
// ==/UserScript==

// THIS USERSCRIPT IS NO LONGER AVAILABLE ON GREASYFORK - I REUPLOADED IT HERE AND REDIRECTED THE RAW URLS TO THIS GITHUB REPO. THE ORIGINAL AUTHOR IS CREDITED IN THE METADATA.
// ORIGINAL LINK: https://greasyfork.org/en/scripts/569920-imdb-watch-download-subtitles/versions
// CAN BE FOUND AT: https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Original).user.js

// WHAT THE FORK CHANGES:
//
// Watch and Download
// a. Download buttons point to dl.vidsrc.party instead of dl.vidsrc.vip.
// b. New watch sources: API (vaplayer.ru; VidAPI aka StreamIMDB), Up (vidup.to) and Vidy (vidy.st).
// c. Easy, King, Ify and Plus are kept, faded and struck through, under a collapsed "Discontinued" toggle.
// d. An episode's own page now uses the series id, season and episode for Watch, Download and Subs.
//
// Subtitles
// e. Subs offers two choices: Wyzie and Whisper.
// f. Wyzie uses your own API key instead of a built-in one. The key is masked, can be shown, changed or
//    removed, and is stored by the userscript manager.
// g. All languages in one search, with a remembered language picker. SRT, VTT and ASS, no 25-result limit,
//    and AI translations listed last.
// h. Hovering or pressing and holding a subtitle shows a high-contrast popup with file name, format and source.
// i. Downloads are saved as raw data, so non-English characters stay intact, and only from https links.
// j. Errors (rejected key, request limit, unreachable service, failed download) are named instead of
//    showing "No subtitles" or saving the reply as a subtitle file.
// k. Movie and episode pages share one menu. "Loading..." now shows on the episodes list too, the menu stays
//    open when clicked inside, and reopening it does not repeat a search that is still loading.
//
// Whisper page (whisper-subs.html)
// l. Extracts your video's audio in the browser with Mediabunny, saves it as a 16 kHz mono WAV and shows
//    the steps for making subtitles from it in PotPlayer. The file is not uploaded.

(function () {
  'use strict';
  function getImdbId() {
    return location.pathname.split('/').filter(Boolean)[1] || null;
  }
  function getSeasonFromUrl() {
    return parseInt(new URLSearchParams(location.search).get('season') || '1', 10);
  }
  function getTitleText() {
    return document.querySelector('title')?.textContent || '';
  }
  function getCleanTitle() {
    let title = getTitleText();
    title = title
      .replace(/- IMDb/i, '')
      .replace(/- Episode list/i, '')
      .replace(/- Episodes/i, '')
      .replace(/Episodes/i, '')
      .replace(/TV Series/i, '')
      .replace(/TV Mini Series/i, '')
      .trim();
    title = title.replace(/\s+\(/g, '(').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
    return title.replace(/[\\/:*?"<>|]/g, '');
  }
  function parseEpisode(card, defSeason) {
    const txt = card.querySelector('.ipc-title__text, .image, .info, .hover-over-image')?.textContent
      || card.textContent;
    let m = txt.match(/S(\d+)\.E(\d+)/i);
    if (m) return { s: +m[1], e: +m[2] };
    m = txt.match(/Episode\s+(\d+)/i);
    if (m) return { s: defSeason, e: +m[1] };
    return { s: defSeason, e: Array.from(card.parentNode.children).indexOf(card) + 1 };
  }
  // EPISODE-INFO-START
  // On an episode's own page the IMDb id in the URL is the episode's. The series id is taken from the page's
  // /title/<series>/episodes link (the same link the original script's episode guide relies on), and the
  // season and episode from the "S2.E4" label (the same pattern parseEpisode uses on the episodes list).
  let episodeWarned = false;
  // Shown once per page when an episode page could not be fully read, so you know which part to fix.
  function warnEpisode(missing) {
    if (episodeWarned) return;
    episodeWarned = true;
    const msg = `[IMDb Fork] Episode page: ${missing}. Showing movie links instead.`;
    console.warn(msg, location.href);
    const badge = document.createElement('div');
    badge.textContent = `⚠ ${msg} (click to dismiss)`;
    badge.style.cssText = 'position: fixed; bottom: 10px; left: 10px; max-width: 360px; padding: 8px 10px; background: #b91c1c; color: #fff; font: bold 12px Arial; border-radius: 6px; z-index: 10005; cursor: pointer;';
    badge.onclick = () => badge.remove();
    document.body.appendChild(badge);
  }
  function getEpisodePageInfo() {
    const pageId = getImdbId();
    let seriesId = null;
    for (const a of document.querySelectorAll('a[href*="/episodes"]')) {
      const m = (a.getAttribute('href') || '').match(/\/title\/(tt\d+)\/episodes/);
      if (m && m[1] !== pageId) { seriesId = m[1]; break; }
    }
    if (!seriesId) {
      // Diagnostic only (does not change behaviour): the title says episode but no series link was found.
      if (/TV Episode/i.test(getTitleText())) warnEpisode('no /title/<series>/episodes link found');
      return null;
    }
    const m = document.body.innerText.match(/S(\d+)\.E(\d+)/i);
    if (!m) { warnEpisode('series link found but no S#.E# label in the page text'); return null; }
    return { seriesId, s: +m[1], e: +m[2] };
  }
  // EPISODE-INFO-END
  const tmdbCache = new Map();
  function getTmdbInfo(imdbId) {
    if (!tmdbCache.has(imdbId)) {
      tmdbCache.set(imdbId, new Promise(resolve => {
        GM_xmlhttpRequest({
          method: 'HEAD',
          url: `https://www.themoviedb.org/redirect?external_source=imdb_id&external_id=${imdbId}`,
          onload(r) {
            try {
              const parts = new URL(r.finalUrl).pathname.split('/').filter(Boolean);
              if (parts.length >= 2 && (parts[0] === 'movie' || parts[0] === 'tv')) {
                const id = parseInt(parts[1].split('-')[0], 10);
                if (!isNaN(id)) return resolve({ type: parts[0], id });
              }
            } catch {}
            resolve(null);
          },
          onerror: () => resolve(null)
        });
      }));
    }
    return tmdbCache.get(imdbId);
  }
  const PLAYERS_IMDB = [
    {
      name: 'Src', color: '#125784', textColor: '#bad8eb',
      movie: id => `https://vsembed.ru/embed/movie/${id}`,
      tv: (id, s, e) => `https://vsembed.ru/embed/tv/${id}?season=${s}&episode=${e}`
    },
    {
      name: 'Rock', color: '#ff6b35', textColor: '#fff',
      movie: id => `https://vidrock.net/movie/${id}`,
      tv: (id, s, e) => `https://vidrock.net/tv/${id}/${s}/${e}`
    },
    {
      name: 'Fast', color: '#6C63FF', textColor: '#fff',
      movie: id => `https://vidfast.pro/movie/${id}?sub=en`,
      tv: (id, s, e) => `https://vidfast.pro/tv/${id}/${s}/${e}?sub=en`
    },
    {
      name: 'API', color: '#d97706', textColor: '#fff',
      movie: id => `https://vaplayer.ru/embed/movie/${id}`,
      tv: (id, s, e) => `https://vaplayer.ru/embed/tv/${id}/${s}/${e}`
    }
  ];
  const PLUS_PARAMS = 'autoplay=true&autonext=false&nextbutton=true&poster=true&title=true' +
    '&watchparty=false&chromecast=false&episodelist=true&servericon=true&setting=true&pip=false' +
    '&hideprimarycolor=true&hidesecondarycolor=true&hideiconcolor=true&hideprogresscontrol=true' +
    '&hideiconset=true&hideautonext=true&hidechromecast=true&hidepip=true' +
    '&primarycolor=6C63FF&secondarycolor=9F9BFF&iconcolor=FFFFFF' +
    '&logourl=https%3A%2F%2Fi.ibb.co%2F67wTJd9R%2Fpngimg-com-netflix-PNG11.png' +
    '&font=Roboto&fontcolor=FFFFFF&fontsize=22&opacity=0.5';
  // Order matters: working sources first, then sources that look discontinued
  // (kept in the code, struck-through, collapsed under "Discontinued").
  const PLAYERS_TMDB = [
    {
      name: 'Up', color: '#0f766e', textColor: '#fff',
      movie: id => `https://vidup.to/movie/${id}`,
      tv: (id, s, e) => `https://vidup.to/tv/${id}/${s}/${e}`
    },
    {
      name: 'Vidy', color: '#DC2626', textColor: '#fff',
      movie: id => `https://www.vidy.st/movie/${id}?color=DC2626`,
      tv: (id, s, e) => `https://www.vidy.st/tv/${id}/${s}/${e}?color=DC2626&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true`
    },
    {
      name: 'Easy', color: '#125784', textColor: '#fff', deprecated: true,
      movie: id => `https://player.videasy.net/movie/${id}`,
      tv: (id, s, e) => `https://player.videasy.net/tv/${id}/${s}/${e}?nextEpisode=true&episodeSelector=true`
    },
    {
      name: 'King', color: '#ff6b35', textColor: '#fff', deprecated: true,
      movie: id => `https://www.vidking.net/embed/movie/${id}`,
      tv: (id, s, e) => `https://www.vidking.net/embed/tv/${id}/${s}/${e}?nextEpisode=true&episodeSelector=true`
    },
    {
      name: 'Ify', color: '#e91e63', textColor: '#fff', deprecated: true,
      movie: id => `https://player.vidify.top/embed/movie/${id}?poster=true&chromecast=false&pip=false`,
      tv: (id, s, e) => `https://player.vidify.top/embed/tv/${id}/${s}/${e}?poster=true&chromecast=false&pip=false`
    },
    {
      name: 'Plus', color: '#6C63FF', textColor: '#fff', deprecated: true,
      movie: id => `https://player.vidplus.to/embed/movie/${id}?${PLUS_PARAMS}`,
      tv: (id, s, e) => `https://player.vidplus.to/embed/tv/${id}/${s}/${e}?${PLUS_PARAMS}`
    }
  ];
  function createPlayerBtn(name, bgColor, textColor, url, deprecated) {
    const btn = document.createElement('button');
    btn.textContent = name;
    if (deprecated) {
      btn.style.textDecoration = 'line-through';
      btn.style.opacity = '0.55';
    }
    Object.assign(btn.style, {
      display: 'block', width: '100%',
      padding: '4px 10px', margin: '2px 0',
      background: bgColor, color: textColor,
      border: 'none', borderRadius: '6px',
      fontWeight: 'bold', fontSize: '13px',
      cursor: 'pointer', textAlign: 'center'
    });
    btn.addEventListener('click', e => { e.stopPropagation(); window.open(url, '_blank'); });
    return btn;
  }
  function appendTmdbPlayers(dd, getUrl) {
    const toggle = document.createElement('button');
    const group = document.createElement('div');
    const line = document.createElement('div');
    line.style.cssText = 'border-top: 1px solid #ccc; margin: 4px 0 2px;';
    toggle.textContent = 'Discontinued ▸';
    toggle.style.cssText = 'display: block; width: 100%; margin: 2px 0; padding: 4px 10px; background: #fee2e2; color: #b91c1c; border: none; border-radius: 6px; font-weight: bold; font-size: 11px; white-space: nowrap; cursor: pointer; text-align: center;';
    group.style.display = 'none';
    toggle.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const open = group.style.display === 'none';
      group.style.display = open ? 'block' : 'none';
      toggle.textContent = open ? 'Discontinued ▾' : 'Discontinued ▸';
    });
    PLAYERS_TMDB.forEach(p => (p.deprecated ? group : dd).appendChild(
      createPlayerBtn(p.name, p.color, p.textColor, getUrl(p), p.deprecated)
    ));
    dd.append(line, toggle, group);
  }
  function makePlayerDropdown(extraCSS) {
    const dd = document.createElement('div');
    dd.style.cssText = `
      background: white; border: 1px solid #ccc; border-radius: 6px;
      padding: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      min-width: 80px; display: none; flex-direction: column; ${extraCSS}
    `;
    return dd;
  }
  function attachToggle(triggerBtn, dd, scopeEl) {
    let closeListener = null;
    triggerBtn.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const isOpen = dd.style.display === 'flex';
      if (isOpen) {
        dd.style.display = 'none';
        if (closeListener) { document.removeEventListener('click', closeListener); closeListener = null; }
      } else {
        dd.style.display = 'flex';
        setTimeout(() => {
          closeListener = ev => {
            if (!dd.contains(ev.target) && !triggerBtn.contains(ev.target)) {
              dd.style.display = 'none';
              document.removeEventListener('click', closeListener);
              closeListener = null;
            }
          };
          document.addEventListener('click', closeListener);
        }, 0);
      }
    });
  }
  const KEY_HELP_URL = 'https://docs.wyzie.io/subs/usage/api-keys';
  function getWyzieKey() {
    return GM_getValue('wyzieKey', '');
  }
  function buildWyzieUrl(id, s, e) {
    let url = `https://sub.wyzie.io/search?id=${id}&format=srt,vtt,ass&source=opensubtitles,subf2m&key=${encodeURIComponent(getWyzieKey())}`;
    if (s && e) url += `&season=${s}&episode=${e}`;
    return url;
  }
  function describeError(status, json) {
    if (status === 401 || status === 403) return 'Key rejected';
    if (status === 402 || status === 429) return 'Request limit reached';
    return (json && json.message) || `Subtitle service error (${status})`;
  }
  function fetchWyzie(url, cb) {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      onload: r => {
        let json = null;
        try { json = JSON.parse(r.responseText); } catch {}
        if (Array.isArray(json)) {
          return cb(json.map(item => ({
            url: item.url,
            source: (item.source || '').toLowerCase(),
            fileName: item.fileName || null,
            format: (item.format || 'srt').toLowerCase(),
            lang: item.language || 'other',
            langName: item.display || item.language || 'Other',
            ai: item.ai === true
          })).filter(s => s.url));
        }
        if (r.status === 404) return cb([]);
        cb([], describeError(r.status, json));
      },
      onerror: () => cb([], 'Could not reach the subtitle service')
    });
  }
  function fetchText(url, cb) {
    if (!/^https:\/\//i.test(url)) return alert('Subtitle download failed: unsafe link');
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      responseType: 'blob',
      onload: r => {
        if (r.status === 200) return cb(r.response);
        const fail = body => {
          let json = null;
          try { json = JSON.parse(body); } catch {}
          alert(`Subtitle download failed: ${describeError(r.status, json)}`);
        };
        if (r.response) r.response.text().then(fail, () => fail(''));
        else fail('');
      },
      onerror: () => alert('Subtitle download failed: could not reach the service')
    });
  }
  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  // Own tooltip: the browser's cannot be styled and does not show reliably on touch.
  let tip = null;
  function hideTip() {
    tip?.remove();
    tip = null;
  }
  function showTip(target, text) {
    hideTip();
    tip = document.createElement('div');
    tip.className = 'sub-tip';
    tip.textContent = text;
    tip.style.cssText = 'position: fixed; z-index: 2147483647; max-width: 260px; padding: 6px 9px; background: #111; color: #fff; border: 1px solid #fff; border-radius: 6px; font: bold 12px/1.4 Arial; white-space: pre-line; overflow-wrap: anywhere; pointer-events: none; box-shadow: 0 4px 12px rgba(0,0,0,0.4);';
    document.body.appendChild(tip);
    const at = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    tip.style.left = `${Math.max(4, Math.min(at.left + at.width / 2 - width / 2, document.documentElement.clientWidth - width - 4))}px`;
    tip.style.top = `${at.top >= height + 10 ? at.top - height - 6 : at.bottom + 6}px`;
  }
  // Mouse: hover. Touch: press and hold, which shows the tooltip without downloading.
  function attachTip(btn, text) {
    let timer = null;
    let held = false;
    const end = () => { clearTimeout(timer); hideTip(); };
    btn.style.userSelect = 'none';
    btn.style.setProperty('-webkit-touch-callout', 'none');
    btn.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') showTip(btn, text); });
    btn.addEventListener('pointerdown', ev => {
      held = false;
      if (ev.pointerType !== 'mouse') timer = setTimeout(() => { held = true; showTip(btn, text); }, 400);
    });
    btn.addEventListener('pointerup', ev => { if (ev.pointerType !== 'mouse') end(); });
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('contextmenu', ev => { if (held) ev.preventDefault(); });
    return () => { const wasHeld = held; held = false; end(); return wasHeld; };
  }
  function createSubButton(index, url, fallbackName, s, e, source, fileName, format) {
    const btn = document.createElement('button');
    btn.textContent = `Sub ${index}`;
    const isSubf2m = source === 'subf2m';
    Object.assign(btn.style, {
      padding: '6px',
      background: isSubf2m ? '#1a3a5c' : '#2e2e2e',
      color: '#fff',
      border: isSubf2m ? '1px solid #4a90d9' : 'none',
      borderRadius: '6px',
      fontWeight: 'bold',
      fontSize: '12px',
      cursor: 'pointer'
    });
    const dismissTip = attachTip(btn, [fileName, `Format: ${format.toUpperCase()}`, source && `Source: ${source}`].filter(Boolean).join('\n'));
    btn.onclick = ev => {
      ev.stopPropagation();
      if (dismissTip()) return; // the press was held to read the tooltip
      fetchText(url, txt => {
        let filename;
        if (isSubf2m) {
          const epTag = s && e ? `_S${String(s).padStart(2, '0')}E${String(e).padStart(2, '0')}` : '';
          filename = `${fallbackName}${epTag}_${index}_subf2m.${format}`;
        } else {
          filename = fileName || (() => {
            const epTag = s && e ? `_S${String(s).padStart(2, '0')}E${String(e).padStart(2, '0')}` : '';
            return `${fallbackName}${epTag}_${index}.${format}`;
          })();
        }
        downloadText(filename, txt);
      });
    };
    return btn;
  }
  function addSubMessage(box, text) {
    const msg = document.createElement('div');
    msg.textContent = text;
    msg.style.cssText = 'grid-column: span 2; font-size: 12px;';
    box.appendChild(msg);
  }
  function addKeyForm(box, id, s, e) {
    const input = document.createElement('input');
    input.value = getWyzieKey();
    // Masked with CSS, never type=password, so password managers leave the field alone.
    const cssMask = !!window.CSS?.supports?.('-webkit-text-security', 'disc');
    let hidden = true;
    const applyMask = () => {
      if (cssMask) input.style.setProperty('-webkit-text-security', hidden ? 'disc' : 'none');
      else {
        // Fallback: blur the text
        input.style.color = hidden ? 'transparent' : '#111';
        input.style.textShadow = hidden ? '0 0 6px #111' : 'none';
      }
    };
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = 'Paste Wyzie API key';
    input.style.cssText = 'width: 100%; box-sizing: border-box; font-size: 12px; padding: 4px 26px 4px 4px; color: #111; background: #fff; border: 1px solid #ccc; border-radius: 4px;';
    applyMask();
    const save = document.createElement('button');
    save.textContent = 'Save';
    save.style.cssText = 'padding: 4px; font-size: 12px; font-weight: bold; background: #125784; color: #fff; border: none; border-radius: 6px; cursor: pointer;';
    save.onclick = () => {
      if (!input.value.trim()) return;
      GM_setValue('wyzieKey', input.value.trim());
      renderWyzie(box, id, s, e);
    };
    const help = document.createElement('a');
    help.textContent = 'Get a key';
    help.href = KEY_HELP_URL;
    help.target = '_blank';
    help.rel = 'noopener';
    help.style.cssText = 'align-self: stretch; display: flex; align-items: center; justify-content: center; padding: 4px; font-size: 12px; font-weight: bold; color: #125784; background: #e3eef6; border-radius: 6px; text-decoration: none;';
    const field = document.createElement('div');
    field.style.cssText = 'grid-column: span 2; position: relative;';
    const eye = document.createElement('button');
    eye.type = 'button';
    eye.textContent = '👁';
    eye.title = 'Show key';
    eye.style.cssText = 'position: absolute; right: 2px; top: 50%; transform: translateY(-50%); background: none; border: none; padding: 0 3px; font-size: 13px; cursor: pointer; opacity: 0.45;';
    eye.onclick = () => {
      hidden = !hidden;
      applyMask();
      eye.title = hidden ? 'Show key' : 'Hide key';
      eye.style.opacity = hidden ? '0.45' : '1';
    };
    field.append(input, eye);
    box.append(field, save, help);
    if (getWyzieKey()) {
      const remove = document.createElement('button');
      remove.textContent = 'Remove saved key';
      remove.style.cssText = 'grid-column: span 2; background: none; border: none; color: #b91c1c; font-size: 10px; text-decoration: underline; cursor: pointer;';
      remove.onclick = () => {
        GM_setValue('wyzieKey', '');
        box.dataset.state = '';
        renderWyzie(box, id, s, e);
      };
      box.appendChild(remove);
    }
  }
  const WHISPER_PAGE_URL = 'https://myst1cx.github.io/IMDb-Watch-Download-Subtitles/whisper/whisper-subs.html';
  // The Wyzie/Whisper choice is as narrow as the Watch menu; the key form and results use two columns.
  function layoutSubs(box, compact) {
    Object.assign(box.style, compact
      ? { gridTemplateColumns: '1fr', gap: '0', padding: '4px', minWidth: '80px' }
      : { gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', padding: '6px', minWidth: '140px' });
  }
  function renderSubs(box, id, s, e) {
    layoutSubs(box, true);
    hideTip();
    box.textContent = '';
    box.dataset.state = '';
    [
      { name: 'Wyzie', color: '#125784', textColor: '#bad8eb', open: () => renderWyzie(box, id, s, e) },
      { name: 'Whisper', color: '#0f766e', textColor: '#fff', open: () => window.open(WHISPER_PAGE_URL, '_blank', 'noopener') }
    ].forEach(option => {
      const btn = document.createElement('button');
      btn.textContent = option.name;
      btn.style.cssText = `margin: 2px 0; padding: 4px 10px; background: ${option.color}; color: ${option.textColor}; border: none; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer;`;
      btn.onclick = ev => {
        ev.stopPropagation();
        option.open();
      };
      box.appendChild(btn);
    });
  }
  function renderWyzie(box, id, s, e) {
    layoutSubs(box, false);
    box.textContent = '';
    if (!getWyzieKey()) return addKeyForm(box, id, s, e);
    box.dataset.state = 'loading';
    addSubMessage(box, 'Loading...');
    fetchWyzie(buildWyzieUrl(id, s, e), (subs, error) => {
      box.textContent = '';
      box.dataset.state = error ? '' : 'done';
      const back = document.createElement('button');
      back.textContent = '‹ Back';
      back.style.cssText = 'grid-column: span 2; justify-self: start; background: none; border: none; padding: 0; color: #666; font-size: 11px; cursor: pointer;';
      back.onclick = () => renderSubs(box, id, s, e);
      box.appendChild(back);
      if (error) {
        addSubMessage(box, error);
        return addKeyForm(box, id, s, e);
      }
      if (!subs.length) addSubMessage(box, 'No subtitles');
      const baseName = getCleanTitle();
      // All languages arrive in one search; the picker only filters them, so switching costs nothing.
      const list = document.createElement('div');
      list.addEventListener('scroll', hideTip);
      list.style.cssText = 'grid-column: span 2; display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; max-height: 45vh; overflow-y: auto;';
      const picker = document.createElement('select');
      picker.style.cssText = 'grid-column: span 2; font-size: 12px; padding: 3px; background: #fff; color: #111;';
      const names = new Map(subs.map(sub => [sub.lang, sub.langName]));
      [...names].sort((x, y) => x[1].localeCompare(y[1])).forEach(([code, name]) => {
        picker.add(new Option(`${name} (${subs.filter(sub => sub.lang === code).length})`, code));
      });
      picker.add(new Option('All languages', ''));
      const saved = GM_getValue('subLang', 'en');
      picker.value = saved === '' || names.has(saved) ? saved : names.has('en') ? 'en' : '';
      const show = () => {
        hideTip();
        list.textContent = '';
        const counters = {};
        subs.filter(sub => !picker.value || sub.lang === picker.value).sort((x, y) => x.ai - y.ai).forEach(sub => {
          const src = sub.source || 'other';
          counters[src] = (counters[src] || 0) + 1;
          const btn = createSubButton(counters[src], sub.url, `${baseName}.${sub.lang}${sub.ai ? '.ai' : ''}`, s, e, sub.source, sub.fileName, sub.format);
          btn.textContent = picker.value ? `Sub ${counters[src]}` : `${sub.lang} ${counters[src]}`;
          if (sub.ai) btn.textContent = picker.value ? 'AI' : `${sub.lang} AI`;
          list.appendChild(btn);
        });
      };
      picker.onchange = () => { GM_setValue('subLang', picker.value); show(); };
      if (subs.length) {
        show();
        box.append(picker, list);
      }
      const change = document.createElement('button');
      change.textContent = 'Change key';
      change.style.cssText = 'grid-column: span 2; background: none; border: none; color: #666; font-size: 10px; text-decoration: underline; cursor: pointer;';
      change.onclick = () => {
        box.textContent = '';
        box.dataset.state = '';
        addKeyForm(box, id, s, e);
      };
      box.appendChild(change);
    });
  }
  function buildSubDropdown(card, id, s, e) {
    const box = document.createElement('div');
    box.className = 'wyzie-dd';
    box.style.cssText = `
      position: absolute; right: 8px; bottom: 50%;
      background: white; color: #111; border: 1px solid #ccc; border-radius: 6px;
      padding: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10000; display: grid; grid-template-columns: repeat(2, 1fr);
      gap: 6px; min-width: 140px;
    `;
    box.addEventListener('click', ev => ev.stopPropagation());
    card.appendChild(box);
    renderSubs(box, id, s, e);
    return box;
  }
  function insertEpisodeWatchButtons() {
    const imdbId = getImdbId();
    if (!imdbId) return;
    const season = getSeasonFromUrl();
    const tmdbPromise = getTmdbInfo(imdbId);
    document.querySelectorAll('.episode-item-wrapper, .list_item').forEach(card => {
      if (card.querySelector('.watch-ep-btn')) return;
      const ep = parseEpisode(card, season);
      if (!ep) return;
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const dd = makePlayerDropdown('position: absolute; right: 8px; bottom: 50%; z-index: 10000;');
      PLAYERS_IMDB.forEach(p => dd.appendChild(
        createPlayerBtn(p.name, p.color, p.textColor, p.tv(imdbId, ep.s, ep.e))
      ));
      const btn = document.createElement('button');
      btn.className = 'watch-ep-btn';
      btn.textContent = 'Watch';
      Object.assign(btn.style, {
        position: 'absolute', right: '8px', bottom: '8px',
        padding: '4px 10px', background: '#125784', color: '#bad8eb',
        border: 'none', cursor: 'pointer', fontWeight: 'bold',
        borderRadius: '6px', fontSize: '12px', zIndex: '9999', opacity: '0.95'
      });
      attachToggle(btn, dd, card);
      card.appendChild(dd);
      card.appendChild(btn);
      tmdbPromise.then(info => {
        if (!info || info.type !== 'tv' || dd.dataset.tmdbDone) return;
        dd.dataset.tmdbDone = '1';
        appendTmdbPlayers(dd, p => p.tv(info.id, ep.s, ep.e));
      });
    });
  }
  function insertEpisodeDownloadButtons() {
    const imdbId = getImdbId();
    if (!imdbId) return;
    const season = getSeasonFromUrl();
    document.querySelectorAll('.episode-item-wrapper, .list_item').forEach(card => {
      if (card.querySelector('.vf-dl-btn')) return;
      const ep = parseEpisode(card, season);
      if (!ep) return;
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const btn = document.createElement('a');
      btn.className = 'vf-dl-btn';
      btn.textContent = 'Download';
      btn.href = `https://dl.vidsrc.party/tv/${imdbId}/${ep.s}/${ep.e}`;
      btn.target = '_blank';
      Object.assign(btn.style, {
        position: 'absolute', right: '8px', bottom: '36px',
        padding: '4px 10px', background: '#125784', color: '#bad8eb',
        border: 'none', cursor: 'pointer', fontWeight: 'bold',
        borderRadius: '6px', fontSize: '12px', zIndex: '9999',
        opacity: '0.95', textDecoration: 'none', display: 'block'
      });
      card.appendChild(btn);
    });
  }
  function insertEpisodeSubButtons() {
    const imdbId = getImdbId();
    if (!imdbId) return;
    const season = getSeasonFromUrl();
    document.querySelectorAll('.episode-item-wrapper, .list_item').forEach(card => {
      if (card.querySelector('.wyzie-btn')) return;
      const ep = parseEpisode(card, season);
      if (!ep) return;
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const btn = document.createElement('button');
      btn.className = 'wyzie-btn';
      btn.textContent = 'Subs';
      Object.assign(btn.style, {
        position: 'absolute', right: '8px', bottom: '64px',
        padding: '4px 10px', background: '#2e2e2e', color: '#fff',
        border: 'none', cursor: 'pointer', fontWeight: 'bold',
        borderRadius: '6px', fontSize: '12px', zIndex: '9999'
      });
      let dropdown = null;
      btn.onclick = ev => {
        ev.stopPropagation();
        ev.preventDefault();
        if (dropdown) { dropdown.remove(); dropdown = null; return; }
        dropdown = buildSubDropdown(card, imdbId, ep.s, ep.e);
      };
      document.addEventListener('click', ev => {
        if (dropdown && !dropdown.contains(ev.target)) { dropdown.remove(); dropdown = null; }
      });
      card.appendChild(btn);
    });
  }
  function styleEpisodeGuide() {
    const link = document.querySelector('a[href*="/episodes"]');
    if (!link || link.dataset.wbStyled) return;
    link.textContent = 'Episode guide (Watch)';
    Object.assign(link.style, {
      display: 'inline-block', padding: '8px 12px',
      marginLeft: '4px', marginRight: '6px',
      background: '#125784', color: '#bad8eb',
      fontWeight: 'bold', borderRadius: '6px', textDecoration: 'none'
    });
    link.dataset.wbStyled = 'true';
  }
  function addMovieWatchButton() {
    if (document.getElementById('watch-main-btn')) return;
    const imdbId = getImdbId();
    if (!imdbId) return;
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; bottom: 10px; right: 10px; z-index: 10003; font-family: Arial;';
    const ep = getEpisodePageInfo();
    const dd = makePlayerDropdown('position: absolute; right: 0; bottom: 100%; margin-bottom: 4px; z-index: 10004;');
    PLAYERS_IMDB.forEach(p => dd.appendChild(
      createPlayerBtn(p.name, p.color, p.textColor, ep ? p.tv(ep.seriesId, ep.s, ep.e) : p.movie(imdbId))
    ));
    const btn = document.createElement('button');
    btn.id = 'watch-main-btn';
    btn.textContent = 'Watch';
    Object.assign(btn.style, {
      padding: '10px 14px', background: '#125784', color: '#bad8eb',
      border: 'none', borderRadius: '6px', fontWeight: 'bold',
      cursor: 'pointer', filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.2))'
    });
    attachToggle(btn, dd, container);
    container.appendChild(dd);
    container.appendChild(btn);
    document.body.appendChild(container);
    getTmdbInfo(ep ? ep.seriesId : imdbId).then(info => {
      if (!info) return;
      if (ep) {
        if (info.type === 'tv') appendTmdbPlayers(dd, p => p.tv(info.id, ep.s, ep.e));
      } else if (info.type === 'movie') {
        appendTmdbPlayers(dd, p => p.movie(info.id));
      }
    });
  }
  function addMovieDownloadButton() {
    if (document.getElementById('vf-dl-main-btn')) return;
    const imdbId = getImdbId();
    if (!imdbId) return;
    const btn = document.createElement('a');
    btn.id = 'vf-dl-main-btn';
    btn.textContent = 'Download';
    const ep = getEpisodePageInfo();
    btn.href = ep
      ? `https://dl.vidsrc.party/tv/${ep.seriesId}/${ep.s}/${ep.e}`
      : `https://dl.vidsrc.party/movie/${imdbId}`;
    btn.target = '_blank';
    Object.assign(btn.style, {
      fontFamily: 'Arial', position: 'fixed', bottom: '60px', right: '10px',
      padding: '10px 14px', background: '#125784', color: '#bad8eb',
      border: 'none', cursor: 'pointer', fontWeight: 'bold',
      borderRadius: '6px', zIndex: '10001', display: 'block',
      textDecoration: 'none', filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.2))'
    });
    document.body.appendChild(btn);
  }
  function addMovieSubButton() {
    if (document.getElementById('wyzie-movie-btn')) return;
    const imdbId = getImdbId();
    if (!imdbId) return;
    const container = document.createElement('div');
    container.id = 'wyzie-movie-container';
    container.style.cssText = 'position: fixed; bottom: 110px; right: 10px; z-index: 10002; font-family: Arial;';
    const btn = document.createElement('button');
    btn.id = 'wyzie-movie-btn';
    btn.textContent = 'Subs';
    Object.assign(btn.style, {
      padding: '10px 14px', background: '#2e2e2e', color: '#fff',
      border: 'none', borderRadius: '6px', fontWeight: 'bold',
      cursor: 'pointer', filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.2))'
    });
    const dd = document.createElement('div');
    dd.id = 'wyzie-movie-dd';
    dd.style.cssText = `
      position: absolute; right: 0; bottom: 100%; margin-bottom: 4px;
      background: white; border: 1px solid #ccc; border-radius: 6px;
      padding: 6px; display: none; color: #111;
      grid-template-columns: repeat(2, 1fr); gap: 6px;
      min-width: 140px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10003;
    `;
    btn.onclick = e => {
      e.stopPropagation();
      dd.style.display = dd.style.display === 'grid' ? 'none' : 'grid';
      if (dd.style.display === 'grid' && !dd.dataset.state) {
        const ep = getEpisodePageInfo();
        if (ep) renderSubs(dd, ep.seriesId, ep.s, ep.e); else renderSubs(dd, imdbId);
      }
    };
    dd.addEventListener('click', ev => ev.stopPropagation());
    document.addEventListener('click', ev => {
      if (!container.contains(ev.target)) dd.style.display = 'none';
    });
    container.appendChild(dd);
    container.appendChild(btn);
    document.body.appendChild(container);
  }
  function init() {
    document.addEventListener('pointerdown', hideTip, true);
    const titleText = getTitleText();
    const isEpisodes = location.pathname.includes('/episodes');
    const isTvSeries = titleText.includes('TV Series') || titleText.includes('TV Mini Series');
    if (isEpisodes) {
      insertEpisodeWatchButtons();
      insertEpisodeDownloadButtons();
      insertEpisodeSubButtons();
      new MutationObserver(() => {
        insertEpisodeWatchButtons();
        insertEpisodeDownloadButtons();
        insertEpisodeSubButtons();
      }).observe(document.body, { childList: true, subtree: true });
    } else if (isTvSeries) {
      styleEpisodeGuide();
    } else {
      addMovieWatchButton();
      addMovieDownloadButton();
      addMovieSubButton();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
