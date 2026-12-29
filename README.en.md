<p align="center">
  <img src="./docs/cover.webp" width="100%" alt="Between Us · A greeting card studio by Joyce Dong">
</p>

<p align="center">
  <a href="./README.md">简体中文</a> &nbsp; · &nbsp; <b>English</b> &nbsp; · &nbsp; <a href="https://github.com/joyce-3/between-us/archive/refs/heads/main.zip"><b>↓ Download ZIP with interactive demo</b></a>
</p>
<p align="center">
  <a href="#story">Three winter letters</a> &nbsp; / &nbsp;
  <a href="#gallery">Ten treatments</a> &nbsp; / &nbsp;
  <a href="#start">Run locally</a> &nbsp; / &nbsp;
  <a href="#design">How it works</a>
</p>

<p align="center">Unzip the project and open <code>docs/Between-Us.html</code> in a browser to write and download a postcard.</p>

<a id="story"></a>

## Three winter letters

I built **Between Us** because I wanted to take the time to write a Christmas or New Year card for each of my friends.

> Cover the name at the top of the card. **Which line would tell your friend it was written for them?**

<p align="center">
  <img src="./docs/letters.webp" width="100%" alt="Three letters for a friend, a father at the station and a partner counting down to the new year from far away.">
</p>

For Xiaoman, the answer is two words. Every exam season at university, she used to send A-Ning the same invitation. This year, A-Ning gets to ask.

<details>
<summary><b>Open A-Ning’s card to Xiaoman</b></summary>

<p align="center">
  <img src="./docs/letter.webp" width="100%" alt="An illustrated card showing two friends sharing a winter meal at a street stall, beside the handwritten-style note translated below.">
</p>

> Dear Xiaoman,
>
> Of all the messages I miss getting since graduation, my favorite is still “Wontons downstairs?”
>
> You were always the one to ask. My turn this year. When it snows, want to head downstairs for a bowl?
>
> Happy New Year. Next one’s on me.
>
> A-Ning

</details>

<details>
<summary><b>Open the card to Dad</b></summary>

<p align="center">
  <img src="./public/intro/train-front.webp" width="43%" alt="Open the card to Dad">
  &nbsp;
  <img src="./public/intro/train-inside.webp" width="43%" alt="I always tell you that you don’t have to meet my train. You’re still the first person I see when I step off it. I’m skipping that part this year. See you in the usual spot, Dad.">
</p>

> I always tell you that you don’t have to meet my train. You’re still the first person I see when I step off it. I’m skipping that part this year. See you in the usual spot, Dad.

</details>

<details>
<summary><b>Open the card to Xiaozhou</b></summary>

<p align="center">
  <img src="./public/intro/midnight-front.webp" width="43%" alt="Open the card to Xiaozhou">
  &nbsp;
  <img src="./public/intro/midnight-inside.webp" width="43%" alt="We counted down the last ten seconds of the year over the phone. Next time, I want us standing under the same fireworks. Happy New Year!">
</p>

> We counted down the last ten seconds of the year over the phone. Next time, I want us standing under the same fireworks. Happy New Year!

</details>

Between Us is a **Chinese-language greeting card studio**. Start with a memory, a photo, or a letter you’ve already written. Make a cover, edit the note inside, add a sketch, then send an image or print it on paper.

