# IMDb Watch, Download & Subtitles (Fork)

A userscript that adds Watch, Download and Subtitle buttons to IMDb title pages, with a companion page that extracts audio from videos for Whisper subtitles.

## Features

- Watch and download movies and episodes from several sources.
- Play Febbox streams in a built-in player that resumes where you left off.
- Search Wyzie subtitles in all languages (SRT, VTT and ASS).
- Show two subtitles at once, with separate delay and appearance settings.
- Extract a video's audio in your browser to create subtitles with Whisper.

## Installation

1. Install a userscript manager such as [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/).
2. Open the [userscript](https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/IMDb-Watch-Download-Subtitles%20(Fork).user.js).
3. Click **Install**.
4. Open any title page on [IMDb](https://www.imdb.com/).

## Setup

### Febbox (Feb source)

1. Install [Febbox Token Extractor](https://github.com/Myst1cX/febbox-token-extractor).
2. Log in at [febcloud.com](https://www.febcloud.com/) and copy your token.
3. On IMDb, click **Feb** and paste the token.

### Wyzie subtitles

1. Get an [API key](https://docs.wyzie.io/subs/usage/api-keys).
2. On IMDb, click **Subs**, choose **Wyzie** and enter the key.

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
