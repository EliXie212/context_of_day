# Context

A small web app for your iPhone home screen that logs your own daily numbers, using questions and units you define in a file.
Data (both what types of numbers and measurements) stays on your phone; you back it up by exporting a CSV to any cloud storage that appears in the iPhone Files app (iCloud Drive, Google Drive, Dropbox, OneDrive, and so on).

## Use the hosted version

You don't need your own repo or a GitHub account. Open this link in **Safari on your iPhone** and tap **Share → Add to Home Screen**:

**https://elixie212.github.io/context_of_day/**

Then go straight to [section 2](#2-set-up-quantities-of-measure). Everything you enter, import, and export stays on your own phone and in your own cloud storage. Nobody else, including the person hosting this page, can see it.

Things to know before relying on the hosted version:

- The host can update the app for everyone at once, and can rename, move, or take down the page at any time. If that happens, an installed copy keeps working offline for a while and may stop loading after that.
- If you want stable behavior or control over updates, host your own copy (section 1). You can also fork this repository and turn on Pages for your fork.
- Export a CSV regularly. That file is your backup.

## What's in this folder

| File | Purpose |
|---|---|
| `index.html`, `manifest.json`, `sw.js`, `icon-180.png`, `icon-512.png` | The app. These are the only files you host. |
| `examples/` | Four sample files (two for quantities, two for metrics). Copy and edit them; don't rely on them being in the repo. |

Your own quantities file and metrics file are **not** part of the app. Keep them in your cloud storage and import them on the phone, so they never appear in a public repo.

## 1. Host your own copy (optional)

Skip this section if you are using the hosted version above.

1. Create a free GitHub account, then a new **Public** repository with a plain name (for example `notes-app`).
2. In the repo, choose **Add file → Upload files** and drag in the five app files: `index.html`, `manifest.json`, `sw.js`, `icon-180.png`, `icon-512.png`. Drag the files themselves, not a folder. Click **Commit changes**.
3. Go to **Settings → Pages**, set the source to **Deploy from a branch**, pick branch `main` and folder `/ (root)`, and save.
4. After a minute or two the page shows your link, like `https://yourname.github.io/notes-app/`.
5. Open that link in **Safari on your iPhone**, tap **Share → Add to Home Screen**.
6. From now on, use the home-screen icon. It keeps separate storage from Safari, so entries and imports made in Safari won't appear in the icon's app.

**Privacy.** The site is public, but it contains only the app code (and a generic Mood/Notes starter). Your quantities, metrics, and entries stay on your phone and in your own cloud storage. The page includes a `noindex` tag, which asks search engines not to list it. This is a request, not a lock.

**Updating the app.** Edit or replace the file in GitHub, then change the `CACHE` name in `sw.js` (for example `tracker-v8` to `tracker-v9`) so phones pick up the change. Close and reopen the app once or twice. Your imports and entries are not affected.

## 2. Set up quantities of measure

A **quantity of measure** is one thing you track each day. They are defined in a JSON file that you import once (and again whenever you edit it).

### Format

```json
{
  "quantities_of_measure": [
    { "id": "screen_time", "label": "Screen time", "type": "accumulate", "unit": "min",
      "input": [ { "name": "h", "factor": 60 }, { "name": "min", "factor": 1 } ] }
  ],
  "start_new_csv": "v2"
}
```

`start_new_csv` is optional. A plain list of quantities is also accepted.

### Fields

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Permanent name. Letters, numbers, underscores. `ts` and `date` are reserved. |
| `label` | yes | The question shown in the form. Free to change. |
| `type` | yes | See below. |
| `unit` | accumulate, reading | What the number is measured in (`min`, `kg`, `ml`). |
| `input` | no | Entry boxes, such as hours and minutes. Exactly one box has `factor` 1 and is named like the `unit`. |
| `min`, `max` | scale | Whole numbers, at most 20 apart. |
| `options` | choice | List of choices. |
| `step` | no | Step for a single-box reading, such as `0.5`. |
| `default` | no | What the CSV shows when nothing was logged. `N/A` if left out. |
| `showIf` | no | Only ask when another answer matches, for example `{ "id": "mood", "lt": 3 }`. Tests: `lt`, `gt`, `eq`, `neq`. |
| `replaces` | no | Old ids whose saved entries move to this id, for example `["screen"]`. |

### Types

| Type | Behavior |
|---|---|
| `accumulate` | Each save **adds** to today's total (log 30 min, later 45 min, and the day shows 75). **Set total instead** overwrites it. |
| `reading` | One measurement per day, such as weight or hours slept. |
| `scale` | Buttons from `min` to `max`. |
| `choice` | Pick one of `options`. |
| `text` | Free text. |

Accumulate and reading values are stored as a single number in the `unit`. With the example above, 2 h 15 min is stored as `135`.

### Importing

1. Save your file in your cloud storage (any location visible in the Files app).
2. In the app, tap **Import quantities file** and choose it (Browse, then your storage provider).
3. It is validated, and any problem is shown with the item that caused it.

You only need to import again when you change the file.

### What the app protects

The app remembers the **id, type, unit, and scale range** of every quantity it has accepted, including ones you later removed. When you import a file:

- Changing a label, `input`, `showIf`, or options is silent.
- Changing a type, unit, or scale range for a known id shows a **warning** and needs your confirmation. If saved entries use the old meaning, all existing entries are archived into a separate CSV, so old and new units never share a file. Nothing is converted.
- Renaming with `replaces` moves old values to the new id, and applies the same check against the old id.
- A backup is taken before every import. **Undo import** restores it, but entries saved or edited afterward are lost, so export first if unsure.

`start_new_csv` is a label such as `"v2"`. When it differs from the last label imported, entries before today move to an archive and the live CSV starts fresh. Re-importing the same label does nothing. Archives appear under **Archived CSV files**, each with Export and Delete.

### Examples

`examples/quantities_basic.json`

```json
{
  "quantities_of_measure": [
    { "id": "mood", "label": "Mood (1 low, 5 high)", "type": "scale", "min": 1, "max": 5 },
    { "id": "sleep", "label": "Sleep", "type": "reading", "unit": "hours", "step": 0.5 },
    { "id": "notes", "label": "Anything else?", "type": "text" }
  ]
}
```

`examples/quantities_full.json` adds a conditional follow-up (`mood_why`), an accumulating `screen_time` with hour and minute boxes, and a multiple-choice `exercise`.

## 3. Set up metric computation

A metrics file is a small JavaScript file that reads your saved entries and returns numbers to display under **Metrics**.

### Contract

Define one function:

```js
function compute(entries, quantities) {
  return [ { label: 'Days logged', value: entries.length, note: 'optional text' } ];
}
```

- `entries`: one object per day, oldest first, with `date` (`2026-11-28`), `ts`, and one key per quantity that was logged, for example `{ date: '2026-11-28', mood: 4, sleep: 7.5, screen_time: 135 }`. Quantities not logged that day are **missing**, so check `typeof value === 'number'` before averaging. (The CSV shows these as `N/A`.)
- `quantities`: your definitions (`id`, `type`, `unit`, `label`), if you want to format values.
- Return a list of `{ label, value, note }`. `value` can be a number or text; `note` is optional.

### Importing

1. Save the file in your cloud storage.
2. Tap **Import metrics file** and choose it. The app test-runs it first and keeps it only if it works.
3. Metrics refresh each time you save, delete an entry, or open the app. **Remove** clears the file.

The code runs in a background worker with a 5-second limit, so a bad loop can't freeze the app. Only import metrics files you wrote or fully trust. After renaming a quantity, update its id in your metrics file; errors show in the Metrics section.

### Examples

`examples/metric_compute_basic.js`

```js
function compute(entries) {
  const nums = (key) => entries.map(e => e[key]).filter(v => typeof v === 'number');
  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

  return [
    { label: 'Days logged', value: entries.length },
    { label: 'Average sleep', value: avg(nums('sleep')), note: 'hours, all time' },
    { label: 'Average mood', value: avg(nums('mood')), note: 'out of 5, all time' },
  ];
}
```

`examples/metric_compute_full.js` works with `quantities_full.json`. It covers the last 7 days (days logged, average screen time as hours and minutes, average sleep) and compares average mood on 7+ hours of sleep against less.

## 4. Daily use and backups

- The app keeps **one row per day**. Saving again the same day updates that row, and the form is prefilled with what you entered.
- Tap **Export CSV to Files**, choose **Save to Files**, pick a folder in your cloud storage, and **Replace** the existing `tracker.csv` if asked. Each export contains your full history.
- CSV columns are `date`, `ts`, then one column per quantity, with units in the header, such as `screen_time (min)`. Missing values show as `N/A`.
- Entries live in the app's browser storage until you export. Removing the home-screen icon or clearing website data deletes them, so export regularly.
- To find your storage in Files: **Browse → Locations**, then your provider (iCloud Drive, Google Drive, Dropbox, OneDrive, and so on). If it isn't listed, install the provider's app and sign in, then in Files tap the three dots → **Edit** and switch it on. If a file shows a cloud icon, tap it once to download before importing.
- Any provider that shows up in Files works, because the app only uses the standard iOS file picker and share sheet. It never talks to a provider directly or needs an account or key.
- **On My iPhone** also works, but that copy is not backed up off the phone.

## Troubleshooting

| Problem | Try |
|---|---|
| App looks empty | You may be in Safari, not the home-screen icon. They keep separate storage. |
| Changes to the app don't show | Bump `CACHE` in `sw.js`, then close and reopen the app a couple of times. |
| Import says "Item 3 ..." | The message names the quantity and the rule it broke. Fix that item and import again. |
| Metrics show an error | The message comes from your file. Check ids and that every `entries` value is checked with `typeof`. |
| Import warning about a changed unit | Expected. Confirm to archive old entries, or cancel and keep the old unit. |

## Disclaimer
- **No warranty.** The app, the examples, and this documentation are provided "as is", without warranty of any kind, express or implied. You use them at your own risk, and the author is not liable for any loss or damage that results.
- **Not professional advice.** Metrics are simple calculations on what you type in. They can contain mistakes and are not medical, health, financial, or other professional advice. Don't use them to make important decisions without checking them yourself.
- **Your data can be lost.** Entries live in your browser's storage on your phone. Deleting the home-screen icon, clearing website data, iOS storage cleanup, a bug, or an update can erase them. Export a CSV regularly and keep your own backups. The undo feature is a convenience, not a guarantee.
- **Privacy.** The app does not send your entries, quantities, or metrics anywhere, and has no accounts or analytics. The page itself is served by GitHub Pages, and GitHub (and your network) may record ordinary web-request information, such as your IP address, when the page loads. Files you save to cloud storage are governed by that provider's terms and privacy policy.
- **Hosted version.** If you use a version hosted by someone else, you are trusting that person not to publish harmful code, because the app's code runs on your phone. It may change or disappear without notice.
- **Metrics files run code.** A metrics file is JavaScript that runs inside the app. Only import files you wrote or fully trust. You are responsible for what you import.
- **No affiliation.** This project is independent. It is not affiliated with, endorsed by, or sponsored by Apple, GitHub, Microsoft, Google, Dropbox, or any other company mentioned. All trademarks belong to their owners.
- **Reuse.** If you want others to be able to copy or modify this project, add a `LICENSE` file (for example MIT) to the repository. Without one, the default is that all rights are reserved.