**[Try the postcard desk](#start)** to read all three letters, change the artwork and write a postcard of your own.

The whole process runs in your browser. No account or API key is needed. Editing, previewing, saving and exporting make **zero model calls**.

<a id="gallery"></a>

## One cabin, ten ways to remember it

<p align="center">
  <img src="./docs/styles.webp" width="100%" alt="Five illustrations and five photo-and-art pairs based on the same red cabin at sunset.">
</p>

**Full-page illustrations** use a 5∶7 portrait frame, 1200 × 1680 pixels. Try enamel, a paper miniature, watercolor, geometric abstraction or a midnight wireframe.

**Diptychs** keep the photo above a second interpretation. Choose cut paper, light trails, a vintage picture book, photographic fragments or acrylic. The browser combines two 3∶2 panels into a 1200 × 1600 cover.

The cabin artworks are bundled examples. With your own photo you can adjust the framing, use the original, or try ten local filters. **The filters do not redraw a new photo in the style of the sample illustrations.** For a new painting, open 「转绘提示词与画稿导入」, download a reference image, copy the prompt to a drawing tool of your choice and import the artwork without text. A diptych only needs the lower panel. Lettering and sketches remain editable.

<a id="start"></a>

## Run locally

Use Node.js 22.13 or newer and npm. Cloning requires access to this private repository. If you downloaded the ZIP, extract it, open the project directory and begin with `npm ci`.

```sh
git clone https://github.com/joyce-3/between-us.git
cd between-us
npm ci
npm run dev
```

Open the [full studio](http://localhost:3000/) or start with the [interactive introduction](http://localhost:3000/intro/index.html). Read the three letters, choose artwork, write a short note of up to 72 characters and download an 1800 × 1200 postcard. The trial editor keeps text on the page only. Refreshing clears it.

**Take it offline.** Open `docs/Between-Us.html` from the extracted project. No installation is needed. After changing the [source page](./public/intro/index.html), run `npm run intro` to refresh the self-contained demo at the same path. Some browsers restrict image exports when you open the unbundled source page directly from disk.

### Try it without uploading a photo

1. Choose **用照片做贺卡** (start with a photo), then **用样片试做** (try the sample). Compare **上下双联 → 剪纸** (cut paper diptych) with **单幅插画 → 水彩** (full-page watercolor).
2. Choose **用这张，写祝福** to start your note. Paste your own letter under **我写好了** or pick **试试示例** for a sample story. Confirm the details you want to use with **写进贺卡** and review three local drafts.
3. Pin any line you want to keep. Check names, dates, quotes and the page fit before exporting.

You can also choose **从故事开始** to begin with a story or pick from 16 illustrations. The studio accepts JPG, PNG and WebP files up to 20 MB each and limits the longest edge to 1800 pixels on import. A note can contain up to 700 characters. Font size and line breaks affect how much fits.

### Give someone the card

- **Send an image.** Download a single tall PNG or save the front and inside separately. On supported devices, pick a recipient in the system share menu.
- **Print a copy.** The 3508 × 2480 A4 landscape PNG includes a cutting guide. Trim it into two single-sided pieces.
- **Write to another friend.** Reuse the artwork and layout with a clean slate for the name, cover text, story, letter, signature and drawings.

The app does not send emails, place print orders or handle postage.

<a id="design"></a>

## How it works

### What goes into a note

The studio splits a story into details for review. A background detail can guide your tone without being quoted in the draft or used to select a cover. Only explicitly approved details are eligible. Editing a detail requires a new confirmation. Withdrawing one invalidates drafts that depended on it. Local checks can flag dates, names and quotations for a human to verify.

### Why a new signature costs nothing

Local rules offer three ways to phrase the note. Text, artwork and layout have separate dependencies. The renderer retains the two most recent unlettered photo backgrounds and shares work between preview and print. Changing the signature leaves the illustration intact. Return to a style and the studio can reuse the drawing you imported.

If you choose to use another writing tool, the copyable prompt includes at most three approved details. An image prompt uses only the style and the visual description you supply. You decide whether to share anything with an outside service, whose own charges and data practices apply. The `/api/studio` route reports local mode and rejects generation requests. [Architecture notes in Chinese](./CARD-STUDIO.md) also outline possible future spending controls.

### Where things live

Unsaved edits stay on the current page. Saving a draft stores your inputs, including background notes and selected photos, in this browser’s IndexedDB. A finished card keeps the approved story and the artwork in use. Favorites live in localStorage. Delete cards from **我的贺卡** and export anything you want to keep before clearing site data. There is no cross-device sync.

### Reading the code

- [Editor](./app/page.tsx) connects the writing, design and export steps. [Card model](./app/model.ts) handles drafts and reuse. [Review rules](./app/review.ts) manage consent for individual details and sentence checks.
- [Photo studio](./app/PhotoStudio.tsx) distinguishes examples, filters and imported drawings. [Artwork](./app/artwork.ts) assembles prompts. [Pigments](./app/pigments.ts) applies local pixel treatments.
- [Canvas renderer](./app/render.ts) handles preview and export. [Tests](./tests/cards.test.ts) cover withdrawal, privacy boundaries, style switching and reuse across recipients.

The app uses Next.js App Router, React and TypeScript. Stop the development server before checking and starting a production build.

```sh
npm test
npm run typecheck
npm run build
npm run start
```

---

The [style collection](./app/styles.json) credits 清秋 Ai and 冯小夏 for their original prompts and includes adaptations for greeting cards. Illustrations and the cabin series are project samples. The names and stories in the letters are fictional.

The introduction uses local subsets of [Playfair Display](./public/fonts/playfair.txt) and [Noto Serif and Noto Sans for Simplified Chinese](./public/fonts/noto.txt). The studio also includes [Cormorant Garamond](./public/fonts/display.txt) and [Caveat](./public/fonts/script.txt).

<p align="center"><i>One small memory, for one person.</i></p>
