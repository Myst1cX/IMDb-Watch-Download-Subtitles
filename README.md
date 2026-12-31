<p align="center">
  <img src="logo/imdb-watch-logo.png" alt="IMDb Watch logo" width="128">
</p>

# IMDb Watch, Download & Subtitles (Fork)

LATEST VERSION: v3.0.20.fork

A userscript that adds Watch, Download and Subtitle buttons to IMDb title pages, with a companion page that extracts audio from videos for Whisper subtitles.

## Features

- Watch movies and episodes from several sources.
- The Watch menu has two tabs at the bottom: **Active** for working sources and **Retired** for dead ones, kept in case they return under a similar domain.
- A long list of sources is compacted to fit your screen: it switches from one column to two, and if that is still too tall, the list scrolls while the tabs stay in place.
- Download movies and episodes through VidSrc, Nxsha, Streamrip or VidVault.
- Feb source: Plays Febbox streams in a custom built-in player that resumes where you left off. In it, you can load or download subtitles from the subtitle menu and show two subtitles at once, each with its own delay and appearance settings. Every other watch source opens in its own player and has only that player's features.
- Search Wyzie subtitles by source, in all languages (SRT, VTT and ASS).
- Search OpenSubtitles without an API key.
- Extract a video's audio in your browser to create subtitles with Whisper.

## Installation

1. Install a userscript manager such as [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/).
2. Open the [userscript](https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles%20(Fork).user.js).
3. Click **Install**.
4. Go to [IMDb](https://www.imdb.com/) and open the title you want.

> [!NOTE]
> The script adds **Watch**, **Download** and **Subs** buttons in these places:
>
> - **Movies:** on the movie's page.
> - **TV shows:** on the episode guide, which has a set of buttons for every episode, and on each individual episode's own page. They are not added to the show's main IMDb page.

## Downloading

Click **Download** on a title page or an episode, then choose **VidSrc**, **Nxsha**, **Streamrip** or **VidVault**.

## Setup

### Febbox (Feb source)

1. Install [Febbox Token Extractor](https://github.com/Myst1cX/febbox-token-extractor).
2. Log in at [febcloud.com](https://www.febcloud.com/) and copy your token.
3. On IMDb, click **Feb**, paste the token and click **Save and continue**.
4. Click **Find on ShowBox**, or paste a Febbox share link and click **Use link**.

### Wyzie subtitles

1. Get an [API key](https://docs.wyzie.io/subs/usage/api-keys).
2. On IMDb, click **Subs**, choose **Wyzie** and enter the key.
3. Pick a source. The list shows the sources your key can use (depending on whether you are on the free or pro plan),
   and the menu shows how many requests you have left.

### OpenSubtitles

No API key needed. Click **Subs**, choose **OpenSubtitles**, pick a language and download your chosen subtitle.

## Subtitles in the Feb player

These controls are in the built-in player that opens when you click **Watch** and select the **Feb** source. Other sources open their own players.

Click **CC** (or press **C**), open **First subtitle** or **Second subtitle**, then choose **Track** and **Add subtitle**. Pick one of:

- **Search Wyzie** (needs an API key)
- **Search OpenSubtitles** (no key needed)
- **Load file** from your computer
- **From link**, to paste a subtitle link

You can also drop a subtitle file onto the video.

To save a subtitle file to your device, click the download button next to a subtitle in the search results, or next to a subtitle already added under **Track**.

To remove a subtitle from the player, click the trash button next to it under **Track**.

## Whisper subtitles

Open the [Whisper Subtitles page](https://myst1cx.github.io/IMDb-Watch-Download-Subtitles/whisper/whisper-subs.html), or click **Subs** and choose **Whisper**. Your video is not uploaded anywhere.

### Extract the audio

1. Choose a video.
2. Select the audio track, if there is more than one.
3. Click **Save audio**.

### Create subtitles in PotPlayer

1. Open the `.wav` file.
2. Right-click and choose **Subtitles > Create subtitles from audio**.
3. Select **Faster-Whisper-XXL** and **large-v3-turbo**.
4. Select the spoken language, enable **Save subtitles in the same folder**, and start.
5. Move the `.srt` file next to your video.

## Other scripts

The [`other-imdb-scripts`](other-imdb-scripts) folder contains smaller IMDb userscripts.

## Credits

Original script by [mrrobot](https://greasyfork.org/en/users/1083784-mrrobot), forked by Myst1cX. Released under the [MIT License](LICENSE).

The Feb source's custom player is built on [ArtPlayer](https://github.com/zhw2590582/ArtPlayer). It plays streams with [hls.js](https://github.com/video-dev/hls.js) and draws styled ASS subtitles with [JASSUB](https://github.com/ThaUnknown/jassub), through the [artplayer-plugin-jassub](https://github.com/zhw2590582/ArtPlayer) plugin.

OpenSubtitles results come through Stremio's public OpenSubtitles v3 add-on, with subtitles from [OpenSubtitles](https://www.opensubtitles.org/).
