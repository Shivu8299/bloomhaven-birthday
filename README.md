# bloomhaven-birthday
A third-person birthday adventure through a blossom-lined city, with music, a wish fountain and a bouquet finale.

[Play Bloomhaven](https://shivu8299.github.io/bloomhaven-birthday/)

## Get started

Turn your phone sideways. Tap **Play game**, choose **Male** or **Female**, then tap **Start game**. Use the left stick to walk, push it fully to run, and swipe on the right to look around. Use the camera button to center the view. **Pause → Camera settings** lets you change both axes separately.

On a keyboard, move with WASD and drag to turn, or use the arrow keys. Press Shift to run, Space to jump, R to center, E to interact, M for the map and Esc to close a menu or pause.

## Explore the city

Tap **City map** to travel to any stop. Walk through the doors or use the gold **Enter** prompt.

| Stop | What to try |
| --- | --- |
| Memory Museum | View ten framed paintings. |
| Vinyl Library | Choose one of five turntables. |
| Café Amour | Order a dish, wait for service and take three bites or sips. |
| Afterglow DJ | Walk toward the music and dance with the crowd. |
| Fountain Square | Make a wish and watch the fireworks. |
| Fleur & Stem | Choose three to five flowers and wrap the bouquet to see the ending. |

## Personalize a copy

[Open Bloomhaven Studio](https://shivu8299.github.io/bloomhaven-birthday/studio.html) to customize a copy on a phone. Fill in the name and message, choose your files, then select **Play preview**. Use **Close preview → Save GitHub ZIP** to download the game with your edits. Extract the ZIP before uploading the files. The editor keeps selections on your device. It cannot publish or change this site.

Edit [config.js](config.js) and keep the quotes, commas and brackets. Every file and link you add to this public repository can be viewed by anyone. Use only media you can share publicly.

| Field | Edit |
| --- | --- |
| `name`, `from`, `message` | Birthday name, sender and closing line |
| `photos` | Ten individual image links or relative paths such as `media/photos/01.jpg` |
| `songs` | Five records, each with a `title` and a `src` such as `media/songs/01.mp3` |
| `menu` | Dish, in-game price and food model |

For Google Drive, paste an individual shared file link such as `https://drive.google.com/file/d/FILE_ID/view` inside a photo slot or song's `src`. Some links require sign-in or block playback. For reliable playback, upload the files alongside the game and use their relative paths. Folder fields are for the separate offline importer only. Blank slots use the original paintings and browser-generated music.

The stage playlist is independent. [stage.js](stage.js) controls the fixed DJ set. It uses an original instrumental loop by default. To supply a playlist, add your audio files to `media/dj/` and set `window.STAGE_FILES` to an array of paths in play order. Changing the five library songs leaves this playlist intact.

## Run locally

Open a terminal in the game folder and run `python3 -m http.server 8000 --bind 127.0.0.1` or use `py` on Windows. Open [the game on your computer](http://127.0.0.1:8000/). The site also runs directly on GitHub Pages from the root of `main`.
