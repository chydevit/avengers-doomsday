# Avengers: Doomsday

Independent fan guide built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Lucide. No backend, environment variables or API keys are required.

## Run locally

Use Node.js 24 LTS with npm. From the project root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production check, run

```sh
npm run build
npm test
npm run preview
```

The test uses Playwright and installed Google Chrome. It starts and closes its own Vite preview server. It checks layouts at 1440, 1024, 820, 390 and 320 pixels, high-resolution hero selection at 3840 pixels, slide navigation, filters, actor reveals, keyboard use, trailer dialogs, gallery navigation, JPG downloads in both orientations, browser installability and an offline reload. Live YouTube streaming and regional availability depend on the viewer’s network. Test playback on your deployed domain. The YouTube fallback links open the original uploads.

## Deploy on Vercel

1. Push the unzipped project to a Git repository. Keep package-lock.json under version control.
2. In Vercel choose Add New Project, import the repository and select the directory containing package.json.
3. Choose the Vite preset, Node 24, install command `npm ci`, build command `npm run build` and output directory `dist`.
4. Deploy and check the preview URL. Keep the browser referrer enabled for YouTube embeds.

## Faces, installation and wallpaper downloads

Hover or focus a character to see the actor. Use **Show actors** to switch the entire grid, including on touchscreens. Each profile links to the source artwork, actor photo and license. Select **Show actor** in a character profile to access the largest included portrait.

For installation, use the production build on HTTPS or the local preview on 127.0.0.1. Select the download icon in the header or **Install app** in the footer. Chromium prompts when eligible. On iPhone, use Safari’s Share menu and select Add to Home Screen. A local preview URL only works on the same computer. Open the deployed HTTPS URL on a phone.

The generated service worker precaches the app, gallery thumbnails and smaller portraits after initial load. Large images and wallpapers are cached on request. Open the site online first and give the worker time to download the app. New downloads, external sources and trailers need a network connection. Vite development mode skips offline registration.

Choose **Gallery → 4K Wallpapers** and select a design and screen orientation. Nine designs include a desktop JPEG (3840 × 2160) and a phone JPEG (2160 × 3840). Set the saved image as your wallpaper using your device settings. These editions are resized from Disney sources up to 1920 × 1080 for the movie stills. Phone versions use portrait crops. Upscaling does not recover native 4K detail. The app serves responsive versions in the hero and smaller images in the grid.

## Photo Frame

Open Photo Frame in the navigation or Gallery, or visit `/#Frame`. Choose an image up to 32 MB in JPG, PNG or WebP format. Choose from 12 thumbnail previews. Ring (the default), Armor, Halo, Laurel, Surge, Clockwork, Crest and Emerald use supplied transparent artwork with embedded titles. Wings and Crystal use AI-generated borders with the film logo added by the editor. Smoke uses the AI-assisted border based on the provided example. Classic keeps the original angular design.

The circular styles support transparent overlays. The square PNG preserves transparent corners except for Smoke and Classic. Phone and desktop exports extend the surrounding background. Changing frames retains zoom and adjusts the crop to fit the new opening. Each style opens with its own palette. Choose Doom, Asgard, Frost or Nova to change it. The PNG files are in public/frames and public, and the per-style crop and badge positions are defined in src/frame.ts. For the ring alone, choose Transparent frame PNG. This exports the 2160 × 2160 overlay without any uploaded picture. Drag the image or use arrow keys on the preview to reposition it. Increase zoom to allow additional movement. A custom name is optional. The PNG export uses 2160 × 2160 pixels for square, 2160 × 3840 for phone and 3840 × 2160 for desktop. Source resolution affects detail.

Rendering happens locally in the browser. Closing the editor clears the current session. Your photo and name are never uploaded. The included branding belongs to its respective owners.

## Content and credits

Edit src/data.ts for the featured roster, source links, videos and gallery. src/main.tsx contains the countdown, which uses midnight US Eastern time on December 18, 2026 and switches to a release date afterward. The Sound button loads [End Credits by Alan Silvestri](https://youtu.be/tTbLAlkcwPI) from MarvelMusicVEVO in a movable YouTube player. It pauses during dialogs, navigation overlays and hidden tabs. Where embedded playback is restricted, use the YouTube link. The test suite simulates the music player to check handoffs. No audio is extracted or rehosted.

- [Disney Movies](https://movies.disney.com/avengers-doomsday) supplies film details, cast and captioned gallery images. Files 3 and 4 are the movie logo and poster. Files 7–10 are poster crops. Files 11–26 are film stills and production artwork. Images are optimized WebP versions. The hero applies a green tint in CSS.
- [Disney D23](https://d23.com/what-to-know-before-avengers-doomsday-premieres/) supplies the higher resolution Doctor Doom still used for the opening slide, as well as the Latveria wallpaper. [Marvel Japan](https://marvel.disney.co.jp/movie/avengers-doomsday) supplies individual character posters. Several character cards use earlier film artwork from Disney Movies. See each profile and src/photos.json for the corresponding page.
- The 20 actor portraits in public/cast are from Wikimedia Commons. Each entry in src/photos.json identifies the photographer, source page, license and available sizes. Individual portrait derivatives are resized and converted to WebP, with crop, saturation and edge effects applied in the browser. Each derivative retains its listed Creative Commons license. Keep the attribution links with the images. The licenses apply to the respective photographs only.
- [Wakanda Forever](https://movies.disney.com/black-panther-wakanda-forever) supplies the Namor portrait in 30.webp.
- [Marvel Entertainment](https://www.youtube.com/@Marvel) hosts the three videos. The JPG thumbnails use their YouTube video IDs. No video files are hosted here.
- Disney+ guide links are provided for readers. Regional restrictions prevented checking their contents. Profiles are selected highlights. Backgrounds, abilities and team categories are fan summaries of character history, not official plot or lineup announcements.

Marvel and Disney retain rights to their respective media. This project is unaffiliated with either company. Check permissions for public use of the artwork before publishing.
