// ==UserScript==
// @name         IMDb Watch, Download & Subtitles (Fork)
// @namespace    https://www.imdb.com/
// @version      3.0.23.fork
// @description  Watch, Download and Subtitle buttons on IMDb title pages.
// @icon         https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/logo/imdb-watch-logo.png
// @author       https://greasyfork.org/en/users/1083784-mrrobot, Myst1cX (fork)
// @license      MIT
// @match        *://*.imdb.com/title/*
// @match        https://www.showbox.media/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_info
// @grant        GM_openInTab
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_addStyle
// @connect      www.themoviedb.org
// @connect      www.showbox.media
// @connect      www.febbox.com
// @connect      www.febcloud.com
// @connect      sub.wyzie.io
// @connect      opensubtitles-v3.strem.io
// @connect      subs5.strem.io
// @connect      *
// @require      https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.min.js#sha256=cfc70cc9e9fc63d071919e087670abc760c8fd1bc889b88588026e4d22193bbe
// @require      https://cdn.jsdelivr.net/npm/artplayer@5.4.0/dist/artplayer.js#sha256=f1db1fa3406aa6d41baa7c554749429a8e79f99d56a794bde23345eb9c07573f
// @require      https://cdn.jsdelivr.net/npm/artplayer-plugin-jassub@1.1.0/dist/artplayer-plugin-jassub.js#sha256=271d5284e5246fbd04575526510b3e381e5e60d414c030acecce92fcf2e9b10a
// @homepageURL  https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles
// @supportURL   https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles/issues
// @updateURL    https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Fork).user.js
// @downloadURL  https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Fork).user.js
// ==/UserScript==

// THE ORIGINAL USERSCRIPT IS NO LONGER AVAILABLE ON GREASYFORK - I REUPLOADED IT AND REDIRECTED THE RAW URLS TO MY GITHUB REPO. THE ORIGINAL AUTHOR IS CREDITED IN THE METADATA.
// OLD LINK TO THE ORIGINAL USERSCRIPT: https://greasyfork.org/en/scripts/569920-imdb-watch-download-subtitles/versions
// ARCHIVED AT: https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles (Original).user.js

// THIS USERSCRIPT IS A FORK OF THE ORIGINAL.
// WHAT THE FORK VERSION CHANGES:

