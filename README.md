# bloomhaven-birthday
A third-person birthday adventure through a blossom-lined city, with music, a wish fountain and a bouquet you can carry around town.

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
| Fleur & Stem | Choose three to five flower types and wrap your bouquet. Keep it while exploring, or rewrap it to change the flowers. |

## Personalize a copy

[Open Bloomhaven Studio](https://shivu8299.github.io/bloomhaven-birthday/studio.html) to customize a copy on a phone. Fill in the name and message, choose your files, then select **Play preview**. Use **Close preview → Save GitHub ZIP** to download the game with your edits. Extract the ZIP before uploading the files. The editor keeps selections on your device. It cannot publish or change this site.

### Change the birthday name

Open [pic/name.js](pic/name.js), replace the name inside the quotes and commit the change to `main`. This one file controls the title, flower shop and fireworks greeting. Reload the game when GitHub Pages finishes publishing.

### Replace media

| Folder | What goes there | Where to change the order |
| --- | --- | --- |
| [pic](pic/) | Museum photos and [name.js](pic/name.js) | `photos` in [config.js](config.js) |
| [song](song/) | Five music players | `songs` in [config.js](config.js) |
| [dj](dj/) | Fixed set of seven stage tracks | [stage.js](stage.js) |

Keep the same paths and capitalization when replacing files. If a filename changes, update its path in the matching list. The stage plays the audio stream of each MP4 and cycles independently of the five library songs. Changing the music in Studio keeps the DJ playlist.

Frame 1 starts with a sample painting. The file received as `image (1).jpg` contained a redirect, so its contents are preserved as plain text in `pic/image-01-link.txt`. To use your photo, upload a valid image as `pic/01.jpg` and set the first entry of `photos` to `"pic/01.jpg"`. You can also choose **Photo 1** in Studio and download your own ZIP.

For Google Drive, paste one shared file link in the matching slot. Some links require sign-in or block playback. Upload a local copy for reliable playback. The site and repository are public. Use only pictures and music you can share publicly.

## Run locally

Open a terminal in the game folder and run `python3 -m http.server 8000 --bind 127.0.0.1` or use `py` on Windows. Open [the game on your computer](http://127.0.0.1:8000/). The site also runs directly on GitHub Pages from the root of `main`.