// Watch and Download
// a. Download opens a menu: VidSrc (dl.vidsrc.party, replacing dl.vidsrc.vip), Nxsha (nxsha.space/dl), Streamrip (streamrip.fun) or VidVault (vidvault.to). Fast opens vidfast.vc instead of vidfast.pro.
// b. New watch sources: Beam (embed.beamcube.top; IMDb id, so added right away, listed first), API (vaplayer.ru; VidAPI aka StreamIMDB), Feb (Febbox, also febcloud; uses your own Febbox
//    token, entered like the Wyzie key), Up (vidup.to), Vidy (vidy.st), Rift (vidrift.net; its player also has
//    a Download button that lists the files found for the title), Cine (cinesrc.st), Next (vidnext.pro), Frame
//    (framextv.app), Nxsha (nxsha.space) and Vix (vixsrc.to). Rift, Cine, Next and Frame use TMDB ids, so their
//    buttons are added after the TMDB lookup. Nxsha and Vix use the IMDb id, so their buttons are added right away,
//    with no lookup.
//    Feb opens a popup where you first pick the source: ShowBox, the share saved for this title, or a share link you
//    paste. Nothing is looked up before you choose. It then lists every quality, each with Watch (plays in the page),
//    Download (opens the m3u8/mp4 link) and Copy. Links are never opened by themselves. Its footer links (Change
//    token, Remove token, Back) show only where they apply. No field takes focus until you click or tap it, and the
//    popup shrinks to stay above a phone keyboard.
//    For ShowBox, a tab opens with the title already searched. Tap the right result and its share link goes back to
//    IMDb and the tab closes. If the tab shows a check, pass it there. Userscript managers that cannot open and
//    follow a tab match the title automatically instead.
// c. Easy, King, Ify and Plus are kept, faded and struck through, under a "Retired" tab. The "Active" and "Retired"
//    tabs sit at the bottom of the Watch menu and stay put; they appear with the TMDB-based sources. The menu never
//    grows past the visible screen: if one column does not fit it switches to two, and if that is still too tall the
//    list scrolls above the tabs. On an episode list, the three menus open just above that episode's buttons (or below
//    them if there is more room there) and are sized to that space, without moving the page. The Watch, Download and Subs menus are all capped to the visible screen (dvh).
// d. An episode's own page now uses the series id, season and episode for Watch, Download and Subs.
//
// Subtitles
// G. The coloured "Episode guide (Watch)" link on a series page is reapplied whenever IMDb redraws it.
// e. Subs offers three choices: Wyzie, OpenSubtitles (no key; a language picker with the number of subtitles per language, and download buttons) and Whisper.
// f. Wyzie uses your own API key instead of a built-in one. The key is masked, can be shown, changed or
//    removed, and is stored by the userscript manager. A "Source" list marks each source Free or Pro and shows only
//    the ones your key can use. Only the source you pick is searched. The list starts on "Pick a source…", so
//    nothing is searched until you choose; the choice and its results are then kept until the player is closed
//    (in the Subs button menu, until that menu is rebuilt). The Wyzie search screen and the Subs menu show how many
//    requests your key has left (free keys: left today out of 1,000; other keys: just the count). It is read once per
//    page load from Wyzie's free /usage (and once more after a free key's daily reset), then changes only from the
//    balance header of each search and download, so it never costs a request or polls.
// g. All languages of the picked source in one search, with a remembered language picker. SRT, VTT and ASS, no
//    25-result limit, and AI translations listed last.
// h. Hovering or pressing and holding a subtitle shows a high-contrast popup with file name, format and source.
// i. Downloads are saved as raw data, so non-English characters stay intact, and only from https links.
// j. Errors (rejected key, key on hold, Pro-only source, request limit, unreachable service, failed download) are named instead of
//    showing "No subtitles" or saving the reply as a subtitle file.
// k. Movie and episode pages share one menu. "Loading..." now shows on the episodes list too, the menu stays
//    open when clicked inside, and reopening it does not repeat a search that is still loading. The Wyzie and
//    OpenSubtitles result lists draw their own scrollbar, which looks the same whether or not the mouse is on it. The Watch,
//    Download and Subs menus open in the same spot, and opening one closes the others.
//
// Whisper page (whisper-subs.html)
// l. Whisper opens a separate page (whisper-subs.html, on this project's GitHub Pages) in a new tab. Choose a video
//    (and the audio track, if it has several): the page extracts that audio in the browser with Mediabunny, reading
//    MKV and similar files and decoding AC-3 and DTS too, and saves it as a 16 kHz mono WAV named after the video. It
//    then shows the steps for making subtitles from it in PotPlayer (Faster-Whisper-XXL, large-v3-turbo). The video
//    is not uploaded; the page only loads its libraries from jsDelivr.
//
// Player (Feb > Watch)
// m. ArtPlayer, with hls.js for HLS streams (loaded with the Febbox Referer): speed, picture-in-picture,
//    fullscreen, mobile gestures, plus Quality and Audio buttons when a stream offers a choice. MP4, WebM and HLS
//    can be watched; other formats such as MKV are download only.
//    Web fullscreen keeps the video inside the player window, so it no longer goes black or leaves a black player
//    behind after closing.
// n. Resume: each movie or episode continues where you left off, with a "Start over" button. Saved after the first
//    30 seconds, cleared past 95%, for the last 100 videos.
// o. Subtitle menu (CC button, or C) in the style of ArtPlayer's settings: show or hide (V), First subtitle and
//    Second subtitle. Reads SRT, VTT and ASS/SSA.
// p. Each Track list has its own "Add subtitle", which fills that slot: search Wyzie (same key and language
//    memory; both slots share the source you picked and its results), search OpenSubtitles (w), load a file or paste an
//    https link. Every added file stays listed for both. A file dropped on the video is listed, and shown only if nothing is selected.
// q. Double subtitles: the second is always plain text (even from an ASS file), at the top or bottom.
// r. Each subtitle has its own delay, size, height, colour, edge (outline, box or none; the box has its own opacity
//    slider) and encoding. Z / X shift the first one by 0.1 s. Colours are presets or your own (picker with Done and
//    Cancel, recent colours, and "Pick from screen" where the browser supports it).
// s. "Move by dragging" in either subtitle's Appearance places it anywhere on the video, by mouse or touch.
//    While dragging, it snaps softly to the centre and to straight lines from where you started (guide lines show;
//    pull past them to go free). Shift locks one direction, Alt drags without snapping, the arrow keys nudge it, and
//    Centre puts it back in the horizontal middle. The subtitle menu stays closed until you are done.
// t. Remembered between sessions, for both subtitles: size, height, colour, edge, box opacity, dragged position, and
//    (second subtitle) top or bottom. Also the ASS Styled or Plain choice. Delay and loaded subtitle files are not
//    remembered; they last only while the player is open.
// u. ASS in the first slot is drawn with JASSUB (libass in WebAssembly) so fonts, colours and positions are kept,
//    with a Plain text switch. Its worker, wasm and font are downloaded only when a styled ASS file is first shown,
//    and are checked against pinned SHA-256 hashes. The only bundled font is Liberation Sans, so an ASS file with
//    characters it cannot draw (Chinese, Japanese, Korean, Arabic, Hebrew, Thai and similar) opens as plain text
//    automatically, using your browser's fonts instead of showing boxes; Styled forces it anyway. If the page does
//    not allow the worker, it also falls back to plain text and says so.
// v. In the player's subtitle menu, a Download button sits at the right of every Wyzie search result (it downloads
//    the file without loading it) and of every listed track (it saves the file as it was loaded). Both save the
//    original bytes, so non-English characters stay intact, and add .srt, .vtt or .ass if the name has no extension.
//    In both search screens (Wyzie and OpenSubtitles), the title and pickers stay at the top and only the results
//    scroll, below them.
// w. "Add subtitle" labels "Search Wyzie" with "Key needed" and also has "Search OpenSubtitles", below it, labelled
//    "No key needed". OpenSubtitles needs no key: it asks Stremio's public
//    OpenSubtitles add-on for the movie or episode being played. It has a remembered language picker, and each result
//    can be loaded or downloaded.
// x. Each track under "Track" has a remove button before its download button. It takes the file off both Track menus
//    (and off the screen if it was showing). Search results are not affected.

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
      // Beam (embed.beamcube.top, from fli.cx): takes IMDb or TMDB ids, no key. sub=en prefers English subtitles; color matches its button.
      name: 'Beam', color: '#f1b248', textColor: '#000',
      movie: id => `https://embed.beamcube.top/embed/movie/${id}?sub=en&color=f1b248`,
      tv: (id, s, e) => `https://embed.beamcube.top/embed/tv/${id}/${s}/${e}?sub=en&color=f1b248`
    },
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
      movie: id => `https://vidfast.vc/movie/${id}?sub=en`,
      tv: (id, s, e) => `https://vidfast.vc/tv/${id}/${s}/${e}?sub=en`
    },
    {
      name: 'API', color: '#d97706', textColor: '#fff',
      movie: id => `https://vaplayer.ru/embed/movie/${id}`,
      tv: (id, s, e) => `https://vaplayer.ru/embed/tv/${id}/${s}/${e}`
    },
    {
      // Nxsha: takes IMDb or TMDB ids, no key. sub=en prefers English subtitles; disable_app_ad hides its app advert.
      name: 'Nxsha', color: '#C026D3', textColor: '#fff',
      movie: id => `https://nxsha.space/embed/movie/${id}?sub=en&disable_app_ad=true`,
      tv: (id, s, e) => `https://nxsha.space/embed/tv/${id}/${s}/${e}?sub=en&disable_app_ad=true`
    },
    {
      // VixSrc: takes IMDb or TMDB ids, no key. primaryColor matches its button; lang=en prefers the English audio track.
      name: 'Vix', color: '#65A30D', textColor: '#fff',
      movie: id => `https://vixsrc.to/movie/${id}?primaryColor=65A30D&lang=en`,
      tv: (id, s, e) => `https://vixsrc.to/tv/${id}/${s}/${e}?primaryColor=65A30D&lang=en`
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
  // (kept in the code, struck-through, under the "Retired" tab).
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
      // VidRift: TMDB ids, no key. download=1 adds the player's own Download button (the files found for the title).
      name: 'Rift', color: '#7C3AED', textColor: '#fff',
      movie: id => `https://embed.vidrift.net/embed/movie/${id}?brandColor=7C3AED&download=1`,
      tv: (id, s, e) => `https://embed.vidrift.net/embed/tv/${id}/${s}/${e}?brandColor=7C3AED&download=1`
    },
    {
      // CineSrc: TMDB ids, no key. Its "febbox" parameter is deliberately not used: it would hand your Febbox token to a third party.
      name: 'Cine', color: '#0891B2', textColor: '#fff',
      movie: id => `https://cinesrc.st/embed/movie/${id}?color=%230891B2`,
      tv: (id, s, e) => `https://cinesrc.st/embed/tv/${id}?s=${s}&e=${e}&color=%230891B2`
    },
    {
      // VidNext: TMDB ids, no key. TV adds the episode list and auto-next.
      name: 'Next', color: '#16A34A', textColor: '#fff',
      movie: id => `https://vidnext.pro/movie/${id}?theme=16A34A`,
      tv: (id, s, e) => `https://vidnext.pro/tv/${id}/${s}/${e}?theme=16A34A&episodes=1&autonext=1`
    },
    {
      // frameXTV: TMDB ids, no key. Its defaults already turn on autoplay, skip intro and the episode drawer, so no parameters.
      name: 'Frame', color: '#DB2777', textColor: '#fff',
      movie: id => `https://framextv.app/embed/${id}`,
      tv: (id, s, e) => `https://framextv.app/embed/${id}/${s}/${e}`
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
  // FEBBOX-START
  // Feb source. Needs your own Febbox token (the value of your "ui" cookie). Flow: IMDb id -> TMDB title and year
  // -> ShowBox search -> Febbox share key -> files in the share -> quality links. The links are listed in a popup
  // and opened from there, because a tab opened after a slow lookup would be blocked as a popup.
  // Febbox also answers on febcloud.com (same service, renamed). The token is only ever sent to these two hosts;
  // a share link on any other domain is still read for its key but is looked up on these.
  const FEB_ORIGINS = ['https://www.febbox.com', 'https://www.febcloud.com'];
  const FEB_HOST_RE = /^(?:[\w-]+\.)*feb(?:box|cloud)\.com$/i;
  function febOriginOf(link) {
    try { const u = new URL(link); return FEB_HOST_RE.test(u.hostname) ? 'https://' + u.hostname.replace(/^(?:febbox|febcloud)\.com$/i, m => 'www.' + m) : ''; } catch { return ''; }
  }
  const SHOWBOX_ORIGIN = 'https://www.showbox.media';
  function getFebboxToken() {
    return String(GM_getValue('febboxToken', '') || '').trim();
  }
  function cleanFebboxToken(raw) {
    const t = String(raw || '').trim().replace(/^ui=/i, '').replace(/;.*$/, '');
    return /^ey[A-Za-z0-9_\-.%]{20,}$/.test(t) ? t : '';
  }
  // Febbox share keys you pasted (or that a ShowBox lookup found) are remembered per IMDb id, so ShowBox is only
  // needed once per title, and not at all when you supply the share link yourself.
  function febSavedShares() {
    try { return JSON.parse(GM_getValue('febboxShares', '{}')) || {}; } catch { return {}; }
  }
  function febSavedShare(id) {
    const v = febSavedShares()[id];
    if (!v) return null;
    return typeof v === 'string' ? { key: v, origin: '' } : v;   // earlier test builds stored just the key
  }
  function febSaveShare(id, share) {
    const all = febSavedShares();
    all[id] = { key: share.key, origin: share.origin || '' };
    GM_setValue('febboxShares', JSON.stringify(all));
  }
  function febForgetShare(id) {
    const all = febSavedShares();
    delete all[id];
    GM_setValue('febboxShares', JSON.stringify(all));
  }
  // Any domain works for the key (febbox.com, febcloud.com, or whatever it moves to next).
  function parseFebShare(raw) {
    const t = String(raw || '').trim();
    const m = t.match(/\/share\/([A-Za-z0-9]+)/i) || t.match(/^([A-Za-z0-9]{6,})$/);
    return m ? { key: m[1], origin: febOriginOf(t) } : null;
  }
  const FEB_HTML_HEADERS = { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': navigator.language || 'en-US,en;q=0.9' };
  function febError(kind, message) {
    const err = new Error(message);
    err.kind = kind;
    return err;
  }
  // Cookies are sent only when set here (anonymous: true keeps the browser's own cookies out of it).
  function febGet(url, opts = {}) {
    return new Promise((resolve, reject) => {
      const headers = Object.assign({}, opts.headers);
      const req = {
        method: 'GET', url, headers, timeout: 20000,
        // Only the Febbox calls (which carry your token) go cookie-free; ShowBox and TMDB keep the browser's own
        // cookies, which is what lets them pass a Cloudflare check you already cleared in this browser.
        anonymous: !!opts.token,
        onload: r => { r.febHost = new URL(url).host; r.febUrl = url; resolve(r); },
        onerror: () => reject(febError('network', 'Could not reach ' + new URL(url).host)),
        ontimeout: () => reject(febError('network', 'Timed out talking to ' + new URL(url).host))
      };
      if (opts.token) {
        if (typeof GM_info !== 'undefined' && GM_info.scriptHandler === 'Tampermonkey') req.cookie = 'ui=' + opts.token;
        else headers.Cookie = 'ui=' + opts.token;
      }
      GM_xmlhttpRequest(req);
    });
  }
  function febCheckStatus(r) {
    const host = r.febHost || 'the server';
    if (r.status >= 400) console.warn('[IMDb Fork] Feb: HTTP', r.status, r.febUrl);
    if (r.status === 401 || r.status === 403) {
      if (host.endsWith('febbox.com')) throw febError('auth', `Febbox answered ${r.status} (token expired or wrong, or Febbox blocked the request)`);
      throw febError('blocked', `${host} answered ${r.status} and blocked the request. Open https://${host}/ once in this browser, pass any check, then retry.`);
    }
    if (r.status === 429) throw febError('rate', `${host} is rate limiting you, try again in a minute`);
    if (r.status >= 500) throw febError('network', `${host} had a server error (${r.status})`);
  }
  function febJson(r) {
    try { return JSON.parse(r.responseText); } catch { return null; }
  }
  function febNorm(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Same measure and thresholds as the Stremio addon this was modelled on (Dice coefficient on bigrams).
  function febDice(a, b) {
    a = a.replace(/\s/g, '');
    b = b.replace(/\s/g, '');
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const counts = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const g = a.slice(i, i + 2);
      counts.set(g, (counts.get(g) || 0) + 1);
    }
    let hits = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const g = b.slice(i, i + 2);
      if (counts.get(g) > 0) { counts.set(g, counts.get(g) - 1); hits++; }
    }
    return (2 * hits) / (a.length + b.length - 2);
  }
  function febScore(candTitle, candYear, meta) {
    let score = febDice(febNorm(meta.title), febNorm(candTitle));
    if (meta.year && candYear) {
      const diff = Math.abs(candYear - meta.year);
      score += diff === 0 ? 0.15 : diff === 1 ? -0.05 : -0.35;
    }
    return score;
  }
  const FEB_MIN_SCORE = 0.72;
  const febMetaCache = new Map();
  function getTmdbMeta(info) {
    const key = info.type + info.id;
    if (!febMetaCache.has(key)) {
      const p = (async () => {
        const r = await febGet(`https://www.themoviedb.org/${info.type}/${info.id}?language=en-US`);
        const doc = new DOMParser().parseFromString(r.responseText || '', 'text/html');
        let raw = doc.querySelector('meta[property="og:title"]')?.getAttribute('content')
          || (doc.querySelector('title')?.textContent || '').replace(/\s*[—–-]\s*The Movie Database.*$/i, '');
        raw = raw.trim();
        // "Dune (2021)" or "Severance (TV Series 2022– )"
        const m = raw.match(/^(.*)\s+\((?:TV Series\s*)?(\d{4})?[^)]*\)$/);
        const meta = m ? { title: m[1].trim(), year: m[2] ? +m[2] : null } : { title: raw, year: null };
        if (!meta.title) throw febError('notfound', 'Could not read the title from TMDB');
        return meta;
      })();
      p.catch(() => febMetaCache.delete(key));
      febMetaCache.set(key, p);
    }
    return febMetaCache.get(key);
  }
  async function showboxSearch(title, get = febGet) {
    const r = await get(`${SHOWBOX_ORIGIN}/search?keyword=${encodeURIComponent(title)}`, { headers: FEB_HTML_HEADERS });
    febCheckStatus(r);
    if (r.status !== 200) return [];
    const doc = new DOMParser().parseFromString(r.responseText || '', 'text/html');
    const out = [];
    doc.querySelectorAll('a[href^="/movie/"], a[href^="/tv/"]').forEach(a => {
      const href = a.getAttribute('href') || '';
      const m = href.match(/^\/(movie|tv)\/[mt]-(.+?)-(\d{4})$/);
      if (!m || out.some(x => x.path === href)) return;
      out.push({ type: m[1], title: m[2].replace(/-/g, ' '), year: +m[3], path: href });
    });
    return out;
  }
  async function showboxShareKey(path, get = febGet, imdbId = '') {
    const page = await get(SHOWBOX_ORIGIN + path, { headers: FEB_HTML_HEADERS });
    febCheckStatus(page);
    const html = page.responseText || '';
    // The exact shape first, then a looser one (the Charcoal provider's) in case ShowBox reformats its page script.
    const m = html.match(/url:\s*'\/index\/share_link'[\s\S]{0,120}?data:\s*\{\s*'id':\s*(\d+)\s*,\s*'type':\s*(\d)\s*\}/)
      || html.match(/share_link['"][\s\S]{0,300}?['"]?id['"]?\s*:\s*(\d+)\s*,\s*['"]?type['"]?\s*:\s*(\d)/);
    if (!m) throw febError('notfound', 'ShowBox changed its title page (no share id found). Paste a share link instead.');
    const r = await get(`${SHOWBOX_ORIGIN}/index/share_link?id=${m[1]}&type=${m[2]}`, { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
    febCheckStatus(r);
    const j = febJson(r);
    const link = j && j.code === 1 && j.data && j.data.link;
    const imdbMatch = !!imdbId && new RegExp(`\\b${imdbId}\\b`).test(html);
    return link ? { key: String(link).split('/').filter(Boolean).pop(), origin: febOriginOf(String(link)), imdbMatch } : null;
  }
  async function febList(origin, shareKey, parentId, token) {
    const r = await febGet(`${origin}/file/file_share_list?share_key=${encodeURIComponent(shareKey)}&pwd=&parent_id=${parentId}&is_html=0`, {
      token, headers: { 'X-Requested-With': 'XMLHttpRequest', Referer: `${origin}/share/${shareKey}` }
    });
    febCheckStatus(r);
    const list = febJson(r)?.data?.file_list;
    return (Array.isArray(list) ? list : []).map(f => ({
      fid: String(f.fid), name: f.file_name || f.name || '', isDir: !!f.is_dir || f.type === 'folder'
    }));
  }
  const FEB_VIDEO_RE = /\.(mp4|mkv|avi|mov|webm|m3u8|ts)$/i;
  async function febWalk(origin, shareKey, parentId, token, depth) {
    let files = [];
    for (const f of await febList(origin, shareKey, parentId, token)) {
      if (!f.isDir) files.push(f);
      else if (depth < 2) files = files.concat(await febWalk(origin, shareKey, f.fid, token, depth + 1));
    }
    return files;
  }
  function febMatchesEpisode(name, s, e) {
    return new RegExp(`s0*${s}[ ._-]*e0*${e}(?!\\d)`, 'i').test(name)
      || new RegExp(`(?<!\\d)0*${s}x0*${e}(?!\\d)`, 'i').test(name);
  }
  async function febVideoFiles(origin, shareKey, ctx, token) {
    if (!ctx.tv) return (await febWalk(origin, shareKey, 0, token, 0)).filter(f => FEB_VIDEO_RE.test(f.name));
    const top = await febList(origin, shareKey, 0, token);
    const folder = top.find(f => f.isDir && (/season[^0-9]{0,3}0*(\d+)\b/i.exec(f.name) || [])[1] == ctx.s);
    const files = folder ? await febWalk(origin, shareKey, folder.fid, token, 1) : await febWalk(origin, shareKey, 0, token, 0);
    return files.filter(f => FEB_VIDEO_RE.test(f.name) && febMatchesEpisode(f.name, ctx.s, ctx.e));
  }
  // Tries the share's own host first, then the other Febbox host, and returns the first that lists matching files.
  async function febFindFiles(share, ctx, token) {
    const origins = [share.origin, ...FEB_ORIGINS].filter((o, i, all) => o && all.indexOf(o) === i);
    let lastErr = null;
    for (const origin of origins) {
      try {
        const files = await febVideoFiles(origin, share.key, ctx, token);
        if (files.length) return { origin, files };
      } catch (err) { lastErr = err; }
    }
    if (lastErr) throw lastErr;
    return null;
  }
  async function febQualities(origin, shareKey, fid, token) {
    const r = await febGet(`${origin}/console/video_quality_list?fid=${encodeURIComponent(fid)}&share_key=${encodeURIComponent(shareKey)}`, {
      token, headers: { 'X-Requested-With': 'XMLHttpRequest', Referer: `${origin}/share/${shareKey}` }
    });
    febCheckStatus(r);
    const html = febJson(r)?.html;
    if (typeof html !== 'string') return [];
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return Array.from(doc.querySelectorAll('.file_quality')).map(el => ({
      url: el.getAttribute('data-url') || '',
      quality: el.getAttribute('data-quality') || 'ORG',
      size: el.querySelector('.size')?.textContent.trim() || ''
    })).filter(l => /^https:\/\//i.test(l.url));
  }
  const FEB_QUALITY_ORDER = { '2160p': 0, '1080p': 1, '720p': 2, '480p': 3, '360p': 4, ORG: 5 };
  function febSortLinks(links) {
    const hls = l => /\.m3u8(\?|$)/i.test(l.url);
    return links.sort((a, b) => (hls(a) - hls(b))
      || ((FEB_QUALITY_ORDER[a.quality] ?? 9) - (FEB_QUALITY_ORDER[b.quality] ?? 9)));
  }
  async function febboxResolve(ctx, token, setStatus, source) {
    setStatus('Finding the title…');
    const info = await getTmdbInfo(ctx.id);
    if (!info) throw febError('notfound', 'Could not map this IMDb id to TMDB');
    if (info.type === 'tv' && !ctx.tv) throw febError('notfound', 'This is a series page. Use Watch on an episode.');
    if (info.type !== (ctx.tv ? 'tv' : 'movie')) throw febError('notfound', 'Title type does not match');
    let sawFiles = false;
    const tryShare = async share => {
      const found = await febFindFiles(share, ctx, token);
      if (!found) return null;
      sawFiles = true;
      setStatus('Getting links…');
      const links = [];
      for (const f of found.files.slice(0, 3)) {
        try { (await febQualities(found.origin, share.key, f.fid, token)).forEach(l => links.push(Object.assign(l, { file: f.name }))); }
        catch (err) { if (err.kind === 'auth' || err.kind === 'rate') throw err; }
        await new Promise(res => setTimeout(res, 300));
      }
      if (!links.length) return null;
      febSaveShare(ctx.id, { key: share.key, origin: found.origin });   // remember the host that worked
      return febSortLinks(links);
    };
    if (source === 'saved') {
      const saved = febSavedShare(ctx.id);
      setStatus('Using the saved Febbox share…');
      const links = saved && await tryShare(saved);
      if (links) return links;
      throw sawFiles
        ? febError('nolinks', 'Febbox returned no links. The token may be expired or the account out of quota.')
        : febError('notfound', ctx.tv ? 'No file for this episode in the saved share' : 'No video file in the saved share');
    }
    const meta = await getTmdbMeta(info);
    setStatus('Searching ShowBox…');
    const job = { meta, type: info.type, imdbId: ctx.id };
    const shares = canUseShowboxTab() ? await showboxViaTab(job, setStatus) : await showboxShares(job, febGet);
    for (const share of shares) {
      setStatus('Opening the Febbox share…');
      const links = await tryShare(share);
      if (links) return links;
    }
    throw sawFiles
      ? febError('nolinks', 'Febbox returned no links. The token may be expired or the account out of quota.')
      : febError('notfound', ctx.tv ? 'No file for this episode in the matching share' : 'No video file in the matching share');
  }
  // Share links of the best ShowBox matches. A page carrying the IMDb id goes first.
  async function showboxShares({ meta, type, imdbId }, get) {
    const ranked = (await showboxSearch(meta.title, get))
      .filter(r => r.type === type)
      .map(r => ({ r, score: febScore(r.title, r.year, meta) }))
      .filter(x => x.score >= FEB_MIN_SCORE)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    if (!ranked.length) throw febError('notfound', `No confident ShowBox match for "${meta.title}"`);
    const shares = [];
    for (const { r } of ranked) {
      const share = await showboxShareKey(r.path, get, imdbId);
      if (share) shares.push(share);
      if (share && share.imdbMatch) break;
    }
    return shares.sort((a, b) => b.imdbMatch - a.imdbMatch);
  }
  // SHOWBOXTAB-START
  // ShowBox can block requests made by the userscript manager while the site itself opens fine. So you pick the title
  // in a ShowBox tab (this script also matches showbox.media) and its share link comes back through GM storage.
  function canUseShowboxTab() {
    return typeof GM_openInTab === 'function' && typeof GM_addValueChangeListener === 'function';
  }
  function showboxViaTab(job, setStatus) {
    return new Promise((resolve, reject) => {
      const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      let tab = null;
      let done = false;
      const finish = (fn, value) => {
        if (done) return;
        done = true;
        GM_removeValueChangeListener(listener);
        try { if (tab && !tab.closed) tab.close(); } catch {}
        fn(value);
      };
      const listener = GM_addValueChangeListener('febResult', (name, oldValue, newValue) => {
        let res = null;
        try { res = JSON.parse(newValue); } catch {}
        if (!res || res.nonce !== nonce) return;
        if (res.waiting) return setStatus('ShowBox wants a check. Pass it in the ShowBox tab.');
        if (res.error) return finish(reject, febError(res.kind, res.error));
        finish(resolve, res.shares);
      });
      GM_setValue('febJob', JSON.stringify(Object.assign({ nonce }, job)));
      setStatus('Pick the title in the ShowBox tab…');
      tab = GM_openInTab(`${SHOWBOX_ORIGIN}/search?keyword=${encodeURIComponent(job.meta.title)}#febjob=${nonce}`, { active: true, insert: true, setParent: true });
      if (tab) tab.onclose = () => finish(reject, febError('blocked', 'The ShowBox tab was closed before it finished.'));
    });
  }
  // Runs on showbox.media, and does nothing unless this tab was opened by the Feb button.
  async function showboxHelper() {
    // sessionStorage keeps the job if passing a check reloads the page without the #febjob part.
    let nonce = (location.hash.match(/febjob=([a-z0-9]+)/) || [])[1];
    try {
      if (nonce) sessionStorage.setItem('febjob', nonce);
      else nonce = sessionStorage.getItem('febjob');
    } catch {}
    let job = null;
    try { job = JSON.parse(GM_getValue('febJob', '')); } catch {}
    if (!nonce || !job || job.nonce !== nonce) return;
    const send = data => GM_setValue('febResult', JSON.stringify(Object.assign({ nonce, at: Date.now() }, data)));
    const note = document.createElement('div');
    note.id = 'feb-note';
    note.style.cssText = 'position: fixed; bottom: 10px; left: 10px; right: 10px; z-index: 2147483647; padding: 10px; background: #111; color: #fff; border: 1px solid #fff; border-radius: 8px; font: bold 13px Arial; text-align: center; pointer-events: none;';
    document.body.appendChild(note);
    const say = text => { note.textContent = text; };
    // A result opening in a new tab would lose the job, so results always open in this one.
    document.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href]');
      if (!a || !/^\/(movie|tv)\/[mt]-/.test(a.getAttribute('href'))) return;
      ev.preventDefault();
      ev.stopPropagation();
      location.assign(a.href);
    }, true);
    const picked = location.pathname.match(/^\/(movie|tv)\/[mt]-/);
    if (!picked) return say(`Tap the right result for "${job.meta.title}".`);
    if (picked[1] !== job.type) return say(`This is not a ${job.type === 'tv' ? 'series' : 'movie'}. Go back and pick another result.`);
    say('Getting the share link…');
    const pageGet = async url => {
      const headers = url.includes('/index/share_link') ? { 'X-Requested-With': 'XMLHttpRequest' } : {};
      const res = await fetch(url, { credentials: 'include', headers });
      return { status: res.status, responseText: await res.text(), febHost: new URL(url).host, febUrl: url };
    };
    try {
      const share = await showboxShareKey(location.pathname, pageGet);
      if (!share) return say('No share link for this one. Go back and pick another result.');
      send({ shares: [share] });
    } catch (err) {
      // Blocked here means the tab is showing a check; this runs again when the page reloads after it.
      if (err.kind === 'blocked') { send({ waiting: true }); say('ShowBox wants a check. Pass it, then reload.'); }
      else say(`${err.message} Go back and pick another result.`);
    }
  }
  // SHOWBOXTAB-END
  // FEBPLAY-START
  // Watch in the browser, in ArtPlayer (@require above). hls.js plays the HLS qualities; MP4 links play in the video element.
  // Febbox's video hosts want a Febbox Referer, which a page cannot set, so hls.js loads every playlist and segment
  // through GM_xmlhttpRequest instead of the page's own fetch (this is why the script has "@connect *": the video
  // hosts are not known in advance). Your token is never sent to them; only the Referer is.
  const FEB_VIDEO_REFERER = 'https://www.febbox.com/';
  function febSafeVideoUrl(url) {
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:') return false;
      const h = u.hostname.toLowerCase();
      return !(h === 'localhost' || /\.(local|internal|localhost)$/.test(h) || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':'));
    } catch { return false; }
  }
  // Browsers play MP4/WebM/HLS; MKV, AVI and friends only download.
  function febCanWatch(link) {
    return febSafeVideoUrl(link.url) && /\.(m3u8|mp4|m4v|webm)(\?|$)/i.test(link.url);
  }
  function makeFebHlsLoader() {
    return class FebGMLoader {
      constructor() {
        this.context = null;
        this.req = null;
        this.finished = false;
        this.headersText = '';
        this.stats = {
          aborted: false, loaded: 0, retry: 0, total: 0, chunkCount: 0, bwEstimate: 0,
          loading: { start: 0, first: 0, end: 0 }, parsing: { start: 0, end: 0 }, buffering: { start: 0, first: 0, end: 0 }
        };
      }
      destroy() { this.abort(); this.context = null; this.req = null; }
      abort() {
        if (this.finished) return;
        this.finished = true;
        this.stats.aborted = true;
        try { this.req && this.req.abort && this.req.abort(); } catch {}
      }
      getResponseHeader(name) {
        const re = new RegExp('^' + String(name).replace(/[^\w-]/g, '') + ':\\s*(.*)$', 'im');
        const m = this.headersText.match(re);
        return m ? m[1].trim() : null;
      }
      load(context, config, callbacks) {
        this.context = context;
        const stats = this.stats;
        stats.loading.start = performance.now();
        if (!febSafeVideoUrl(context.url)) {
          this.finished = true;
          stats.loading.end = performance.now();
          callbacks.onError({ code: 0, text: 'Address not allowed' }, context, null, stats);
          return;
        }
        const headers = Object.assign({}, context.headers, { Referer: FEB_VIDEO_REFERER });
        if (Number.isFinite(context.rangeStart) && Number.isFinite(context.rangeEnd)) {
          headers.Range = `bytes=${context.rangeStart}-${context.rangeEnd - 1}`;
        }
        const wantBuffer = context.responseType === 'arraybuffer';
        const timeout = (config && config.loadPolicy && config.loadPolicy.default && config.loadPolicy.default.maxLoadTimeMs)
          || (config && config.timeout) || 30000;
        const end = () => { this.finished = true; stats.loading.end = performance.now(); };
        this.req = GM_xmlhttpRequest({
          method: 'GET', url: context.url, headers, timeout,
          anonymous: true,          // none of the browser's cookies go to the video host
          responseType: wantBuffer ? 'arraybuffer' : 'text',
          onload: r => {
            if (this.finished) return;
            stats.loading.first = performance.now();
            end();
            this.headersText = r.responseHeaders || '';
            if (r.status < 200 || r.status >= 300) {
              callbacks.onError({ code: r.status, text: r.statusText || ('HTTP ' + r.status) }, context, r, stats);
              return;
            }
            const data = wantBuffer ? r.response : (r.responseText || '');
            const len = wantBuffer ? (data && data.byteLength) || 0 : data.length;
            stats.loaded = stats.total = len;
            stats.chunkCount = 1;
            callbacks.onSuccess({ url: r.finalUrl || context.url, data }, stats, context, r);
          },
          onerror: () => { if (this.finished) return; end(); callbacks.onError({ code: 0, text: 'Network error' }, context, null, stats); },
          ontimeout: () => { if (this.finished) return; end(); callbacks.onTimeout(stats, context, null); },
          onabort: () => { if (this.finished) return; end(); stats.aborted = true; if (callbacks.onAbort) callbacks.onAbort(stats, context, null); }
        });
      }
    };
  }

  // ---- Subtitles in the player ------------------------------------------------------------------------------
  // SRT, VTT and ASS/SSA. Text subtitles (and ASS when the styled renderer is unavailable) are drawn by the code
  // below into ArtPlayer's subtitle layer, or onto the player when second or dragged: no <track>, fetch or blob involved, so it works whatever the page allows.
  // Styled ASS (fonts, colours, positioning, signs) uses JASSUB (libass compiled to WebAssembly) through the ArtPlayer
  // JASSUB plugin (@require above). JASSUB's worker, wasm and default font are only downloaded the first time a
  // styled ASS track is shown, and each file is checked against a pinned SHA-256 before it is used.
  const JASSUB_BASE = 'https://cdn.jsdelivr.net/npm/jassub@1.8.8/dist/';
  const JASSUB_FILES = {
    worker: { file: 'jassub-worker.js', mime: 'text/javascript', sha256: '0fb9a83f96fc39426e733a94f3e7fe4e37099324c08328450ba032b653e85707' },
    wasm: { file: 'jassub-worker.wasm', mime: 'application/wasm', sha256: 'b6e9d3b1a6318ecfb9728c03a763b1e60796ca59d454820913deec62eebb8927' },
    font: { file: 'default.woff2', mime: 'font/woff2', sha256: '886929903707c5bb28b07cd2eed69921b3d5ef5c49c73a0dd1e187ebf6546a4c' }
  };
  let jassubAssetsPromise = null;
  function subFetchBuffer(url) {
    return new Promise((resolve, reject) => {
      if (!/^https:\/\//i.test(url)) return reject(new Error('Only https links are allowed'));
      GM_xmlhttpRequest({
        method: 'GET', url, responseType: 'arraybuffer', anonymous: true, timeout: 30000,
        onload: r => {
          noteWyzieBalance(r.responseHeaders);
          if (r.status >= 200 && r.status < 300 && r.response) return resolve(r.response);
          let json = null;
          try { json = JSON.parse(new TextDecoder().decode(r.response || new ArrayBuffer(0))); } catch {}
          reject(new Error(describeError(r.status, json)));
        },
        onerror: () => reject(new Error('Could not reach the server')),
        ontimeout: () => reject(new Error('The server took too long to answer'))
      });
    });
  }
  async function sha256Hex(buf) {
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }
  function jassubAssets() {
    if (jassubAssetsPromise) return jassubAssetsPromise;
    const load = async spec => {
      const buf = await subFetchBuffer(JASSUB_BASE + spec.file);
      if (await sha256Hex(buf) !== spec.sha256) throw new Error(spec.file + ' did not match its checksum');
      return URL.createObjectURL(new Blob([buf], { type: spec.mime }));
    };
    jassubAssetsPromise = Promise.all([load(JASSUB_FILES.worker), load(JASSUB_FILES.wasm), load(JASSUB_FILES.font)])
      .then(([worker, wasm, font]) => ({ worker, wasm, font }))
      .catch(err => { jassubAssetsPromise = null; throw err; });
    return jassubAssetsPromise;
  }
  const SUB_ENCODINGS = [['auto', 'Auto'], ['utf-8', 'UTF-8'], ['windows-1252', 'Western (1252)'], ['windows-1250', 'Central European (1250)'],
    ['windows-1251', 'Cyrillic (1251)'], ['windows-1253', 'Greek (1253)'], ['windows-1254', 'Turkish (1254)'], ['windows-1255', 'Hebrew (1255)'],
    ['windows-1256', 'Arabic (1256)'], ['windows-1257', 'Baltic (1257)'], ['windows-1258', 'Vietnamese (1258)'], ['gbk', 'Chinese (GBK)'],
    ['big5', 'Chinese (Big5)'], ['shift_jis', 'Japanese (Shift JIS)'], ['euc-kr', 'Korean (EUC-KR)']];
  function subDecode(buf, enc) {
    const u8 = new Uint8Array(buf);
    if (enc && enc !== 'auto') return new TextDecoder(enc).decode(u8);
    if (u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8);
    if (u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); }
    catch { return new TextDecoder('windows-1252').decode(u8); }
  }
  function subDetect(text) {
    const t = text.replace(/^\uFEFF/, '');
    if (/^\s*WEBVTT/.test(t)) return 'vtt';
    if (/^\s*\[(Script Info|V4\+? Styles|Events)\]/im.test(t) || /^\s*Dialogue:/im.test(t)) return 'ass';
    if (/\d{1,2}:\d{2}(:\d{2})?[.,]\d{1,3}\s*-->\s*\d{1,2}:\d{2}(:\d{2})?[.,]\d{1,3}/.test(t)) return 'srt';
    return null;
  }
  const subClock = (h, m, s, ms) => (+h || 0) * 3600 + (+m) * 60 + (+s) + (+String((ms || '0') + '00').slice(0, 3)) / 1000;
  const subEntities = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  // Keeps <i>, <b>, <u> (as markers the renderer understands); everything else is dropped.
  function subCleanMarkup(raw) {
    return subEntities(raw
      .replace(/\{\\an?\d+\}/g, '')
      .replace(/\{[^}]*\}/g, '')
      .replace(/<\d{1,2}:\d{2}(:\d{2})?\.\d{3}>/g, '')
      .replace(/<(?!\/?[ibu]>)[^>]*>/gi, '')
      .replace(/<(\/?)([ibu])>/gi, (_m, c, t) => '<' + c + t.toLowerCase() + '>'));
  }
  function subParseSrtVtt(text) {
    const cues = [];
    const blocks = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split(/\n{2,}/);
    const re = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;
    for (const block of blocks) {
      const lines = block.split('\n');
      const at = lines.findIndex(l => re.test(l));
      if (at < 0 || /^(NOTE|STYLE|REGION)\b/.test(lines[0])) continue;
      const m = lines[at].match(re);
      const body = subCleanMarkup(lines.slice(at + 1).join('\n')).trim();
      if (body) cues.push({ s: subClock(m[1], m[2], m[3], m[4]), e: subClock(m[5], m[6], m[7], m[8]), t: body });
    }
    return cues;
  }
  function subParseAss(text) {
    const cues = [];
    const seen = new Set();
    let inEvents = false;
    let fmt = ['layer', 'start', 'end', 'style', 'name', 'marginl', 'marginr', 'marginv', 'effect', 'text'];
    for (const line of text.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
      const sec = line.match(/^\s*\[(.+?)\]\s*$/);
      if (sec) { inEvents = /^events$/i.test(sec[1]); continue; }
      if (!inEvents) continue;
      const f = line.match(/^\s*Format:\s*(.+)$/i);
      if (f) { fmt = f[1].split(',').map(x => x.trim().toLowerCase()); continue; }
      const d = line.match(/^\s*Dialogue:\s*(.*)$/i);
      if (!d) continue;
      const parts = d[1].split(',');
      const textAt = fmt.indexOf('text') < 0 ? fmt.length - 1 : fmt.indexOf('text');
      const field = n => (parts[fmt.indexOf(n)] || '').trim();
      const clock = v => { const m = v.match(/^(\d+):(\d{2}):(\d{2})[.:](\d{1,3})$/); return m ? subClock(m[1], m[2], m[3], m[4]) : NaN; };
      const s = clock(field('start')), e = clock(field('end'));
      let body = parts.slice(textAt).join(',');
      if (!(s >= 0) || !(e > s) || /\{[^}]*\\p[1-9]/.test(body)) continue;   // skip drawings
      body = body.replace(/\{\\i1\}/g, '<i>').replace(/\{\\i0\}/g, '</i>').replace(/\{\\b1\}/g, '<b>').replace(/\{\\b0\}/g, '</b>')
        .replace(/\\[Nn]/g, '\n').replace(/\\h/g, ' ');
      body = subCleanMarkup(body).split('\n').map(x => x.trim()).filter(Boolean).join('\n');
      if (!body) continue;
      const key = s + '|' + e + '|' + body;
      if (seen.has(key)) continue;
      seen.add(key);
      cues.push({ s, e, t: body });
    }
    return cues;
  }
  // Scripts the bundled Liberation Sans cannot draw (Chinese, Japanese, Korean, Arabic, Hebrew, Thai, Indic, Armenian,
  // Georgian, Khmer and the like). The browser's own font stack handles them in plain text, so a styled ASS file with
  // such characters is shown as plain text instead of as empty boxes.
  const SUB_NEEDS_FONT = /[\u0530-\u109F\u10A0-\u10FF\u1100-\u11FF\u1780-\u17FF\u2E80-\u9FFF\uAC00-\uD7FF\uD840-\uD87F\uF900-\uFAFF\uFB1D-\uFDFF\uFE70-\uFEFF\uFF00-\uFFEF]/;
  const subLacksGlyphs = text => SUB_NEEDS_FONT.test(subParseAss(text).map(c => c.t).join('\n'));
  function subParse(text, fmt) {
    const cues = fmt === 'ass' ? subParseAss(text) : subParseSrtVtt(text);
    return cues.sort((a, b) => a.s - b.s || a.e - b.e);
  }
  // Text of a cue as DOM (never innerHTML): <i>, <b>, <u> become elements, the rest stays plain text.
  function subLineNodes(line) {
    const frag = document.createDocumentFragment();
    let parent = frag;
    const open = [];
    line.split(/(<\/?[ibu]>)/).forEach(tok => {
      const m = tok.match(/^<(\/?)([ibu])>$/);
      if (!m) { if (tok) parent.appendChild(document.createTextNode(tok)); return; }
      if (!m[1]) {
        const el = document.createElement(m[2]);
        parent.appendChild(el);
        open.push(el);
        parent = el;
      } else if (open.length) {
        open.pop();
        parent = open.length ? open[open.length - 1] : frag;
      }
    });
    return frag;
  }

  // ArtPlayer needs its stylesheet. It injects a <style>, which a strict page policy could refuse; in that case the
  // same CSS is applied through the userscript manager instead.
  function ensureArtplayerCss(art) {
    try {
      if (getComputedStyle(art.template.$player).position === 'relative') return;
      const el = [...document.querySelectorAll('style')].find(s => s.textContent.includes('.art-video-player{'));
      if (el && typeof GM_addStyle === 'function') GM_addStyle(el.textContent);
    } catch {}
  }

  function openFebPlayer(link, ctx) {
    document.getElementById('feb-player')?.remove();
    const A = typeof Artplayer !== 'undefined' ? Artplayer : window.Artplayer;
    const overlay = document.createElement('div');
    overlay.id = 'feb-player';
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 10020; background: rgba(0,0,0,0.92); display: flex; flex-direction: column; font-family: Arial; color: #fff;';
    const bar = document.createElement('div');
    bar.style.cssText = 'display: flex; align-items: center; gap: 8px; padding: 8px 12px; font-size: 13px;';
    const title = document.createElement('div');
    title.style.cssText = 'flex: 1; min-width: 120px; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';
    title.textContent = (link.quality || '') + (link.file ? ' · ' + link.file : '');
    title.title = link.file || '';
    const x = document.createElement('button');
    x.textContent = '×';
    x.title = 'Close (Esc)';
    x.style.cssText = 'background: none; border: none; color: #fff; font-size: 26px; line-height: 1; cursor: pointer; padding: 0 4px;';
    bar.append(title, x);
    const stage = document.createElement('div');
    stage.style.cssText = 'flex: 1; min-height: 0; width: 100%; position: relative; background: #000;';
    const holder = document.createElement('div');
    holder.style.cssText = 'position: absolute; inset: 0;';
    stage.appendChild(holder);
    const msg = document.createElement('div');
    msg.style.cssText = 'padding: 6px 12px; font-size: 12px; color: #fcd34d; min-height: 16px;';
    overlay.append(bar, stage, msg);
    document.body.appendChild(overlay);
    let art = null;
    let hls = null;
    let closed = false;
    let panelApi = null;
    const isHls = /\.m3u8(\?|$)/i.test(link.url);
    const fail = text => { msg.textContent = text + ' You can still use Download.'; };
    const typing = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    const onKey = ev => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        ev.preventDefault();
        if (panelApi && panelApi.isOpen()) return panelApi.close();
        if (art && art.fullscreenWeb) { art.fullscreenWeb = false; return; }
        close();     // capture phase: the Feb popup stays open
        return;
      }
      if (!art || typing(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'f') { art.fullscreen = !art.fullscreen; ev.preventDefault(); }
      else if (k === 'm') { art.muted = !art.muted; ev.preventDefault(); }
      else if (panelApi && k === 'c') { panelApi.toggle(); ev.preventDefault(); }
      else if (panelApi && k === 'v') { panelApi.toggleVisible(); ev.preventDefault(); }
      else if (panelApi && k === 'z') { panelApi.nudge(-0.1); ev.preventDefault(); }
      else if (panelApi && k === 'x') { panelApi.nudge(0.1); ev.preventDefault(); }
    };
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, true);
      try { if (hls) hls.destroy(); } catch {}
      hls = null;
      try { if (art) art.destroy(true); } catch {}
      art = null;
      overlay.remove();
    }
    x.onclick = close;
    document.addEventListener('keydown', onKey, true);
    if (!A) { fail('The player library (ArtPlayer) did not load.'); return; }
    const H = typeof Hls !== 'undefined' ? Hls : window.Hls;
    if (isHls && (!H || !H.isSupported || !H.isSupported())) {
      fail(H ? 'This browser cannot play HLS here.' : 'The player library (hls.js) did not load.');
      return;
    }
    const onReady = fn => { if (art && art.isReady) fn(); else if (art) art.once('ready', fn); else setTimeout(() => onReady(fn), 50); };
    let netRetries = 0, mediaRetries = 0;
    const attachHls = (video, url, player) => {
      hls = new H({ enableWorker: false, loader: makeFebHlsLoader(), maxBufferLength: 40, startLevel: -1 });
      hls.on(H.Events.MANIFEST_PARSED, (_e, data) => {
        const levels = (data && data.levels) || hls.levels || [];
        if (levels.length > 1) {
          const items = [{ html: 'Auto', value: -1, default: true }].concat(levels.map((l, i) => ({ l, i }))
            .sort((a, b) => (b.l.height || 0) - (a.l.height || 0))
            .map(({ l, i }) => ({ html: (l.height ? l.height + 'p' : 'Level ' + (i + 1)) + (l.bitrate ? ' · ' + (l.bitrate / 1e6).toFixed(1) + ' Mb/s' : ''), value: i })));
          onReady(() => player.controls.add({
            name: 'feb-quality', position: 'right', index: 20, html: 'Auto', tooltip: 'Quality', selector: items,
            onSelect: item => { if (hls) hls.currentLevel = item.value; return item.html.split(' · ')[0]; }
          }));
        }
        const p = player.play(); if (p && p.catch) p.catch(() => {});
      });
      hls.on(H.Events.AUDIO_TRACKS_UPDATED, (_e, data) => {
        const tracks = (data && data.audioTracks) || hls.audioTracks || [];
        if (tracks.length > 1) {
          const cur = hls.audioTrack >= 0 ? hls.audioTrack : 0;
          const items = tracks.map((t, i) => ({ html: t.name || t.lang || 'Audio ' + (i + 1), value: i, default: i === cur }));
          onReady(() => player.controls.add({
            name: 'feb-audio', position: 'right', index: 21, html: items[cur].html, tooltip: 'Audio', selector: items,
            onSelect: item => { if (hls) hls.audioTrack = item.value; return item.html; }
          }));
        }
      });
      hls.on(H.Events.FRAG_BUFFERED, () => { if (msg.textContent === 'Loading…') msg.textContent = ''; });
      hls.on(H.Events.ERROR, (_e, data) => {
        if (!data || !data.fatal) return;
        if (data.type === H.ErrorTypes.NETWORK_ERROR && netRetries < 2) { netRetries++; msg.textContent = 'Network hiccup, retrying…'; hls.startLoad(); return; }
        if (data.type === H.ErrorTypes.MEDIA_ERROR && mediaRetries < 2) { mediaRetries++; hls.recoverMediaError(); return; }
        const code = data.response && data.response.code;
        if (code === 401 || code === 403 || code === 410) fail('The video host refused the request (' + code + '). The link may have expired: close this and press Feb again.');
        else fail('Playback failed (' + (data.details || data.type || 'error') + ').');
        try { hls.destroy(); } catch {}
        hls = null;
      });
      hls.loadSource(url);
      hls.attachMedia(video);
    };
    msg.textContent = 'Loading…';
    try {
      const options = {
        container: holder,
        url: link.url,
        autoplay: true,
        autoSize: false,
        playsInline: true,
        theme: '#16a34a',
        volume: 0.8,
        setting: true,
        playbackRate: true,
        aspectRatio: true,
        flip: true,
        pip: true,
        fullscreen: true,
        fullscreenWeb: true,
        miniProgressBar: true,
        mutex: true,
        backdrop: true,
        fastForward: true,
        lock: true,
        autoPlayback: false,
        hotkey: true
      };
      if (isHls) { options.type = 'm3u8'; options.customType = { m3u8: attachHls }; }
      // Keep web fullscreen inside our overlay. Moved to <body>, ArtPlayer's player ends up behind the overlay.
      A.FULLSCREEN_WEB_IN_BODY = false;
      art = new A(options);
    } catch (err) {
      fail('The player could not start (' + (err && err.message || err) + ').');
      return;
    }
    art.on('video:playing', () => { if (msg.textContent === 'Loading…') msg.textContent = ''; });
    febResume(art, ctx, link);
    art.on('video:error', () => {
      if (!isHls) fail('This file did not play here (its host may need Febbox headers, or the format or audio is not supported by the browser).');
    });
    onReady(() => {
      ensureArtplayerCss(art);
      panelApi = buildSubtitlePanel(art, ctx, link);
    });
  }

  // Resume: the position is remembered per title and episode (per file name when there is no IMDb id), for the last
  // 100 videos. Nothing is saved in the first 30 s, and a video watched past 95% starts from the beginning next time.
  function febResume(art, ctx, link) {
    const key = ctx && ctx.id ? ctx.id + (ctx.tv ? ':' + ctx.s + 'x' + ctx.e : '') : 'file:' + (link.file || link.url.split('?')[0]);
    const clock = t => [t / 3600, t / 60 % 60, t % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':').replace(/^00:/, '');
    let ready = false, last = 0;     // not saved until the old position has been read and applied
    function save() {
      const t = art.currentTime, d = art.duration;
      if (!ready || !(d > 0) || !(t > 30)) return;
      const all = GM_getValue('febResume', {});
      delete all[key];
      if (t < d * 0.95) all[key] = { t: Math.floor(t), at: Date.now() };
      Object.keys(all).sort((a, b) => all[b].at - all[a].at).slice(100).forEach(k => delete all[k]);
      GM_setValue('febResume', all);
    }
    art.once('video:loadedmetadata', () => {
      const was = GM_getValue('febResume', {})[key];
      ready = true;
      if (!was || !(was.t < art.duration * 0.95)) return;
      art.currentTime = was.t;
      const pill = document.createElement('button');
      pill.textContent = 'Resumed at ' + clock(was.t) + ' · Start over';
      pill.style.cssText = 'position: absolute; left: 12px; bottom: 64px; z-index: 80; padding: 8px 12px; border: 0; border-radius: 3px; background: rgba(0,0,0,0.85); color: #fff; font: 13px Arial, sans-serif; cursor: pointer;';
      pill.onclick = () => { art.currentTime = 0; pill.remove(); const all = GM_getValue('febResume', {}); delete all[key]; GM_setValue('febResume', all); };
      art.template.$player.appendChild(pill);
      setTimeout(() => pill.remove(), 8000);
    });
    art.on('video:timeupdate', () => { if (Date.now() - last > 5000) { last = Date.now(); save(); } });
    art.on('video:pause', save);
    art.on('destroy', save);
  }

  let febStylesAdded = false;   // the slider styles are added once per page, not once per player

  // The subtitle button, panel, renderers and adjustments of the player.
  function buildSubtitlePanel(art, ctx, link) {
    const $player = art.template.$player;
    const S = { delay: 0, size: 100, pos: 6, color: '#ffffff', look: 'outline', bg: 72, visible: true, render: 'styled' };
    const tracks = [];
    let current = null;          // the active track, or null for Off
    let cues = [];
    let maxDur = 0;
    let lastKey = null;
    let jassub = null;           // the JASSUB instance once started
    let jassubFailed = false;
    let loadingToken = 0;
    let second = null;           // optional second track (double subtitles), always drawn as plain text
    let cues2 = [], maxDur2 = 0, lastKey2 = null;
    const S2 = { delay: 0, size: 100, pos: 6, color: '#ffe14d', look: 'outline', bg: 72, place: 'top' };
    let moving = null;           // S or S2 while its subtitle is being dragged into place
    let delayUI = null;          // updates the delay slider without rebuilding the panel
    const COLORS = [['White', '#ffffff'], ['Yellow', '#ffe14d'], ['Cyan', '#6ee7ff'], ['Green', '#86efac']];
    const LOOKS = [['outline', 'Outline'], ['box', 'Box'], ['plain', 'None']];
    const el = (tag, css, text) => { const n = document.createElement(tag); if (css) n.style.cssText = css; if (text != null) n.textContent = text; return n; };
    const notice = text => { try { art.notice.show = text; } catch {} };

    // ---- remembered appearance (both subtitles): size, height, colour, edge, top/bottom, dragged position and the
    // ASS Styled/Plain choice. Delay and loaded files are deliberately not remembered. A dragged position is a
    // fraction of the player, so it carries over between window sizes.
    const STYLE_KEY = 'febSubStyle';
    const inRange = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
    function restoreStyle() {
      let saved = null;
      try { saved = GM_getValue(STYLE_KEY, null); if (typeof saved === 'string') saved = JSON.parse(saved); } catch { saved = null; }
      if (!saved || typeof saved !== 'object') return;
      [[S, saved.first], [S2, saved.second]].forEach(([T, v]) => {
        if (!v || typeof v !== 'object') return;
        if (inRange(v.size, 50, 250)) T.size = v.size;
        if (inRange(v.pos, 0, 40)) T.pos = v.pos;
        if (typeof v.color === 'string' && /^#[0-9a-f]{6}$/i.test(v.color)) T.color = v.color.toLowerCase();
        if (LOOKS.some(l => l[0] === v.look)) T.look = v.look;
        if (inRange(v.bg, 0, 100)) T.bg = v.bg;
        if (v.xy && inRange(v.xy.x, 0, 1) && inRange(v.xy.y, 0, 1)) T.xy = { x: v.xy.x, y: v.xy.y };
      });
      if (saved.second && (saved.second.place === 'top' || saved.second.place === 'bottom')) S2.place = saved.second.place;
      if (saved.first && (saved.first.render === 'styled' || saved.first.render === 'plain')) S.render = saved.first.render;
    }
    const styleSnapshot = () => JSON.stringify({
      first: { size: S.size, pos: S.pos, color: S.color, look: S.look, bg: S.bg, xy: S.xy || null, render: S.render },
      second: { size: S2.size, pos: S2.pos, color: S2.color, look: S2.look, bg: S2.bg, place: S2.place, xy: S2.xy || null }
    });
    restoreStyle();
    let styleSaved = styleSnapshot(), styleTimer = 0;
    // Written only when something changed, a moment after the last change (sliders and the colour picker fire often).
    function saveStyle() { clearTimeout(styleTimer); styleTimer = setTimeout(flushStyle, 600); }
    function flushStyle() {
      clearTimeout(styleTimer);
      if (view === 'color') return;     // a colour still being previewed is saved only once Done or Cancel settles it
      try { const snap = styleSnapshot(); if (snap !== styleSaved) { GM_setValue(STYLE_KEY, snap); styleSaved = snap; } } catch {}
    }

    // ---- drawing of text subtitles
    const $sub = art.template.$subtitle;
    const layer = el('div', 'display: inline-block; max-width: 100%;');
    $sub.appendChild(layer);
    const layer2 = el('div', 'max-width: 100%; text-align: center; pointer-events: none;');
    let lift = 0;                 // px: raised above the control bar while the controls are showing
    function applyLook() {
      const h = $player.clientHeight || 480;
      const fs = Math.max(12, Math.round(h * 0.045 * S.size / 100));
      art.subtitle.style({
        fontSize: fs + 'px', bottom: `calc(${S.pos}% + ${lift}px)`, transition: 'bottom 0.2s', color: S.color, lineHeight: '1.25', fontWeight: '600',
        fontFamily: 'Arial, Helvetica, sans-serif', textShadow: S.look === 'outline'
          ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 5px rgba(0,0,0,0.9)' : 'none'
      });
      // Second track: its own size, edge, colour, and distance from the top or bottom of the video.
      if (layer2.parentNode !== $player) $player.appendChild(layer2);
      layer2.style.cssText = 'position: absolute; left: 4%; right: 4%; z-index: 20; text-align: center; pointer-events: none; line-height: 1.25; font-weight: 600; font-family: Arial, Helvetica, sans-serif;';
      if (S2.place === 'top') layer2.style.top = S2.pos + '%';
      else layer2.style.bottom = `calc(${S2.pos}% + ${lift}px)`;
      layer2.style.fontSize = Math.max(12, Math.round(h * 0.045 * S2.size / 100)) + 'px';
      layer2.style.textShadow = S2.look === 'outline' ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 5px rgba(0,0,0,0.9)' : 'none';
      layer2.style.color = S2.color;
      // A dragged position (T.xy, the centre as a fraction of the player) overrides Height and Top/Bottom.
      if (S.xy) {
        if (layer.parentNode !== $player) $player.appendChild(layer);
        layer.style.cssText = `z-index: 20; pointer-events: none; line-height: 1.25; font-weight: 600; font-family: Arial, Helvetica, sans-serif; font-size: ${fs}px; color: ${S.color};`;
        layer.style.textShadow = S.look === 'outline' ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 5px rgba(0,0,0,0.9)' : 'none';
      } else {
        if (layer.parentNode !== $sub) $sub.appendChild(layer);
        layer.style.cssText = 'display: inline-block; max-width: 100%;';
      }
      [[layer, S], [layer2, S2]].forEach(([n, T]) => {
        if (T.xy) Object.assign(n.style, { position: 'absolute', left: T.xy.x * 100 + '%', top: T.xy.y * 100 + '%', right: 'auto', bottom: 'auto', transform: 'translate(-50%, -50%)', width: 'max-content', maxWidth: '92%', textAlign: 'center' });
        else if (n === layer2) n.style.transform = '';
      });
      lastKey = lastKey2 = null;
      saveStyle();
    }
    function activeCues(t, cues, maxDur) {
      let lo = 0, hi = cues.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cues[mid].s <= t) lo = mid + 1; else hi = mid; }
      const out = [];
      for (let i = lo - 1; i >= 0 && cues[i].s + maxDur >= t; i--) if (cues[i].e > t) out.push(i);
      return out.reverse();
    }
    function paint(target, list, idx, look, bg) {
      target.textContent = '';
      idx.forEach(i => list[i].t.split('\n').forEach(line => {
        const row = el('div', 'text-align: center;');
        const span = el('span', look === 'box' ? `background: rgba(0,0,0,${(bg == null ? 72 : bg) / 100}); padding: 1px 8px; border-radius: 3px; box-decoration-break: clone; -webkit-box-decoration-break: clone;` : '');
        span.appendChild(subLineNodes(line));
        row.appendChild(span);
        target.appendChild(row);
      }));
    }
    // never '', which is the reset value of the last keys
    function cueKey(on, list, max, delay) {
      if (!on || !list.length) return ['off', []];
      const idx = activeCues(art.currentTime - delay, list, max);
      return [idx.length ? idx.join(',') : '-', idx];
    }
    function draw() {
      const [k1, i1] = cueKey(S.visible && !(current && current.mode === 'styled'), cues, maxDur, S.delay);
      const sample = [{ t: 'Drag me into place' }];
      const [n1, l1, x1] = moving === S && !i1.length ? ['sample', sample, [0]] : [k1, cues, i1];
      if (n1 !== lastKey) { lastKey = n1; paint(layer, l1, x1, S.look, S.bg); }
      const [k2, i2] = cueKey(S.visible, cues2, maxDur2, S2.delay);
      const [n2, l2, x2] = moving === S2 && !i2.length ? ['sample', sample, [0]] : [k2, cues2, i2];
      if (n2 !== lastKey2) { lastKey2 = n2; paint(layer2, l2, x2, S2.look, S2.bg); }
    }
    let raf = 0;
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    art.on('destroy', () => cancelAnimationFrame(raf));
    art.on('destroy', flushStyle);
    art.on('resize', applyLook);
    art.on('control', state => { lift = state ? 56 : 0; applyLook(); });
    art.on('fullscreen', () => setTimeout(applyLook, 60));
    art.on('fullscreenWeb', () => setTimeout(applyLook, 60));
    applyLook();

    // ---- styled ASS (JASSUB)
    async function startJassub(text) {
      const make = typeof artplayerPluginJassub !== 'undefined' ? artplayerPluginJassub : window.artplayerPluginJassub;
      if (!make) throw new Error('The ASS renderer plugin did not load');
      const assets = await jassubAssets();
      const instance = make({
        workerUrl: assets.worker, wasmUrl: assets.wasm, legacyWasmUrl: assets.wasm,
        availableFonts: { 'liberation sans': assets.font }, fallbackFont: 'liberation sans',
        subContent: text, timeOffset: -S.delay, useLocalFonts: false
      })(art).instance;
      try {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('The ASS renderer did not start')), 12000);
          instance.addEventListener('ready', () => { clearTimeout(timer); resolve(); }, { once: true });
          instance.addEventListener('error', ev => { clearTimeout(timer); reject((ev && ev.error) || new Error('The ASS renderer failed')); }, { once: true });
        });
      } catch (err) {
        try { instance.destroy(); } catch {}
        throw err;
      }
      return instance;
    }
    let jassubStarting = null;
    // A freed track can leave its last frame on the canvas, so the canvas is hidden whenever it should not show.
    function syncStyled() { try { if (jassub) jassub._canvasParent.style.display = S.visible && current && current.mode === 'styled' ? '' : 'none'; } catch {} }
    async function showStyled(track, text) {
      // One shared start, so two files loaded quickly cannot create two renderers drawing over each other.
      if (!jassub) {
        if (!jassubStarting) jassubStarting = startJassub(text).finally(() => { jassubStarting = null; });
        jassub = await jassubStarting;
      }
      if (track !== current) { syncStyled(); return false; }
      jassub.setTrack(text);
      refreshStyled();
      return true;
    }
    // The renderer only redraws when the video shows a new frame, so while paused a changed delay or a newly loaded
    // track would not appear until the next frame. This asks for the frame at the current position right away.
    function refreshStyled() {
      if (!jassub) return;
      try {
        const t = art.currentTime + jassub.timeOffset;
        if (jassub._onDemandRender) jassub.sendMessage('demand', { time: t });
        else jassub.setCurrentTime(art.video.paused, t);
      } catch {}
    }
    function hideStyled() { try { if (jassub) jassub.freeTrack(); } catch {} }

    // ---- tracks
    async function activate(track) {
      const token = ++loadingToken;
      current = track;
      if (track && track === second) setSecond(null);
      cues = [];
      layer.textContent = '';
      lastKey = null;
      hideStyled();
      syncStyled();
      if (!track) { render(); return; }
      let text;
      try { text = subDecode(track.buf, track.enc); } catch (err) { setStatus('Could not decode this file: ' + err.message); render(); return; }
      const fmt = track.fmt || subDetect(text);
      if (!fmt) { setStatus('This file is not a recognised subtitle format (SRT, VTT, ASS).'); current = null; render(); return; }
      track.fmt = fmt;
      track.mode = 'text';
      track.auto = false;
      const wantStyled = fmt === 'ass' && S.render === 'styled' && !jassubFailed;
      if (wantStyled && !track.forceStyled && subLacksGlyphs(text)) {
        // The styled renderer only bundles Liberation Sans: characters outside it would show as boxes.
        track.auto = true;
        setStatus('');
        notice('This ASS file has characters the styled renderer cannot draw, showing plain text');
      } else if (wantStyled) {
        setStatus('Loading the ASS renderer…');
        try {
          await showStyled(track, text);
          if (token !== loadingToken) return;
          track.mode = 'styled';
          syncStyled();
          setStatus('');
        } catch (err) {
          if (token !== loadingToken) return;
          jassubFailed = true;
          setStatus('');
          notice('Styled ASS is not available here, showing plain text');
          if (window.console) console.warn('[IMDb Watch] JASSUB unavailable:', err);
        }
      }
      if (token !== loadingToken) return;
      if (track.mode !== 'styled') {
        cues = subParse(text, fmt);
        maxDur = cues.reduce((m, c) => Math.max(m, c.e - c.s), 0);
        if (!cues.length) setStatus('No subtitle lines found in this file.');
        else setStatus('');
      }
      applyDelay();
      render();
    }
    function setSecond(track) {
      second = null; cues2 = []; lastKey2 = null;
      if (track) {
        try {
          const text = subDecode(track.buf, track.enc);
          const fmt = track.fmt || subDetect(text);
          cues2 = fmt ? subParse(text, fmt) : [];
          if (fmt) track.fmt = fmt;
        } catch {}
        if (cues2.length) { second = track; maxDur2 = cues2.reduce((m, c) => Math.max(m, c.e - c.s), 0); setStatus(''); }
        else setStatus('No subtitle lines found for the second track.');
      }
      applyLook();
    }
    // slot 1 or 2: added from that Track menu, so it goes there. No slot (dropped on the video): listed only,
    // and shown if nothing is selected yet.
    let addSlot = 1;
    const addedTo = () => addSlot === 2 ? 'two' : 'first';
    function addTrack(name, buf, fmtHint, slot) {
      const track = { id: Date.now() + Math.random(), name, buf, enc: 'auto', fmt: fmtHint || null, mode: 'text' };
      tracks.push(track);
      // Every file stays listed under both Track menus, whichever one it was added from.
      if (slot === 2) { notice('Second subtitle: ' + name); setSecond(track); render(); }
      else if (slot === 1 || (!current && !second)) { notice('Subtitles: ' + name); activate(track); }
      else { notice('Added: ' + name); render(); }
      return track;
    }
    // Takes a track off both Track menus. The search results it came from are not touched.
    function removeTrack(track) {
      const i = tracks.indexOf(track);
      if (i < 0) return;
      tracks.splice(i, 1);
      const top = panel.scrollTop;
      if (track === second) setSecond(null);
      if (track === current) activate(null); else render();
      panel.scrollTop = top;
    }
    function applyDelay() {
      if (jassub) { jassub.timeOffset = -S.delay; refreshStyled(); }
      lastKey = null;
    }
    function nudge(d) { setDelay(Math.round((S.delay + d) * 10) / 10); notice('Subtitle delay: ' + fmtDelay(S.delay)); }
    function setDelay(v) { S.delay = Math.max(-60, Math.min(60, v)); applyDelay(); if (delayUI) delayUI(); }
    const fmtDelay = v => (v > 0 ? '+' : '') + v.toFixed(1) + 's';

    // ---- loading from file / link / drag and drop
    function loadFile(file, slot) {
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) return setStatus('That file is too large to be a subtitle.');
      const rd = new FileReader();
      rd.onload = () => addTrack(file.name, rd.result, (file.name.match(/\.(srt|vtt|ass|ssa)$/i) || [])[1]?.toLowerCase().replace('ssa', 'ass'), slot);
      rd.onerror = () => setStatus('Could not read that file.');
      rd.readAsArrayBuffer(file);
    }
    async function loadUrl(url, name, fmtHint, slot) {
      setStatus('Downloading…');
      try {
        const buf = await subFetchBuffer(url);
        setStatus('');
        addTrack(name || url.split('/').pop().split('?')[0] || 'Subtitle', buf, fmtHint, slot);
      } catch (err) { setStatus('Download failed: ' + err.message); }
    }
    // Saving a subtitle from the menu. The bytes are saved untouched; only the file name is tidied.
    const subSaveName = (name, ext) => {
      let n = String(name || 'subtitle').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim().slice(0, 150) || 'subtitle';
      if (!/\.(srt|vtt|ass|ssa)$/i.test(n)) n += '.' + (ext || 'srt');
      return n;
    };
    function saveSubtitle(name, ext, buf) {
      downloadText(subSaveName(name, ext), buf);
      notice('Saved: ' + subSaveName(name, ext));
    }
    function saveTrack(t) {
      let ext = t.fmt;
      if (!ext) { try { ext = subDetect(subDecode(t.buf, t.enc)); } catch {} }
      saveSubtitle(t.name, ext, t.buf);
    }
    async function saveResult(r) {
      setStatus('Downloading…');
      try {
        const buf = await subFetchBuffer(r.url);
        setStatus('');
        saveSubtitle(r.fileName || `${r.langName} (${r.format.toUpperCase()})`, r.format, buf);
      } catch (err) { setStatus('Download failed: ' + err.message); }
    }
    ['dragenter', 'dragover'].forEach(t => $player.addEventListener(t, ev => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) ev.preventDefault(); }));
    $player.addEventListener('drop', ev => {
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (!f) return;
      ev.preventDefault();
      loadFile(f);
    });

    // ---- the panel: laid out like ArtPlayer's own settings menu (dark sheet, icon rows, submenus)
    const panel = el('div', 'position: absolute; right: 10px; bottom: 52px; width: 250px; max-width: calc(100% - 20px); max-height: calc(100% - 64px); overflow: auto; overscroll-behavior: contain; z-index: 90; display: none; background: var(--art-widget-background, rgba(0,0,0,0.85)); backdrop-filter: saturate(180%) blur(20px); color: var(--art-font-color, #fff); border-radius: var(--art-border-radius, 3px); font-family: inherit; font-size: 13px; line-height: 1.3; text-align: left; user-select: none; scrollbar-width: thin;');
    ['click', 'mousedown', 'dblclick', 'touchstart', 'keydown', 'keyup', 'wheel', 'contextmenu'].forEach(t => panel.addEventListener(t, ev => ev.stopPropagation()));
    $player.appendChild(panel);
    panel.addEventListener('focusin', ev => { if (ev.target.tagName === 'INPUT') setTimeout(() => ev.target.scrollIntoView({ block: 'nearest' }), 300); });
    let view = 'main';
    let statusText = '';
    let statusEl = null;
    function setStatus(t) {
      statusText = t;
      if (statusEl) { statusEl.textContent = t; statusEl.style.display = t ? '' : 'none'; }
      if (t && !isOpen()) notice(t);      // the panel is closed (for example after a drop): say it on the video instead
    }
    const isOpen = () => panel.style.display !== 'none';
    function matchArtSettings() {
      const ref = art.template.$setting;
      if (!ref) return;
      const cs = getComputedStyle(ref);
      ['fontFamily', 'fontSize', 'color', 'backgroundColor', 'borderRadius'].forEach(k => {
        if (cs[k] && cs[k] !== 'rgba(0, 0, 0, 0)') panel.style[k] = cs[k];
      });
    }
    function place() {
      const btn = $player.querySelector('.art-control-feb-subs');
      if (!btn || !isOpen()) return;
      const p = $player.getBoundingClientRect(), b = btn.getBoundingClientRect(), w = panel.offsetWidth;
      panel.style.right = 'auto';
      panel.style.left = Math.max(10, Math.min(p.width - w - 10, b.left + b.width / 2 - p.left - w / 2)) + 'px';
    }
    art.on('resize', place);
    // Search results and the picked source last until the player closes, and are shared by both subtitle slots, so
    // closing and reopening the menu, or filling the second subtitle from the same source, asks nothing again.
    const wyzieCache = new Map();
    let wyzieSource = '';
    let wyzieTurn = 0;
    function open() { matchArtSettings(); try { art.setting.show = false; } catch {} view = 'main'; panel.style.display = 'block'; render(); place(); }
    function closePanel() { panel.style.display = 'none'; }
    function toggle() { if (moving) return; if (isOpen()) closePanel(); else open(); }   // no menu while a subtitle is being dragged
    function toggleVisible() { S.visible = !S.visible; lastKey = lastKey2 = null; syncStyled(); notice('Subtitles ' + (S.visible ? 'on' : 'off')); if (isOpen() && view === 'main') render(); }
    $player.addEventListener('pointerdown', ev => { if (isOpen() && !panel.contains(ev.target) && !ev.target.closest('.art-control-feb-subs')) closePanel(); }, true);

    // Line icons drawn from path data (no glyph characters, no innerHTML).
    const ICONS = {
      back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', check: 'M4 12l5 5L20 6', minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
      reset: 'M4 4v6h6M5 10a8 8 0 1 1-1 5', cc: 'M3 5h18v14H3zM7 14h4M13 14h4M7 11h2M11 11h6', second: 'M3 4h18v16H3zM7 8h10M7 16h10',
      time: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2', look: 'M5 19L12 5l7 14M8 14h8', add: 'M12 4v12M6 10l6-6 6 6M4 20h16',
      search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', file: 'M6 3h8l5 5v13H6zM14 3v5h5', link: 'M10 14l4-4M8 11l-3 3a4 4 0 0 0 5 5l3-3M16 13l3-3a4 4 0 0 0-5-5l-3 3',
      close: 'M6 6l12 12M18 6L6 18', download: 'M12 4v11M7 11l5 5 5-5M5 20h14', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
      move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
      eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z'
    };
    function icon(name, size) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      const path = document.createElementNS(NS, 'path');
      Object.entries({ viewBox: '0 0 24 24', width: size || 18, height: size || 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }).forEach(([k, v]) => svg.setAttribute(k, v));
      svg.style.cssText = 'flex: none; display: block;';
      // ArtPlayer's stylesheet fills every svg in the player, which would turn line icons into white blobs.
      [svg, path].forEach(n => { n.style.setProperty('fill', 'none', 'important'); n.style.setProperty('stroke', 'currentColor', 'important'); });
      path.setAttribute('d', ICONS[name] || '');
      svg.appendChild(path);
      return svg;
    }
    art.controls.add({
      name: 'feb-subs', position: 'right', index: 22, tooltip: 'Subtitles (C)',
      html: '<span style="display:inline-block;font:bold 11px Arial;border:2px solid currentColor;border-radius:4px;padding:0 4px;line-height:15px">CC</span>',
      click: toggle
    });

    const ROW = 'display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; min-height: 35px; padding: 3px 10px; background: none; border: 0; color: #fff; font: inherit; text-align: left; cursor: pointer;';
    function hover(n) { n.onmouseenter = () => { n.style.background = 'rgba(255,255,255,0.1)'; }; n.onmouseleave = () => { n.style.background = 'none'; }; return n; }
    // One menu row: icon (or a tick for the chosen entry), label with an optional second line, current value, chevron.
    function item(o) {
      const b = hover(el('button', ROW));
      const lead = el('span', 'width: 18px; flex: none;' + (''));
      if (o.icon || o.checked) lead.appendChild(icon(o.checked ? 'check' : o.icon));
      const text = el('span', 'flex: 1; min-width: 0;');
      text.appendChild(el('div', 'overflow: hidden; text-overflow: ellipsis; white-space: nowrap;', o.label));
      if (o.sub) text.appendChild(el('div', 'font-size: 11px; opacity: .6;', o.sub));
      if (!o.noTick) b.appendChild(lead);      // search results are never ticked, so they keep no column for it
      b.appendChild(text);
      if (o.value) b.appendChild(el('span', 'max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; opacity: .65;', o.value));
      if (o.to) b.appendChild(icon('next', 14));
      b.onclick = o.onClick || (() => { view = o.to; render(); });
      if (o.disabled) { b.disabled = true; b.style.opacity = '.4'; }
      const actions = o.actions || (o.action ? [o.action] : []);
      if (!actions.length) { panel.appendChild(b); return b; }
      // More buttons at the right of the row (a button cannot sit inside a button, so the row becomes a group).
      const wrap = el('div', 'display: flex; align-items: center; width: 100%;');
      b.style.width = 'auto'; b.style.flex = '1'; b.style.minWidth = '0'; b.style.paddingRight = '4px';
      wrap.append(b);
      actions.forEach(a => {
        const act = hover(el('button', 'display: flex; flex: none; padding: 8px; margin-right: 2px; border: 0; border-radius: 50%; background: none; color: #fff; cursor: pointer;'));
        act.title = a.title;
        act.setAttribute('aria-label', a.title);
        act.appendChild(icon(a.icon, 16));
        act.onclick = ev => { ev.stopPropagation(); a.onClick(); };
        wrap.append(act);
      });
      panel.appendChild(wrap);
      return wrap;
    }
    const PARENT = { first: 'main', two: 'main', add: 'main', search: 'add', opensubs: 'add', url: 'add', tracks: 'first', timing: 'first', look: 'first', encoding: 'first', second: 'two', timing2: 'two', look2: 'two', encoding2: 'two' };
    function head(text, right) {
      const b = hover(el('button', ROW + ' position: sticky; top: 0; border-bottom: 1px solid rgba(255,255,255,0.1); font-weight: bold;'));
      b.style.background = 'inherit';
      b.style.backdropFilter = 'blur(20px)';
      b.onmouseleave = () => { b.style.background = 'inherit'; };
      b.append(icon('back'), el('span', '', text));
      if (right) b.append(right);
      b.onclick = () => { view = PARENT[view] || 'main'; render(); };
      panel.appendChild(b);
    }
    const note = text => el('div', 'padding: 4px 12px 8px; font-size: 11px; opacity: .6;', text);
    // Gives a results list its own scroll area under the header and pickers, so rows never pass behind them.
    function scrollOnly(list, bar) {
      list.style.overflowY = 'auto';
      list.style.overscrollBehavior = 'contain';
      list.style.scrollbarWidth = 'thin';
      const fit = () => {
        if (!list.isConnected) return watch.disconnect();
        if (!list.offsetParent) return;        // the menu is closed
        list.style.maxHeight = Math.max(80, $player.clientHeight - 64 - list.offsetTop) + 'px';     // 64 as in the panel's max-height
      };
      const watch = new ResizeObserver(fit);
      watch.observe($player); watch.observe(bar);
      fit();
    }
    if (!febStylesAdded) GM_addStyle(`.feb-range{-webkit-appearance:none;appearance:none;background:transparent;height:16px;margin:0;cursor:pointer}
      .feb-hue{-webkit-appearance:none;appearance:none;height:10px;margin:0;border-radius:5px;background:linear-gradient(to right,red,yellow,lime,aqua,blue,magenta,red);cursor:pointer}
      .feb-hue::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border:2px solid #fff;border-radius:50%;background:transparent;box-shadow:0 0 2px #000}
      .feb-hue::-moz-range-thumb{width:8px;height:8px;border:2px solid #fff;border-radius:50%;background:transparent}
      .feb-range::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(to right,var(--art-theme,#16a34a) var(--p,50%),rgba(255,255,255,.25) var(--p,50%))}
      .feb-range::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;margin-top:-4px;border:0;border-radius:50%;background:var(--art-theme,#16a34a)}
      .feb-range::-moz-range-track{height:3px;background:rgba(255,255,255,.25)}
      .feb-range::-moz-range-progress{height:3px;background:var(--art-theme,#16a34a)}
      .feb-range::-moz-range-thumb{width:11px;height:11px;border:0;border-radius:50%;background:var(--art-theme,#16a34a)}`);
    febStylesAdded = true;
    function range(min, max, step) {
      const i = el('input', 'flex: 1; min-width: 0;');
      i.className = 'feb-range';
      i.type = 'range'; i.min = min; i.max = max; i.step = step;
      i.fill = () => i.style.setProperty('--p', (100 * (i.value - min) / (max - min)) + '%');
      i.addEventListener('input', i.fill);
      return i;
    }
    const LABEL = 'width: 56px; flex: none; opacity: .8;';
    function rowOf(...nodes) { const r = el('div', 'display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 2px 12px;'); r.append(...nodes); return r; }
    const chip = (label, on, fn) => { const b = el('button', 'flex: 1; padding: 6px 4px; border: 0; border-radius: var(--art-border-radius, 3px); color: #fff; font: inherit; cursor: pointer; background: ' + (on ? 'var(--art-theme, #16a34a)' : 'rgba(255,255,255,0.12)') + ';', label); b.onclick = fn; return b; };
    const FIELD = 'width: 100%; box-sizing: border-box; padding: 7px 8px; border: 1px solid rgba(255,255,255,0.2); border-radius: var(--art-border-radius, 3px); background: #111; color: #fff; font: inherit;';
    const boxed = (...nodes) => { const d = el('div', 'padding: 8px 12px; display: flex; flex-direction: column; gap: 8px;'); d.append(...nodes); return d; };
    function slider(label, min, max, step, value, onInput, fmt) {
      const out = el('span', 'width: 40px; text-align: right; opacity: .8;', fmt(value));
      const input = range(min, max, step);
      input.value = value; input.fill();
      input.oninput = () => { const v = Number(input.value); out.textContent = fmt(v); onInput(v); };
      return rowOf(el('span', LABEL, label), input, out);
    }
    // One line: − slider + value reset. The slider covers ±30 s; the buttons and keys go to ±60 s.
    function delayRow(get, set) {
      const input = range(-30, 30, 0.1);
      const out = el('span', 'width: 44px; text-align: right;');
      const update = () => { input.value = get(); input.fill(); out.textContent = fmtDelay(get()); };
      const change = v => { set(Math.round(v * 10) / 10); update(); };
      input.oninput = () => change(Number(input.value));
      const btn = (name, title, fn) => { const b = hover(el('button', 'display: flex; padding: 6px; border: 0; border-radius: 50%; background: none; color: #fff; cursor: pointer;')); b.title = title; b.appendChild(icon(name, 16)); b.onclick = fn; return b; };
      const r = rowOf(btn('minus', '0.1 s earlier', () => change(get() - 0.1)), input, btn('plus', '0.1 s later', () => change(get() + 0.1)), out, btn('reset', 'Reset to 0', () => change(0)));
      r.style.gap = '4px';
      panel.appendChild(r);
      update();
      return update;
    }
    // Custom colour: a picker inside the menu, previewed live. Done keeps it; X or Cancel puts the old colour back.
    let picking = null;
    const hex = (h, s, v) => '#' + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
    function toHsv(c) {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
      const v = Math.max(r, g, b), d = v - Math.min(r, g, b);
      const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return [h * 60, v ? d / v : 0, v];
    }
    function renderColor() {
      let [h, s, v] = toHsv(picking.get());
      const finish = keep => { if (!keep) picking.set(picking.old); else GM_setValue('febColors', [picking.get(), ...GM_getValue('febColors', []).filter(c => c !== picking.get())].slice(0, 7)); applyLook(); view = picking.back; render(); };
      const bar = rowOf(el('span', 'flex: 1; font-weight: bold;', picking.title));
      const x = hover(el('button', 'display: flex; padding: 6px; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer;'));
      x.title = 'Close without saving'; x.appendChild(icon('close', 16)); x.onclick = () => finish(false);
      bar.appendChild(x);
      const area = el('div', 'position: relative; height: 110px; border-radius: 3px; cursor: crosshair; touch-action: none;');
      const dot = el('div', 'position: absolute; width: 10px; height: 10px; margin: -6px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 2px #000; pointer-events: none;');
      area.appendChild(dot);
      const hue = el('input', 'width: 100%;');
      hue.className = 'feb-hue'; hue.type = 'range'; hue.min = 0; hue.max = 359; hue.value = h;
      const swatch = el('span', 'width: 28px; height: 28px; flex: none; border-radius: 3px;');
      const code = el('input', FIELD);
      code.maxLength = 7; code.spellcheck = false;
      const paint = () => {
        area.style.background = `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hex(h, 1, 1)})`;
        dot.style.left = s * 100 + '%'; dot.style.top = (1 - v) * 100 + '%';
        swatch.style.background = picking.get();
      };
      const apply = () => { const c = hex(h, s, v); picking.set(c); code.value = c; applyLook(); paint(); };
      const move = ev => {
        const r = area.getBoundingClientRect();
        s = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
        v = 1 - Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
        apply();
      };
      area.onpointerdown = ev => { area.setPointerCapture(ev.pointerId); move(ev); };
      area.onpointermove = ev => { if (area.hasPointerCapture(ev.pointerId)) move(ev); };
      hue.oninput = () => { h = Number(hue.value); apply(); };
      code.value = picking.get();
      code.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(code.value)) { picking.set(code.value.toLowerCase()); applyLook(); [h, s, v] = toHsv(picking.get()); hue.value = h; paint(); } };
      const line = el('div', 'display: flex; gap: 8px;'); line.append(swatch, code);
      const buttons = el('div', 'display: flex; gap: 8px;'); buttons.append(chip('Cancel', false, () => finish(false)), chip('Done', true, () => finish(true)));
      const use = c => { picking.set(c); code.value = c; [h, s, v] = toHsv(c); hue.value = h; applyLook(); paint(); };
      if (window.EyeDropper) {
        const drop = chip('Pick from screen', false, () => new window.EyeDropper().open().then(r => use(r.sRGBHex.toLowerCase())).catch(() => {}));
        drop.style.flex = 'none';
        line.appendChild(drop);
      }
      const recent = GM_getValue('febColors', []);
      const extra = [];
      {
        const row = el('div', 'display: flex; align-items: center; gap: 6px;');
        row.appendChild(el('span', 'opacity: .6; font-size: 11px; margin-right: 2px;', 'Recent'));
        if (!recent.length) row.appendChild(el('span', 'opacity: .4; font-size: 11px;', 'colours you keep with Done'));
        recent.forEach(c => { const b = el('button', 'width: 18px; height: 18px; padding: 0; border: 1px solid rgba(255,255,255,0.4); border-radius: 50%; cursor: pointer; background: ' + c + ';'); b.title = c; b.onclick = () => use(c); row.appendChild(b); });
        extra.push(row);
      }
      panel.append(bar, boxed(area, hue, line, ...extra, buttons));
      paint();
    }
    // Move mode: a sheet over the video takes all touches (so no seeking or pausing), and dragging anywhere on it,
    // the subtitle included, moves the subtitle. Done or Esc goes back to the menu.
    // Help while dragging, never a limit: the subtitle snaps softly to the horizontal centre and to the straight lines
    // through where the drag started (guide lines show when it snaps, and pulling past the snap distance frees it).
    // Shift locks one direction, Alt turns snapping off. Arrow keys nudge it exactly; Centre puts it back in the
    // horizontal middle at its current height.
    let moveKeyHandler = null;   // the drag mode's key listener, removed if the player closes while dragging
    art.on('destroy', () => { if (moveKeyHandler) window.removeEventListener('keydown', moveKeyHandler, true); });
    function startMove(T) {
      const back = view, node = T === S2 ? layer2 : layer, wasPlaying = !art.video.paused;
      closePanel();
      if (wasPlaying) art.pause();
      moving = T;
      lastKey = lastKey2 = null;
      const SNAP = 8;     // px
      const sheet = el('div', 'position: absolute; inset: 0; z-index: 85; cursor: move; touch-action: none; border: 2px dashed rgba(255,255,255,0.6); box-sizing: border-box;');
      ['click', 'dblclick', 'mousedown', 'touchstart', 'touchmove', 'touchend', 'contextmenu'].forEach(n => sheet.addEventListener(n, ev => ev.stopPropagation()));
      const GUIDE = 'position: absolute; pointer-events: none; display: none; ';
      const guideV = el('div', GUIDE + 'top: 0; bottom: 0; width: 0; border-left: 1px solid rgba(110,231,255,0.95);');
      const guideH = el('div', GUIDE + 'left: 0; right: 0; height: 0; border-top: 1px solid rgba(110,231,255,0.95);');
      const guides = (gx, gy) => {
        guideV.style.display = gx == null ? 'none' : '';
        guideH.style.display = gy == null ? 'none' : '';
        if (gx != null) guideV.style.left = (gx - 2) + 'px';      // the sheet's 2px border
        if (gy != null) guideH.style.top = (gy - 2) + 'px';
      };
      const clamp = (v, half, size) => Math.max(half, Math.min(size - half, v)) / size;
      const where = () => { const p = $player.getBoundingClientRect(), r = node.getBoundingClientRect(); return { p, r, x: r.left + r.width / 2 - p.left, y: r.top + r.height / 2 - p.top }; };
      const put = (cx, cy) => { const { p, r } = where(); T.xy = { x: clamp(cx, r.width / 2, p.width), y: clamp(cy, r.height / 2, p.height) }; applyLook(); };
      const step = (dx, dy) => { const w = where(); put(w.x + dx, w.y + dy); };
      const bar = el('div', 'position: absolute; left: 8px; top: 8px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; cursor: default;');
      bar.addEventListener('pointerdown', ev => ev.stopPropagation());
      let from = null;
      const finish = () => {
        sheet.remove();
        window.removeEventListener('keydown', onMoveKey, true);
        moving = null;
        lastKey = lastKey2 = null;
        if (wasPlaying) art.play();
        open(); view = back; render(); place();
      };
      const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const onMoveKey = ev => {
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); finish(); return; }
        const d = KEYS[ev.key];
        if (!d || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        ev.preventDefault(); ev.stopImmediatePropagation();      // not the player's seek or volume keys
        const k = ev.shiftKey ? 10 : 1;
        step(d[0] * k, d[1] * k);
      };
      window.addEventListener('keydown', onMoveKey, true);
      moveKeyHandler = onMoveKey;
      const row = el('div', 'display: flex; gap: 6px;');
      row.append(chip('Reset', false, () => { T.xy = null; applyLook(); }),
        chip('Centre', false, () => { const w = where(); put(w.p.width / 2, w.y); }),
        chip('Done', true, finish));
      const touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      const hint = el('div', 'max-width: 250px; padding: 3px 6px; border-radius: 3px; background: rgba(0,0,0,0.55); font-size: 11px; line-height: 1.3;',
        touch ? 'Snaps to the centre and straight lines.' : 'Snaps to the centre and straight lines. Shift locks a direction, Alt drags freely, arrow keys nudge.');
      bar.append(row, hint);
      sheet.append(guideV, guideH, bar);
      sheet.onpointerdown = ev => {
        const w = where();
        sheet.setPointerCapture(ev.pointerId);
        from = { px: ev.clientX, py: ev.clientY, x: w.x, y: w.y };
      };
      sheet.onpointermove = ev => {
        if (!from || !sheet.hasPointerCapture(ev.pointerId)) return;
        const { p, r } = where();
        let cx = from.x + ev.clientX - from.px, cy = from.y + ev.clientY - from.py, gx = null, gy = null;
        if (ev.shiftKey) {
          if (Math.abs(cx - from.x) >= Math.abs(cy - from.y)) { cy = from.y; gy = from.y; } else { cx = from.x; gx = from.x; }
        } else if (!ev.altKey) {
          const near = (v, list) => list.reduce((best, g) => Math.abs(g - v) <= SNAP && (best == null || Math.abs(g - v) < Math.abs(best - v)) ? g : best, null);
          gx = near(cx, [p.width / 2, from.x]);
          gy = near(cy, [from.y]);
          if (gx != null) cx = gx;
          if (gy != null) cy = gy;
        }
        T.xy = { x: clamp(cx, r.width / 2, p.width), y: clamp(cy, r.height / 2, p.height) };
        applyLook();
        guides(gx, gy);
      };
      sheet.onpointerup = sheet.onpointercancel = () => { from = null; guides(null, null); };
      $player.appendChild(sheet);
    }
    const kind = t => (t.fmt ? t.fmt.toUpperCase() : '') + (current === t && t.fmt === 'ass' ? (t.mode === 'styled' ? ' · styled' : ' · plain text' + (t.auto ? ' (automatic)' : '')) : '');

    function render() {
      panel.textContent = '';
      delayUI = null;
      statusEl = el('div', 'padding: 6px 12px; color: #fcd34d; font-size: 12px;', statusText);
      statusEl.style.display = statusText ? '' : 'none';
      if (view === 'search') return renderSearch();
      if (view === 'opensubs') return renderOpenSubs();
      if (view === 'url') return renderUrl();
      if (view === 'color') return renderColor();
      if (view === 'encoding' || view === 'encoding2') {
        const two = view === 'encoding2', track = two ? second : current;
        head('Encoding');
        SUB_ENCODINGS.forEach(([v, n]) => item({ label: n, checked: track && track.enc === v, onClick: () => {
          view = two ? 'two' : 'first';
          if (track) { track.enc = v; if (two) setSecond(track); else activate(track); }
          render();
        } }));
        return;
      }
      if (view === 'tracks' || view === 'second') {
        const two = view === 'second';
        head('Track');
        item({ icon: 'add', label: 'Add subtitle', onClick: () => { addSlot = two ? 2 : 1; PARENT.add = view; view = 'add'; render(); } });
        const chosen = two ? second : current;
        const pick = t => () => { if (two) { if (t && t === current) activate(null); setSecond(t); } else activate(t); view = two ? 'two' : 'first'; render(); };
        item({ label: 'Off', checked: !chosen, onClick: pick(null) });
        tracks.forEach(t => {
          const elsewhere = two ? (t === current ? 'now first' : '') : (t === second ? 'now second' : '');
          item({ label: t.name, sub: [kind(t), elsewhere].filter(Boolean).join(' · '), checked: chosen === t, onClick: pick(t), actions: [
            { icon: 'trash', title: 'Remove from this list', onClick: () => removeTrack(t) },
            { icon: 'download', title: 'Download', onClick: () => saveTrack(t) }] });
        });
        panel.appendChild(statusEl);
        return;
      }
      if (view === 'first') {
        head('First subtitle');
        item({ icon: 'cc', label: 'Track', value: current ? current.name : 'Off', to: 'tracks' });
        item({ icon: 'time', label: 'Timing', value: fmtDelay(S.delay), to: 'timing' });
        item({ icon: 'look', label: 'Appearance', value: S.size + '%', to: 'look' });
        if (current) {
          const enc = SUB_ENCODINGS.find(x => x[0] === current.enc);
          item({ icon: 'file', label: 'Encoding', value: enc ? enc[1] : current.enc, to: 'encoding' });
          if (current.fmt === 'ass') {
            const styledOn = S.render === 'styled' && !current.auto;
            panel.appendChild(rowOf(el('span', LABEL, 'ASS'),
              chip('Styled', styledOn, () => { S.render = 'styled'; current.forceStyled = true; jassubFailed = false; saveStyle(); activate(current); }),
              chip('Plain text', !styledOn, () => { S.render = 'plain'; current.forceStyled = false; saveStyle(); activate(current); })));
            if (current.auto) panel.appendChild(note('Plain text was chosen automatically: this file has characters the styled renderer cannot draw (for example Chinese, Japanese, Arabic or Hebrew). Styled forces it anyway.'));
          }
        }
        panel.appendChild(statusEl);
        return;
      }
      if (view === 'two') {
        head('Second subtitle');
        item({ icon: 'second', label: 'Track', value: second ? second.name : 'Off', to: 'second' });
        item({ icon: 'time', label: 'Timing', value: fmtDelay(S2.delay), to: 'timing2' });
        item({ icon: 'look', label: 'Appearance', value: S2.size + '%', to: 'look2' });
        if (second) {
          const enc = SUB_ENCODINGS.find(x => x[0] === second.enc);
          item({ icon: 'file', label: 'Encoding', value: enc ? enc[1] : second.enc, to: 'encoding2' });
        }
        panel.appendChild(statusEl);
        return;
      }
      if (view === 'add') {
        head(addSlot === 2 ? 'Add to second' : 'Add to first');
        item({ icon: 'search', label: 'Search Wyzie', sub: 'Key needed', to: 'search', disabled: !ctx || !ctx.id });
        item({ icon: 'search', label: 'Search OpenSubtitles', sub: 'No key needed', to: 'opensubs', disabled: !ctx || !ctx.id });
        item({ icon: 'file', label: 'Load file', onClick: () => {
          const inp = el('input'); inp.type = 'file'; inp.accept = '.srt,.vtt,.ass,.ssa,.txt,text/*';
          inp.onchange = () => { view = addedTo(); render(); loadFile(inp.files[0], addSlot); };
          inp.click();
        } });
        item({ icon: 'link', label: 'From link', to: 'url' });
        panel.appendChild(note('You can also drop a subtitle file onto the video.'));
        panel.appendChild(statusEl);
        return;
      }
      if (view === 'timing') {
        head('First: timing');
        delayUI = delayRow(() => S.delay, setDelay);
        panel.appendChild(note('Positive = later. Keys: Z earlier, X later.'));
        return;
      }
      if (view === 'timing2') {
        head('Second: timing');
        delayRow(() => S2.delay, v => { S2.delay = Math.max(-60, Math.min(60, v)); lastKey2 = null; });
        panel.appendChild(note('Positive = later.'));
        return;
      }
        const custom = (title, get, set) => {
          const b = el('button', 'width: 28px; height: 20px; flex: none; padding: 0; border: 1px solid rgba(255,255,255,0.6); border-radius: 3px; cursor: pointer; background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);');
          b.title = 'Pick your own colour';
          b.onclick = () => { picking = { title, get, set, old: get(), back: view }; view = 'color'; render(); };
          return b;
        };
      if (view === 'look' || view === 'look2') {
        const two = view === 'look2', T = two ? S2 : S;
        head(two ? 'Second: appearance' : 'First: appearance');
        if (!two && current && current.mode === 'styled') panel.appendChild(note('This ASS file keeps its own look. These apply to plain text subtitles.'));
        panel.appendChild(slider('Size', 50, 250, 5, T.size, v => { T.size = v; applyLook(); }, v => v + '%'));
        panel.appendChild(slider('Height', 0, 40, 1, T.pos, v => { T.pos = v; T.xy = null; applyLook(); }, v => v + '%'));
        const colors = rowOf(el('span', LABEL, 'Colour'));
        COLORS.forEach(([name, value]) => {
          const b = el('button', 'width: 20px; height: 20px; flex: none; padding: 0; border: 0; border-radius: 50%; cursor: pointer; background: ' + value + ';' + (T.color === value ? ' box-shadow: 0 0 0 2px #000, 0 0 0 4px var(--art-theme, #16a34a);' : ''));
          b.title = name;
          b.onclick = () => { T.color = value; applyLook(); render(); };
          colors.appendChild(b);
        });
        colors.appendChild(custom(two ? 'Second colour' : 'Colour', () => T.color, c => { T.color = c; }));
        panel.appendChild(colors);
        panel.appendChild(rowOf(el('span', LABEL, 'Edge'), ...LOOKS.map(([v, n]) => chip(n, T.look === v, () => { T.look = v; applyLook(); render(); }))));
        if (T.look === 'box') panel.appendChild(slider('Opacity', 0, 100, 5, T.bg, v => { T.bg = v; applyLook(); }, v => v + '%'));
        if (two) panel.appendChild(rowOf(el('span', LABEL, 'Position'), ...[['top', 'Top', 6], ['bottom', 'Bottom', 16]].map(([v, n, pos]) => chip(n, !S2.xy && S2.place === v, () => { if (S2.place !== v) { S2.place = v; S2.pos = pos; } S2.xy = null; applyLook(); render(); }))));
        const fixed = !two && current && current.mode === 'styled';
        item({ icon: 'move', label: 'Move by dragging', sub: fixed ? 'Choose Plain text to move this ASS file' : '', value: T.xy ? 'Custom' : '', disabled: fixed, onClick: () => startMove(T) });
        if (T.xy) item({ icon: 'reset', label: 'Back to default position', onClick: () => { T.xy = null; applyLook(); render(); } });
        return;
      }
      item({ icon: 'eye', label: 'Show subtitles', value: S.visible ? 'On' : 'Off', onClick: toggleVisible });
      item({ icon: 'cc', label: 'First subtitle', value: current ? current.name : 'Off', to: 'first' });
      item({ icon: 'second', label: 'Second subtitle', value: second ? second.name : 'Off', to: 'two' });
      panel.appendChild(statusEl);
    }
    function renderUrl() {
      head('From link');
      const input = el('input', FIELD);
      input.placeholder = 'https://… (.srt, .vtt, .ass)';
      input.spellcheck = false;
      const go = chip('Load', true, () => { const u = input.value.trim(); if (u) { view = addedTo(); render(); loadUrl(u, undefined, undefined, addSlot); } });
      input.onkeydown = ev => { if (ev.key === 'Enter') go.click(); };
      panel.append(boxed(input, go), statusEl);
    }
    // OpenSubtitles through Stremio's public add-on: no key, looked up by IMDb id (plus season and episode).
    let osCache = null;          // the results for this video, kept until the player is closed
    async function renderOpenSubs() {
      head('Search (OpenSubtitles)');
      const body = el('div');
      body.appendChild(note('Loading…'));
      panel.append(statusEl, body);
      try {
        if (!osCache) {
          const id = ctx.tv ? `series/${ctx.id}:${ctx.s}:${ctx.e}` : `movie/${ctx.id}`;
          const buf = await subFetchBuffer(`https://opensubtitles-v3.strem.io/subtitles/${id}.json`);
          const list = JSON.parse(new TextDecoder().decode(buf)).subtitles;
          if (!Array.isArray(list)) throw new Error('Unexpected reply');
          osCache = list.filter(x => x && x.url && x.lang).map(x => ({ url: x.url, lang: x.lang, langName: osLangName(x.lang), file: x.subtitleFileName || x.movieReleaseName || '' }));
        }
      } catch (err) {
        if (body.isConnected) { body.textContent = ''; body.append(note('Search failed: ' + err.message), boxed(chip('Try again', true, render))); }
        return;
      }
      if (!body.isConnected) return;       // the menu moved on while this was loading
      body.textContent = '';
      if (!osCache.length) { body.appendChild(note('No subtitles found.')); return; }
      const names = new Map(osCache.map(x => [x.lang, x.langName]));
      const picker = el('select', FIELD);
      [...names].sort((a, b) => a[1].localeCompare(b[1])).forEach(([code, name]) => picker.add(new Option(`${name} (${osCache.filter(x => x.lang === code).length})`, code)));
      picker.add(new Option('All languages', ''));
      const saved = GM_getValue('osLang', 'eng');
      picker.value = saved === '' || names.has(saved) ? saved : names.has('eng') ? 'eng' : '';
      const list = el('div');
      const show = () => {
        list.textContent = '';
        osCache.filter(x => !picker.value || x.lang === picker.value).forEach((x, n) => {
          const name = x.file || `${x.langName} ${n + 1}`;
          list.appendChild(item({ label: name, sub: x.langName + ' · OpenSubtitles', noTick: true,
            onClick: () => { view = addedTo(); render(); loadUrl(x.url, name, undefined, addSlot); },
            action: { icon: 'download', title: 'Download', onClick: () => saveOpenSub(x.url, name) } }));
        });
      };
      picker.onchange = () => { GM_setValue('osLang', picker.value); show(); list.scrollTop = 0; };
      const bar = el('div');
      bar.append(boxed(picker), statusEl);
      body.append(bar, list);
      scrollOnly(list, bar);
      show();
    }
    async function saveOpenSub(url, name) {
      setStatus('Downloading…');
      try {
        const buf = await subFetchBuffer(url);
        setStatus('');
        saveSubtitle(name, subDetect(subDecode(buf, 'auto')), buf);
      } catch (err) { setStatus('Download failed: ' + err.message); }
    }
    function renderSearch() {
      const badge = makeWyzieBadge('margin-left: auto; font-size: 12px; font-weight: normal; opacity: .7; font-variant-numeric: tabular-nums;');
      head('Search (Wyzie)', badge);
      panel.appendChild(statusEl);
      const body = el('div');
      panel.appendChild(body);
      const keyForm = warn => {
        body.textContent = '';
        const input = el('input', FIELD);
        input.placeholder = 'Paste Wyzie API key';
        input.value = getWyzieKey();
        input.autocomplete = 'off';
        input.spellcheck = false;
        if (window.CSS?.supports?.('-webkit-text-security', 'disc')) input.style.setProperty('-webkit-text-security', 'disc');
        const save = chip('Save', true, () => { if (input.value.trim()) { GM_setValue('wyzieKey', input.value.trim()); run(); } });
        const help = el('a', 'color: #fff; opacity: .7; text-align: center;', 'Get a key');
        help.href = KEY_HELP_URL; help.target = '_blank'; help.rel = 'noopener';
        body.append(boxed(el('div', warn ? 'color: #fcd34d;' : 'opacity: .8;', warn || 'Wyzie needs your own API key. It is saved by your userscript manager.'), input, save, help));
      };
      async function run() {
        panel.insertBefore(statusEl, body);   // back above the body, in case it was in the pinned bar
        if (!getWyzieKey()) return keyForm('');
        badge.refresh();
        body.textContent = '';
        body.appendChild(note('Loading…'));
        const turn = ++wyzieTurn;
        const stale = () => turn !== wyzieTurn || view !== 'search' || !body.isConnected;
        getWyzieSources(sources => {
          if (stale()) return;
          const source = chosenWyzieSource(sources, wyzieSource);
          const sourcePicker = makeSourcePicker(sources, source, key => { wyzieSource = key; run(); });
          sourcePicker.style.cssText = FIELD;
          body.textContent = '';
          if (!source) { body.append(boxed(sourcePicker)); return; }
          body.append(boxed(sourcePicker), note('Loading…'));
          searchWyzie(wyzieCache, buildWyzieUrl(ctx.id, ctx.tv ? ctx.s : '', ctx.tv ? ctx.e : '', source), (subs, error) => {
            if (stale()) return;
            if (error === 'Key rejected') return keyForm(error);
            if (error && error !== 'Pro-only source') { keyForm(error); body.prepend(boxed(sourcePicker)); return; }
            body.textContent = '';
            if (error || !subs.length) { body.append(boxed(sourcePicker), note(error || 'No subtitles found.')); return; }
            const names = new Map(subs.map(s => [s.lang, s.langName]));
            const picker = el('select', FIELD);
            [...names].sort((a, b) => a[1].localeCompare(b[1])).forEach(([code, name]) => picker.add(new Option(`${name} (${subs.filter(s => s.lang === code).length})`, code)));
            picker.add(new Option('All languages', ''));
            const saved = GM_getValue('subLang', 'en');
            picker.value = saved === '' || names.has(saved) ? saved : names.has('en') ? 'en' : '';
            const list = el('div');
            const show = () => {
              list.textContent = '';
              subs.filter(s => !picker.value || s.lang === picker.value).sort((a, b) => a.ai - b.ai).forEach(s => {
                const b = item({ label: s.fileName || (s.langName + ' subtitle'), sub: [s.langName, s.format.toUpperCase(), s.source, s.ai ? 'AI translation' : ''].filter(Boolean).join(' · '),
                  onClick: () => { view = addedTo(); render(); loadUrl(s.url, s.fileName || `${s.langName} (${s.format.toUpperCase()})`, s.format === 'ssa' ? 'ass' : s.format, addSlot); },
                  noTick: true, action: { icon: 'download', title: 'Download', onClick: () => saveResult(s) } });
                list.appendChild(b);
              });
            };
            picker.onchange = () => { GM_setValue('subLang', picker.value); show(); list.scrollTop = 0; };
            show();
            const bar = el('div');
            bar.append(boxed(sourcePicker, picker), statusEl);
            body.append(bar, list);
            scrollOnly(list, bar);
          });
        });
      }
      run();
    }
    return { toggle, isOpen, close: closePanel, nudge, toggleVisible };
  }
  // FEBPLAY-END
  function openFebboxModal(ctx) {
    document.getElementById('feb-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'feb-modal';
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 10010; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; font-family: Arial;';
    const panel = document.createElement('div');
    panel.style.cssText = 'background: #fff; color: #111; width: 420px; max-width: 94%; max-height: min(80vh, calc(100% - 16px)); overflow: auto; border-radius: 8px; padding: 12px; font-size: 13px; box-shadow: 0 8px 28px rgba(0,0,0,0.4);';
    const head = document.createElement('div');
    head.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-weight: bold; font-size: 15px;';
    head.textContent = 'Febbox';
    const x = document.createElement('button');
    x.textContent = '×';
    x.style.cssText = 'background: none; border: none; font-size: 20px; line-height: 1; cursor: pointer; color: #555;';
    head.appendChild(x);
    const body = document.createElement('div');
    const foot = document.createElement('div');
    foot.style.cssText = 'margin-top: 10px; padding-top: 6px; border-top: 1px solid #eee; display: flex; gap: 12px; flex-wrap: wrap; font-size: 11px;';
    panel.append(head, body, foot);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    const onKey = ev => { if (ev.key === 'Escape') close(); };
    // The visible area shrinks when a phone keyboard opens: keep the popup inside it, with the field in view.
    const vv = window.visualViewport;
    const reveal = () => { const f = document.activeElement; if (f && f.tagName === 'INPUT' && panel.contains(f)) f.scrollIntoView({ block: 'nearest' }); };
    const fit = () => {
      Object.assign(overlay.style, { top: vv.offsetTop + 'px', left: vv.offsetLeft + 'px', width: vv.width + 'px', height: vv.height + 'px', right: 'auto', bottom: 'auto' });
      reveal();
    };
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
    panel.addEventListener('focusin', () => setTimeout(reveal, 300));
    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
    }
    x.onclick = close;
    overlay.onclick = ev => { if (ev.target === overlay) close(); };
    document.addEventListener('keydown', onKey);
    const line = (text, css) => {
      const d = document.createElement('div');
      d.textContent = text;
      d.style.cssText = css || 'margin: 4px 0;';
      return d;
    };
    const btnCss = 'padding: 4px 10px; font-size: 12px; font-weight: bold; border: none; border-radius: 6px; cursor: pointer;';
    function footLink(text, color, fn) {
      const b = document.createElement('button');
      b.textContent = text;
      b.style.cssText = `background: none; border: none; color: ${color}; text-decoration: underline; cursor: pointer; padding: 0;`;
      b.onclick = fn;
      foot.appendChild(b);
      return b;
    }
    // Always available, whatever the popup is showing: re-enter or remove the token, or give a share link.
    footLink('Change token', '#125784', () => showTokenForm(''));
    footLink('Remove token', '#b91c1c', () => { GM_setValue('febboxToken', ''); showTokenForm('Token removed.'); });
    const back = footLink('Back', '#125784', () => showSources(''));
    // Token links need a saved token, and Back has nowhere to go from the source picker itself.
    function syncFoot(onPicker) {
      foot.style.display = getFebboxToken() ? 'flex' : 'none';
      back.style.display = onPicker ? 'none' : '';
    }
    let turn = 0;           // a lookup that was left (Back, token change) must not overwrite the popup
    let lastSource = '';
    function showTokenForm(note) {
      turn++;
      syncFoot(false);
      body.textContent = '';
      if (note) body.appendChild(line(note, 'margin: 0 0 6px; color: #b45309;'));
      const help = line('Paste a Febbox token (the value of the "ui" cookie). Log in at febcloud.com and copy it with ', 'margin: 0 0 8px; color: #333; font-size: 12px;');
      const extractor = document.createElement('a');
      extractor.href = 'https://github.com/Myst1cX/febbox-token-extractor';
      extractor.target = '_blank';
      extractor.rel = 'noopener noreferrer';
      extractor.textContent = 'Febbox Token Extractor';
      extractor.style.cssText = 'color: #125784; text-decoration: underline;';
      help.append(extractor, '. The token is stored only by the userscript manager and sent only to febbox.com and febcloud.com.');
      body.appendChild(help);
      const input = document.createElement('input');
      input.value = getFebboxToken();
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.placeholder = 'Paste Febbox token';
      // Masked with CSS, never type=password, so password managers leave the field alone (same as the Wyzie key).
      const cssMask = !!window.CSS?.supports?.('-webkit-text-security', 'disc');
      let hidden = true;
      const applyMask = () => {
        if (cssMask) input.style.setProperty('-webkit-text-security', hidden ? 'disc' : 'none');
        else { input.style.color = hidden ? 'transparent' : '#111'; input.style.textShadow = hidden ? '0 0 6px #111' : 'none'; }
      };
      input.style.cssText = 'width: 100%; box-sizing: border-box; font-size: 12px; padding: 5px 26px 5px 5px; color: #111; background: #fff; border: 1px solid #ccc; border-radius: 4px;';
      applyMask();
      const field = document.createElement('div');
      field.style.cssText = 'position: relative;';
      const eye = document.createElement('button');
      eye.type = 'button';
      eye.textContent = '👁';
      eye.title = 'Show token';
      eye.style.cssText = 'position: absolute; right: 2px; top: 50%; transform: translateY(-50%); background: none; border: none; padding: 0 3px; font-size: 13px; cursor: pointer; opacity: 0.45;';
      eye.onclick = () => { hidden = !hidden; applyMask(); eye.style.opacity = hidden ? '0.45' : '1'; eye.title = hidden ? 'Show token' : 'Hide token'; };
      field.append(input, eye);
      const msg = line('', 'margin: 4px 0; color: #b91c1c; font-size: 12px;');
      const save = document.createElement('button');
      save.textContent = 'Save and continue';
      save.style.cssText = btnCss + 'margin-top: 6px; background: #125784; color: #fff;';
      save.onclick = () => {
        const t = cleanFebboxToken(input.value);
        if (!t) { msg.textContent = 'That does not look like a Febbox token (it starts with "ey").'; return; }
        GM_setValue('febboxToken', t);
        showSources('');
      };
      body.append(field, msg, save);
    }
    // Where the links come from. Nothing is looked up until one of these is chosen.
    function showSources(note) {
      if (!getFebboxToken()) return showTokenForm(note);
      turn++;
      syncFoot(true);
      body.textContent = '';
      if (note) body.appendChild(line(note, 'margin: 0 0 6px; color: #b45309;'));
      if (ctx.tv) body.appendChild(line(`Season ${ctx.s}, episode ${ctx.e}`, 'margin: 0 0 6px; font-weight: bold;'));
      const button = (text, primary, fn) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.style.cssText = btnCss + 'margin-top: 6px; ' + (primary ? 'background: #125784; color: #fff;' : 'background: #e3eef6; color: #125784;');
        b.onclick = fn;
        return b;
      };
      const saved = febSavedShare(ctx.id);
      if (saved) {
        body.appendChild(button('Use saved share', true, () => run('saved')));
        body.appendChild(line(`${saved.origin || 'Febbox'}/share/${saved.key}`, 'margin: 4px 0 8px; font-size: 11px; color: #555; word-break: break-all;'));
      }
      body.appendChild(button(saved ? 'Find on ShowBox again' : 'Find on ShowBox', !saved, () => run('showbox')));
      body.appendChild(line('Or paste a Febbox share link or share code for this title:', 'margin: 10px 0 4px; color: #333; font-size: 12px;'));
      const input = document.createElement('input');
      input.placeholder = 'https://…/share/…';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.style.cssText = 'width: 100%; box-sizing: border-box; font-size: 12px; padding: 5px; color: #111; background: #fff; border: 1px solid #ccc; border-radius: 4px;';
      const msg = line('', 'margin: 4px 0; color: #b91c1c; font-size: 12px;');
      const use = button('Use link', false, () => {
        const share = parseFebShare(input.value);
        if (!share) { msg.textContent = 'That does not look like a Febbox share link.'; return; }
        febSaveShare(ctx.id, share);
        run('saved');
      });
      input.onkeydown = ev => { if (ev.key === 'Enter') use.click(); };
      body.append(input, msg, use);
      if (saved) {
        const forget = button('Forget saved share', false, () => { febForgetShare(ctx.id); showSources(''); });
        forget.style.marginLeft = '6px';
        body.appendChild(forget);
      }
    }
    function showError(err) {
      body.textContent = '';
      body.appendChild(line(err.message || String(err), 'margin: 0 0 8px; color: #b91c1c;'));
      const retry = document.createElement('button');
      retry.textContent = 'Retry';
      retry.style.cssText = btnCss + 'background: #125784; color: #fff; margin-right: 6px;';
      retry.onclick = () => run(lastSource);
      body.appendChild(retry);
      const extra = (text, fn) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.style.cssText = btnCss + 'background: #e3eef6; color: #125784; margin: 4px 6px 0 0;';
        b.onclick = fn;
        body.appendChild(b);
      };
      if (err.kind === 'blocked') {
        const open = document.createElement('a');
        open.textContent = 'Open ShowBox';
        open.href = SHOWBOX_ORIGIN + '/';
        open.target = '_blank';
        open.rel = 'noopener noreferrer';
        open.style.cssText = btnCss + 'display: inline-block; background: #e3eef6; color: #125784; text-decoration: none; margin: 4px 6px 0 0;';
        body.appendChild(open);
      }
      if (febSavedShare(ctx.id)) extra('Forget saved share', () => { febForgetShare(ctx.id); showSources(''); });
    }
    function showLinks(links) {
      body.textContent = '';
      body.appendChild(line(links[0].file, 'margin: 0 0 8px; font-size: 11px; color: #555; word-break: break-all;'));
      links.forEach(l => {
        const row = document.createElement('div');
        row.style.cssText = 'display: flex; align-items: center; gap: 6px; margin: 4px 0;';
        const label = document.createElement('div');
        label.style.cssText = 'flex: 1; font-weight: bold;';
        label.textContent = l.quality + (l.size ? ' · ' + l.size : '') + (/\.m3u8(\?|$)/i.test(l.url) ? ' · HLS' : '');
        const watch = document.createElement('button');
        watch.textContent = 'Watch';
        if (febCanWatch(l)) {
          watch.title = 'Play in this page';
          watch.style.cssText = btnCss + 'background: #16a34a; color: #fff;';
          watch.onclick = () => openFebPlayer(l, ctx);
        } else {
          watch.disabled = true;
          watch.title = 'Browsers cannot play this format. Use Download.';
          watch.style.cssText = btnCss + 'background: #e5e7eb; color: #9ca3af; cursor: not-allowed;';
        }
        const dl = document.createElement('a');
        dl.textContent = 'Download';
        dl.title = /\.m3u8(\?|$)/i.test(l.url) ? 'Open the m3u8 link' : 'Open the file link';
        dl.href = l.url;
        dl.target = '_blank';
        dl.rel = 'noopener noreferrer';
        dl.style.cssText = btnCss + 'background: #125784; color: #fff; text-decoration: none;';
        const copy = document.createElement('button');
        // The button is sized for "Copied" from the start, so Watch and Download don't move when the text changes.
        const copyText = document.createElement('span');
        const copyRoom = document.createElement('span');
        copyText.textContent = 'Copy';
        copyRoom.textContent = 'Copied';
        copyText.style.cssText = 'grid-area: 1 / 1;';
        copyRoom.style.cssText = 'grid-area: 1 / 1; visibility: hidden;';
        copy.append(copyText, copyRoom);
        copy.style.cssText = btnCss + 'display: inline-grid; justify-items: center; background: #e3eef6; color: #125784;';
        copy.onclick = () => {
          const done = () => { copyText.textContent = 'Copied'; setTimeout(() => { copyText.textContent = 'Copy'; }, 1200); };
          if (navigator.clipboard?.writeText) navigator.clipboard.writeText(l.url).then(done, () => window.prompt('Copy this link:', l.url));
          else window.prompt('Copy this link:', l.url);
        };
        row.append(label, watch, dl, copy);
        body.appendChild(row);
      });
    }
    async function run(source) {
      lastSource = source;
      const mine = ++turn;
      const token = getFebboxToken();
      if (!token) return showTokenForm('');
      syncFoot(false);
      body.textContent = '';
      const status = line('Starting…', 'margin: 4px 0; color: #333;');
      body.appendChild(status);
      try {
        const links = await febboxResolve(ctx, token, text => { status.textContent = text; }, source);
        if (mine === turn) showLinks(links);
      } catch (err) {
        if (mine === turn) showError(err);
      }
    }
    showSources('');
  }
  // FEBBOX-END
  function appendFebboxBtn(dd, ctx) {
    dd.appendChild(createPlayerBtn('Feb', '#16a34a', '#fff', '', false, () => openFebboxModal(ctx)));
  }
  function createPlayerBtn(name, bgColor, textColor, url, deprecated, onClick) {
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
    btn.addEventListener('click', e => { e.stopPropagation(); if (onClick) onClick(); else window.open(url, '_blank'); });
    return btn;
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
  // The Watch menu: a list of sources and, once the TMDB lookup is done, "Active" / "Retired" tabs under it. The
  // menu grows upwards, so tabs at the bottom stay where they are when the list changes.
  // vh on phones includes the area behind the browser's bars, so heights use dvh (vh stays as the fallback).
  const maxHeightCss = gap => `box-sizing: border-box; max-height: calc(100vh - ${gap}px); max-height: calc(100dvh - ${gap}px);`;
  const LIST_CSS = 'flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr; grid-auto-rows: max-content; column-gap: 4px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin;';
  function makeWatchMenu(extraCSS) {
    const dd = makePlayerDropdown(`${extraCSS} overflow: hidden;`);
    dd.className = 'watch-dd';
    const active = document.createElement('div');
    active.style.cssText = LIST_CSS;
    dd.appendChild(active);
    dd.list = active;
    // Called whenever the menu opens, changes or the screen resizes: one column if it fits, otherwise two.
    dd.fit = () => {
      if (dd.style.display !== 'flex') return;
      const shown = dd.retired && active.style.display === 'none' ? dd.retired : active;
      shown.style.gridTemplateColumns = '1fr';
      if (shown.scrollHeight > shown.clientHeight + 1) shown.style.gridTemplateColumns = 'repeat(2, minmax(64px, 1fr))';
    };
    dd.onOpen = () => {
      if (dd.select) dd.select(false); else dd.fit();
      active.scrollTop = 0;
    };
    return dd;
  }
  function appendTmdbPlayers(dd, getUrl) {
    const retired = document.createElement('div');
    retired.style.cssText = LIST_CSS;
    retired.style.display = 'none';
    PLAYERS_TMDB.forEach(p => (p.deprecated ? retired : dd.list).appendChild(
      createPlayerBtn(p.name, p.color, p.textColor, getUrl(p), p.deprecated)
    ));
    const bar = document.createElement('div');
    bar.style.cssText = 'flex: none; display: flex; gap: 4px; min-width: 116px; border-top: 1px solid #ccc; margin-top: 4px; padding-top: 4px;';
    const tabs = ['Active', 'Retired'].map((label, i) => {
      const tab = document.createElement('button');
      tab.textContent = label;
      tab.style.cssText = 'flex: 1; padding: 6px; border: none; border-radius: 6px; font-weight: bold; font-size: 11px; white-space: nowrap; cursor: pointer;';
      tab.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        dd.select(i === 1);
      });
      bar.appendChild(tab);
      return tab;
    });
    dd.retired = retired;
    dd.select = showRetired => {
      dd.list.style.display = showRetired ? 'none' : 'grid';
      retired.style.display = showRetired ? 'grid' : 'none';
      tabs.forEach((tab, i) => {
        const on = (i === 1) === showRetired;
        tab.style.background = on ? '#125784' : '#e3eef6';
        tab.style.color = on ? '#bad8eb' : '#125784';
        tab.setAttribute('aria-pressed', String(on));
      });
      // The divider goes between the tabs and the list, whichever side the tabs are on.
      const down = dd.style.flexDirection === 'column-reverse';
      Object.assign(bar.style, down
        ? { borderTop: 'none', borderBottom: '1px solid #ccc', margin: '0 0 4px', padding: '0 0 4px' }
        : { borderTop: '1px solid #ccc', borderBottom: 'none', margin: '4px 0 0', padding: '4px 0 0' });
      dd.fit();
    };
    dd.append(retired, bar);
    dd.select(false);
  }
  // Episode list menus: the room around a card changes as you scroll, so it is measured each time one opens. The menu
  // sits above the card's three buttons, or below the card when the top of the screen is too close. When it opens
  // downwards the tabs go on top, next to the buttons, so they still stay put.
  function placeEpisodeMenu(dd, card) {
    const BUTTONS = 96;      // height taken by Subs, Download and Watch at the bottom of the card
    const screen = window.visualViewport?.height || window.innerHeight;
    const bottom = card.getBoundingClientRect().bottom;
    const above = bottom - BUTTONS - 8;
    const below = screen - bottom - 12;
    const up = above >= 340 || above >= below;
    dd.style.top = up ? 'auto' : 'calc(100% + 4px)';
    dd.style.bottom = up ? BUTTONS + 'px' : 'auto';
    dd.style.maxHeight = Math.max(160, Math.min(up ? above : below, screen - 16)) + 'px';
    if (dd.classList.contains('watch-dd')) {
      dd.style.flexDirection = up ? 'column' : 'column-reverse';
    }
  }
  function attachToggle(triggerBtn, dd, scopeEl) {
    let closeListener = null;
    triggerBtn.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      const isOpen = dd.style.display === 'flex';
      if (isOpen) {
        dd.style.display = 'none';
        if (closeListener) { document.removeEventListener('click', closeListener, true); closeListener = null; }
      } else {
        dd.style.display = 'flex';
        if (dd.place) dd.place();
        if (dd.onOpen) dd.onOpen();
        setTimeout(() => {
          closeListener = ev => {
            if (!dd.contains(ev.target) && !triggerBtn.contains(ev.target)) {
              dd.style.display = 'none';
              document.removeEventListener('click', closeListener, true);
              closeListener = null;
            }
          };
          document.addEventListener('click', closeListener, true);
        }, 0);
      }
    });
  }
  const KEY_HELP_URL = 'https://docs.wyzie.io/subs/usage/api-keys';
  function getWyzieKey() {
    return GM_getValue('wyzieKey', '');
  }
  function buildWyzieUrl(id, s, e, source) {
    let url = `https://sub.wyzie.io/search?id=${id}&format=srt,vtt,ass&source=${encodeURIComponent(source)}&key=${encodeURIComponent(getWyzieKey())}`;
    if (s && e) url += `&season=${s}&episode=${e}`;
    return url;
  }
  function describeError(status, json) {
    const said = `${(json && json.message) || ''} ${(json && json.details) || ''}`;
    if (status === 403 && /not available on free plan/i.test(said)) return 'Pro-only source';
    if (status === 403 && /on hold/i.test(said)) return 'Key on hold';
    if (status === 403 && /paid feature/i.test(said)) return 'Pro-only feature';
    if (status === 401 || status === 403) return 'Key rejected';
    if (status === 402 || status === 429) return 'Request limit reached';
    return (json && json.message) || `Subtitle service error (${status})`;
  }
  function fetchWyzie(url, cb) {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      onload: r => {
        noteWyzieBalance(r.responseHeaders);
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
  // The sources your key can use, from Wyzie's live list (this check costs no request). Kept for this page per key;
  // if it fails, only the default source is offered and the check is tried again next time.
  const WYZIE_DEFAULT_SOURCE = 'charlie';
  const WYZIE_SOURCE_NOTES = { oscar: 'Hebrew only' };
  const wyzieSourceLists = new Map();
  function getWyzieSources(cb) {
    const key = getWyzieKey();
    if (wyzieSourceLists.has(key)) return cb(wyzieSourceLists.get(key));
    const fallback = () => cb([{ key: WYZIE_DEFAULT_SOURCE, tier: 'free' }]);
    GM_xmlhttpRequest({
      method: 'GET',
      url: `https://sub.wyzie.io/sources?key=${encodeURIComponent(key)}`,
      onload: r => {
        let json = null;
        try { json = JSON.parse(r.responseText); } catch {}
        const usable = json && json.key && json.key.valid === true && Array.isArray(json.tiered)
          ? json.tiered.filter(x => x && typeof x.key === 'string' && x.available !== false) : [];
        if (!usable.length) return fallback();
        usable.sort((a, b) => (b.key === WYZIE_DEFAULT_SOURCE) - (a.key === WYZIE_DEFAULT_SOURCE));
        wyzieSourceLists.set(key, usable);
        cb(usable);
      },
      onerror: fallback
    });
  }
  // The source picked in this player or menu, or '' (nothing searched yet) if none was picked or your key cannot use it.
  function chosenWyzieSource(sources, key) {
    return key && sources.some(x => x.key === key) ? key : '';
  }
  // Requests left on the Wyzie key. GET /usage is free (it costs no requests) and is read once per page load, plus once
  // more only if a free key's daily reset time has passed. After that the X-Wyzie-Balance header of every search and
  // download is the only thing that changes the number: no timer, no polling, no extra request.
  const wyzieUsage = { key: '', data: null, asked: false, asking: false, retryAt: 0, listeners: new Set() };
  const wyzieNum = v => Number(v).toLocaleString();
  function wyzieUsageNotify() { wyzieUsage.listeners.forEach(fn => { try { fn(); } catch {} }); }
  function wyzieUsageText() {
    const d = wyzieUsage.data;
    if (!d || wyzieUsage.key !== getWyzieKey() || !Number.isFinite(d.balance)) return '';
    return d.limit ? `${wyzieNum(d.balance)}/${wyzieNum(d.limit)}` : wyzieNum(d.balance);
  }
  function wyzieUsageTip() {
    const d = wyzieUsage.data;
    if (!d || !d.limit) return 'Wyzie requests left on this key';
    // reset_at is a unix time; the browser shows it in this device's own time zone and clock format.
    const at = d.reset && d.reset * 1000 > Date.now() ? new Date(d.reset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return 'Wyzie requests left today' + (at ? ` (resets at ${at})` : '');
  }
  function refreshWyzieUsage() {
    const key = getWyzieKey();
    if (!key) return;
    if (wyzieUsage.key !== key) Object.assign(wyzieUsage, { key, data: null, asked: false, retryAt: 0 });
    const d = wyzieUsage.data;
    const resetPassed = !!(d && d.reset && Date.now() > d.reset * 1000);     // a new day: the old number is no longer true
    if (wyzieUsage.asking || Date.now() < wyzieUsage.retryAt || (wyzieUsage.asked && !resetPassed)) return;
    wyzieUsage.asked = wyzieUsage.asking = true;
    GM_xmlhttpRequest({
      method: 'GET',
      url: `https://sub.wyzie.io/usage?key=${encodeURIComponent(key)}&days=1`,
      onload: r => {
        wyzieUsage.asking = false;
        if (getWyzieKey() !== key) return;
        let j = null;
        try { j = JSON.parse(r.responseText); } catch {}
        if (r.status === 200 && j && Number.isFinite(j.balance)) {
          wyzieUsage.data = { balance: j.balance, limit: j.key_type === 'free' ? (j.daily_limit || 1000) : null, reset: j.reset_at || null };
        } else if (r.status >= 400 && r.status < 500) wyzieUsage.retryAt = Date.now() + 10 * 60000;   // refused (for example a browser-safe key): 'asked' stays true, so it is not asked again on this page load
        wyzieUsageNotify();
      },
      onerror: () => { wyzieUsage.asking = wyzieUsage.asked = false; }     // not reached: the next time the view opens may try again
    });
  }
  // Called with the response headers of every Wyzie search and download. subFetchBuffer also passes other https
  // downloads (a pasted subtitle link) through here; only a Wyzie server sends these headers, and they only move
  // the number shown, nothing that is downloaded or run.
  function noteWyzieBalance(headersText) {
    const bal = /^x-wyzie-balance:\s*(-?\d+)/im.exec(headersText || '');
    if (!bal || wyzieUsage.key !== getWyzieKey()) return;
    const plan = (/^x-wyzie-plan:\s*(\w+)/im.exec(headersText) || [])[1];
    if (wyzieUsage.data) wyzieUsage.data.balance = +bal[1];
    else if (plan) wyzieUsage.data = { balance: +bal[1], limit: plan === 'free' ? 1000 : null, reset: null };
    wyzieUsageNotify();
  }
  function makeWyzieBadge(css) {
    const b = document.createElement('span');
    b.style.cssText = css;
    let seen = false;
    const paint = () => {
      const t = wyzieUsageText();
      b.textContent = t;
      b.title = t ? wyzieUsageTip() : '';
      b.style.display = t ? '' : 'none';
    };
    const listener = () => {
      if (b.isConnected) seen = true;
      else if (seen) { wyzieUsage.listeners.delete(listener); return; }
      paint();
    };
    wyzieUsage.listeners.add(listener);
    b.refresh = () => { refreshWyzieUsage(); paint(); };
    b.refresh();
    return b;
  }
  function makeSourcePicker(sources, current, onPick) {
    const sel = document.createElement('select');
    sel.title = 'Source';
    if (!current) sel.add(new Option('Pick a source…', ''));
    sources.forEach(x => sel.add(new Option(['Source: ' + x.key, x.tier === 'paid' ? 'Pro' : 'Free', WYZIE_SOURCE_NOTES[x.key]].filter(Boolean).join(' · '), x.key)));
    sel.value = current;
    sel.onchange = () => onPick(sel.value);
    return sel;
  }
  // Searches one source. A successful answer is kept in the given cache, so switching back does not ask again.
  function searchWyzie(cache, url, cb) {
    if (cache.has(url)) return cb(cache.get(url));
    fetchWyzie(url, (subs, error) => {
      if (!error) cache.set(url, subs);
      cb(subs, error);
    });
  }
  function fetchText(url, cb) {
    if (!/^https:\/\//i.test(url)) return alert('Subtitle download failed: unsafe link');
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      responseType: 'blob',
      onload: r => {
        noteWyzieBalance(r.responseHeaders);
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
    Object.assign(btn.style, {
      padding: '6px',
      minWidth: '0',
      background: '#2e2e2e',
      color: '#fff',
      border: 'none',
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
        const filename = fileName || (() => {
          const epTag = s && e ? `_S${String(s).padStart(2, '0')}E${String(e).padStart(2, '0')}` : '';
          return `${fallbackName}${epTag}_${index}.${format}`;
        })();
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
  const OS_NAMES = { pob: 'Portuguese (Brazil)', pom: 'Portuguese (Mozambique)', zht: 'Chinese (traditional)', zhe: 'Chinese (bilingual)', zhc: 'Chinese (Cantonese)', mne: 'Montenegrin', spl: 'Spanish (Latin America)', spn: 'Spanish (Spain)', ea: 'Spanish (Latin America)' };
  const osLangName = code => { if (OS_NAMES[code]) return OS_NAMES[code]; try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) || code; } catch { return code; } };
  function renderOpenSubsMenu(box, id, s, e) {
    layoutSubs(box, false);
    box.textContent = '';
    box.dataset.state = 'loading';
    const turn = box.wyzieTurn = (box.wyzieTurn || 0) + 1;          // shared with Wyzie: only the latest search may draw
    const back = document.createElement('button');
    back.textContent = '‹ Back';
    back.style.cssText = 'grid-column: span 2; justify-self: start; background: none; border: none; padding: 0; color: #666; font-size: 11px; cursor: pointer;';
    back.onclick = ev => { ev.stopPropagation(); renderSubs(box, id, s, e); };
    box.appendChild(back);
    addSubMessage(box, 'Loading...');
    const show = (subs, error) => {
      if (turn !== box.wyzieTurn || box.dataset.state !== 'loading') return;
      box.textContent = '';
      box.dataset.state = error ? '' : 'done';
      box.appendChild(back);
      if (error || !subs.length) return addSubMessage(box, error || 'No subtitles');
      const names = new Map(subs.map(x => [x.lang, osLangName(x.lang)]));
      const picker = document.createElement('select');
      picker.style.cssText = 'grid-column: span 2; font-size: 12px; padding: 3px; background: #fff; color: #111;';
      [...names].sort((a, b) => a[1].localeCompare(b[1])).forEach(([code, name]) => picker.add(new Option(`${name} (${subs.filter(x => x.lang === code).length})`, code)));
      const saved = GM_getValue('osLang', 'eng');
      picker.value = names.has(saved) ? saved : names.has('eng') ? 'eng' : picker.options[0].value;
      const list = document.createElement('div');
      list.addEventListener('scroll', hideTip);
      list.style.cssText = 'grid-column: span 2; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; max-height: 45vh; max-height: 45dvh; overflow-y: auto; overflow-x: hidden;';
      const fill = () => {
        list.textContent = '';
        subs.filter(x => x.lang === picker.value).forEach((x, n) => {
          const file = x.subtitleFileName || '';
          const format = (file.match(/\.(srt|vtt|ass|ssa)$/i) || [])[1]?.toLowerCase() || 'srt';
          const name = file && !/\.(srt|vtt|ass|ssa)$/i.test(file) ? `${file}.${format}` : file;
          list.appendChild(createSubButton(n + 1, x.url, `${getCleanTitle()}_${picker.value}`, s, e, 'OpenSubtitles', name, format));
        });
      };
      picker.onclick = ev => ev.stopPropagation();
      picker.onchange = () => { GM_setValue('osLang', picker.value); fill(); };
      box.append(picker, list);
      addScrollbar(list);
      fill();
    };
    const path = s && e ? `series/${id}:${s}:${e}` : `movie/${id}`;
    subFetchBuffer(`https://opensubtitles-v3.strem.io/subtitles/${path}.json`).then(buf => {
      const list = JSON.parse(new TextDecoder().decode(buf)).subtitles;
      if (!Array.isArray(list)) throw new Error('Unexpected reply');
      show(list.filter(x => x && x.url && x.lang));
    }).catch(err => show([], 'Search failed: ' + err.message));
  }
  // The browser's scrollbar changes shape on hover and differs between browsers, so the Subs lists draw their own:
  // always the same width, with arrows, and the same 6px gap on both sides.
  function addScrollbar(list) {
    const make = (css, text) => { const n = document.createElement('div'); n.style.cssText = css; if (text) n.textContent = text; return n; };
    const wrap = make('grid-column: span 2; display: flex; gap: 6px;');
    const bar = make('width: 12px; flex: none; display: flex; flex-direction: column; background: #f1f1f1; touch-action: none; user-select: none; cursor: default;');
    const arrowCss = 'height: 12px; flex: none; font-size: 8px; line-height: 12px; text-align: center; color: #666;';
    const up = make(arrowCss, '▲\uFE0E'), down = make(arrowCss, '▼\uFE0E');
    const track = make('flex: 1; position: relative;');
    const thumb = make('position: absolute; left: 2px; width: 8px; border-radius: 4px; background: #8b8b8b;');
    track.appendChild(thumb);
    bar.append(up, track, down);
    list.style.flex = '1';
    list.style.minWidth = '0';
    list.style.scrollbarWidth = 'none';
    list.replaceWith(wrap);
    wrap.append(list, bar);
    const travel = () => track.clientHeight - thumb.offsetHeight;
    const range = () => list.scrollHeight - list.clientHeight;
    const draw = () => {
      bar.style.display = range() > 0 ? 'flex' : 'none';
      if (range() <= 0) return;
      thumb.style.height = Math.max(20, track.clientHeight * list.clientHeight / list.scrollHeight) + 'px';
      thumb.style.top = travel() * list.scrollTop / range() + 'px';
    };
    let grab = null;
    bar.addEventListener('click', ev => ev.stopPropagation());
    up.addEventListener('pointerdown', ev => { ev.preventDefault(); list.scrollTop -= 40; });
    down.addEventListener('pointerdown', ev => { ev.preventDefault(); list.scrollTop += 40; });
    track.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      if (ev.target !== thumb) { list.scrollTop += (ev.clientY < thumb.getBoundingClientRect().top ? -1 : 1) * list.clientHeight; return; }
      grab = { y: ev.clientY, top: list.scrollTop };
      thumb.setPointerCapture(ev.pointerId);
    });
    thumb.addEventListener('pointermove', ev => { if (grab && travel() > 0) list.scrollTop = grab.top + (ev.clientY - grab.y) * range() / travel(); });
    thumb.addEventListener('lostpointercapture', () => { grab = null; });
    list.addEventListener('scroll', draw);
    new ResizeObserver(draw).observe(list);
    new MutationObserver(draw).observe(list, { childList: true });     // another language was picked
    draw();
  }
  function layoutSubs(box, compact) {
    Object.assign(box.style, compact
      ? { gridTemplateColumns: '1fr', gap: '0', padding: '4px', minWidth: '80px' }
      : { gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', padding: '6px', minWidth: '204px' });
  }
  function renderSubs(box, id, s, e) {
    layoutSubs(box, true);
    hideTip();
    box.textContent = '';
    box.dataset.state = '';
    [
      { name: 'Wyzie', color: '#125784', textColor: '#bad8eb', open: () => renderWyzie(box, id, s, e) },
      { name: 'OpenSubtitles', color: '#3f6212', textColor: '#fff', open: () => renderOpenSubsMenu(box, id, s, e) },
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
    const cache = box.wyzieCache || (box.wyzieCache = new Map());   // lasts until the menu is rebuilt
    const turn = box.wyzieTurn = (box.wyzieTurn || 0) + 1;          // a slower, older search must not overwrite a newer one
    // Still the latest search, and the box has not moved on to another screen since.
    const stale = () => turn !== box.wyzieTurn || box.dataset.state !== 'loading';
    const makeTop = () => {
      const top = document.createElement('div');
      top.style.cssText = 'grid-column: span 2; display: flex; justify-content: space-between; align-items: center; gap: 8px;';
      const back = document.createElement('button');
      back.textContent = '‹ Back';
      back.style.cssText = 'background: none; border: none; padding: 0; color: #666; font-size: 11px; cursor: pointer;';
      back.onclick = () => renderSubs(box, id, s, e);
      top.append(back, makeWyzieBadge('font-size: 11px; color: #666; font-variant-numeric: tabular-nums;'));
      return top;
    };
    const makeChangeKey = () => {
      const change = document.createElement('button');
      change.textContent = 'Change key';
      change.style.cssText = 'grid-column: span 2; background: none; border: none; color: #666; font-size: 10px; text-decoration: underline; cursor: pointer;';
      change.onclick = () => {
        box.textContent = '';
        box.dataset.state = '';
        addKeyForm(box, id, s, e);
      };
      return change;
    };
    getWyzieSources(sources => {
      if (stale()) return;
      const source = chosenWyzieSource(sources, box.wyzieSource);
      const sourcePicker = makeSourcePicker(sources, source, key => { box.wyzieSource = key; renderWyzie(box, id, s, e); });
      sourcePicker.style.cssText = 'grid-column: span 2; font-size: 12px; padding: 3px; background: #fff; color: #111;';
      box.textContent = '';
      if (!source) {
        // Nothing is searched until a source is picked; the state keeps this screen if the menu is closed and reopened.
        box.dataset.state = 'pick';
        box.append(makeTop(), sourcePicker, makeChangeKey());
        return;
      }
      box.appendChild(sourcePicker);
      addSubMessage(box, 'Loading...');
      searchWyzie(cache, buildWyzieUrl(id, s, e, source), (subs, error) => {
        if (stale()) return;
        box.textContent = '';
        box.dataset.state = error ? '' : 'done';
        box.appendChild(makeTop());
        if (error !== 'Key rejected') box.appendChild(sourcePicker);
        if (error) {
          addSubMessage(box, error);
          if (error === 'Pro-only source') return;     // the key is fine: pick another source
          return addKeyForm(box, id, s, e);
        }
        if (!subs.length) addSubMessage(box, 'No subtitles');
        const baseName = getCleanTitle();
        // All languages arrive in one search; the picker only filters them, so switching costs nothing.
        const list = document.createElement('div');
        list.addEventListener('scroll', hideTip);
        list.style.cssText = 'grid-column: span 2; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; max-height: 45vh; max-height: 45dvh; overflow-y: auto; overflow-x: hidden;';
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
          addScrollbar(list);
        }
        box.appendChild(makeChangeKey());
      });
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
      gap: 6px; min-width: 140px; grid-auto-rows: max-content; overflow-y: auto; ${maxHeightCss(90)}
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
      const dd = makeWatchMenu(`position: absolute; right: 8px; bottom: 50%; z-index: 10000; ${maxHeightCss(90)}`);
      PLAYERS_IMDB.forEach(p => dd.list.appendChild(
        createPlayerBtn(p.name, p.color, p.textColor, p.tv(imdbId, ep.s, ep.e))
      ));
      appendFebboxBtn(dd.list, { id: imdbId, tv: true, s: ep.s, e: ep.e });
      const btn = document.createElement('button');
      btn.className = 'watch-ep-btn';
      btn.textContent = 'Watch';
      Object.assign(btn.style, {
        position: 'absolute', right: '8px', bottom: '8px',
        padding: '4px 10px', background: '#125784', color: '#bad8eb',
        border: 'none', cursor: 'pointer', fontWeight: 'bold',
        borderRadius: '6px', fontSize: '12px', zIndex: '9999', opacity: '0.95'
      });
      dd.place = () => placeEpisodeMenu(dd, card);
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
  function attachDownloadMenu(btn, container, imdbId, ep, place) {
    const tail = ep ? `tv/${ep.seriesId}/${ep.s}/${ep.e}` : `movie/${imdbId}`;
    const dd = makePlayerDropdown(`position: absolute; overflow-y: auto; ${place}`);
    dd.appendChild(createPlayerBtn('VidSrc', '#125784', '#bad8eb', `https://dl.vidsrc.party/${tail}`));
    // Nxsha: its own download endpoint (/dl/movie/{id} or /dl/tv/{id}/{s}/{e}); it takes the IMDb id, so no lookup is needed.
    dd.appendChild(createPlayerBtn('Nxsha', '#C026D3', '#fff', `https://nxsha.space/dl/${tail}`));
    const wait = document.createElement('button');
    wait.textContent = 'Streamrip…';
    wait.disabled = true;
    wait.style.cssText = 'display: block; width: 100%; margin: 2px 0; padding: 4px 10px; background: #e5e7eb; color: #6b7280; border: none; border-radius: 6px; font-weight: bold; font-size: 13px; white-space: nowrap;';
    dd.appendChild(wait);
    // VidVault: same path as VidSrc, with the IMDb id, so no lookup is needed. It stays below Streamrip, which replaces its placeholder in place.
    dd.appendChild(createPlayerBtn('VidVault', '#be123c', '#fff', `https://vidvault.to/${tail}`));
    let asked = false;
    // Look the title up only when the menu is first opened, so episode lists don't fire a lookup per card.
    btn.addEventListener('click', () => {
      if (asked) return;
      asked = true;
      getTmdbInfo(ep ? ep.seriesId : imdbId).then(info => {
        if (!info || info.type !== (ep ? 'tv' : 'movie')) { wait.textContent = 'No Streamrip'; return; }
        const path = ep ? `tv/${info.id}/${ep.s}/${ep.e}` : `movie/${info.id}`;
        wait.replaceWith(createPlayerBtn('Streamrip', '#0f766e', '#fff', `https://streamrip.fun/${path}`));
      });
    });
    if (container.matches('.episode-item-wrapper, .list_item')) dd.place = () => placeEpisodeMenu(dd, container);
    attachToggle(btn, dd, container);
    container.appendChild(dd);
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
      const btn = document.createElement('button');
      btn.className = 'vf-dl-btn';
      btn.textContent = 'Download';
      Object.assign(btn.style, {
        position: 'absolute', right: '8px', bottom: '36px', zIndex: '9999',
        padding: '4px 10px', background: '#125784', color: '#bad8eb',
        border: 'none', cursor: 'pointer', fontWeight: 'bold',
        borderRadius: '6px', fontSize: '12px',
        opacity: '0.95', display: 'block'
      });
      attachDownloadMenu(btn, card, imdbId, { seriesId: imdbId, s: ep.s, e: ep.e }, `right: 8px; bottom: 50%; z-index: 10000; ${maxHeightCss(90)}`);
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
        placeEpisodeMenu(dropdown, card);
      };
      document.addEventListener('click', ev => {
        if (dropdown && !dropdown.contains(ev.target) && !btn.contains(ev.target)) { dropdown.remove(); dropdown = null; }
      }, true);
      card.appendChild(btn);
    });
  }
  function styleEpisodeGuide() {
    const link = document.querySelector('a[href*="/episodes"]');
    // Checked by what the link shows now, because IMDb can redraw its contents and keep the same element.
    if (!link || (link.textContent === 'Episode guide (Watch)' && link.style.backgroundColor)) return;
    link.textContent = 'Episode guide (Watch)';
    Object.assign(link.style, {
      display: 'inline-block', padding: '8px 12px',
      marginLeft: '4px', marginRight: '6px',
      background: '#125784', color: '#bad8eb',
      fontWeight: 'bold', borderRadius: '6px', textDecoration: 'none'
    });
  }
  function addMovieWatchButton() {
    if (document.getElementById('watch-main-btn')) return;
    const imdbId = getImdbId();
    if (!imdbId) return;
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; bottom: 10px; right: 10px; z-index: 10003; font-family: Arial;';
    const ep = getEpisodePageInfo();
    const dd = makeWatchMenu(`position: absolute; right: 0; bottom: calc(100% + 104px); z-index: 10004; ${maxHeightCss(170)}`);
    PLAYERS_IMDB.forEach(p => dd.list.appendChild(
      createPlayerBtn(p.name, p.color, p.textColor, ep ? p.tv(ep.seriesId, ep.s, ep.e) : p.movie(imdbId))
    ));
    appendFebboxBtn(dd.list, ep ? { id: ep.seriesId, tv: true, s: ep.s, e: ep.e } : { id: imdbId, tv: false });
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
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; bottom: 60px; right: 10px; z-index: 10003; font-family: Arial;';
    const btn = document.createElement('button');
    btn.id = 'vf-dl-main-btn';
    btn.textContent = 'Download';
    Object.assign(btn.style, {
      padding: '10px 14px', background: '#125784', color: '#bad8eb',
      border: 'none', cursor: 'pointer', fontWeight: 'bold',
      borderRadius: '6px', display: 'block',
      filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.2))'
    });
    attachDownloadMenu(btn, container, imdbId, getEpisodePageInfo(), `right: 0; bottom: calc(100% + 54px); z-index: 10004; ${maxHeightCss(170)}`);
    container.appendChild(btn);
    document.body.appendChild(container);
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
      z-index: 10003; grid-auto-rows: max-content; overflow-y: auto; ${maxHeightCss(170)}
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
    }, true);
    container.appendChild(dd);
    container.appendChild(btn);
    document.body.appendChild(container);
  }
  function init() {
    document.addEventListener('pointerdown', hideTip, true);
    window.addEventListener('resize', () => document.querySelectorAll('.watch-dd').forEach(dd => { if (dd.style.display === 'flex' && dd.place) dd.place(); dd.fit(); }));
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
      new MutationObserver(styleEpisodeGuide).observe(document.body, { childList: true, subtree: true });
    } else {
      addMovieWatchButton();
      addMovieDownloadButton();
      addMovieSubButton();
    }
  }
  if (location.hostname === 'www.showbox.media') {
    if (window.top === window) showboxHelper();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
