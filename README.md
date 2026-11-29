# Context

A small web app for your iPhone home screen that logs your own daily numbers, using questions and units you define in a file.
Data stays on your phone; you back it up by exporting a CSV to any cloud storage that appears in the iPhone Files app (iCloud Drive, Google Drive, Dropbox, OneDrive, and so on).

## Use the hosted version

You don't need your own repo or a GitHub account. Open this link in **Safari on your iPhone** and tap **Share → Add to Home Screen**:

**https://YOUR-USERNAME.github.io/YOUR-REPO/**

Then go straight to [section 2](#2-set-up-quantities-of-measure). Everything you enter, import, and export stays on your own phone and in your own cloud storage. Nobody else, including the person hosting this page, can see it.

Things to know before relying on the hosted version:

- The host can update the app for everyone at once, and can rename, move, or take down the page at any time. If that happens, an installed copy keeps working offline for a while and may stop loading after that.
- If you want stable behavior or control over updates, host your own copy (section 1). You can also fork this repository and turn on Pages for your fork.
- Export a CSV regularly. That file is your backup.

## What's in this folder

| File | Purpose |
|---|---|
| `index.html`, `manifest.json`, `sw.js`, `icon-180.png`, `icon-512.png` | The app. These are the only files you host. |
| `LICENSE` | The MIT License. |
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

**Updating the app.** Edit or replace the file in GitHub, then change the `CACHE` name in `sw.js` (for example `tracker-v10` to `tracker-v11`) so phones pick up the change. Close and reopen the app once or twice. Your imports and entries are not affected.

## 2. Set up quantities of measure

A **quantity of measure** is one thing you track each day. They are defined in a JSON file that you import once (and again whenever you edit it).

### Format

```json
{
  "quantities_of_measure": [
    { "id": "screen_time", "label": "Screen time", "type": "accumulate", "unit": "min",
      "input": [ { "name": "h", "factor": 60 }, { "name": "min", "factor": 1 } ] }
  ],
  "start_new_csv": "v2",
  "timezone": "America/New_York",
  "day_starts_at": "00:00"
}
```

Only `quantities_of_measure` is required. A plain list of quantities is also accepted.

### File-level settings

| Setting | Meaning |
|---|---|
| `start_new_csv` | A label such as `"v2"`. See "What the app protects" below. |
| `timezone` | The time zone that decides when a new day starts, such as `America/New_York` (Eastern time, which is EST in winter and EDT in summer). Use `Etc/GMT+5` for a fixed EST all year, or `local` for the phone's own time zone. Default: the phone's time zone. |
| `day_starts_at` | The 24-hour time a new day begins, `00:00` (midnight) by default. Use `12:00` if your day should roll over at noon. |

Each entry remembers the day it was saved under, so changing these settings later does not move old entries.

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

Every quantity has its own action and its own confirmation message. There is no global Save button, and each quantity shows its current value before you change it.

| Type | What you see | What you do |
|---|---|---|
| `accumulate` | **Total today**, for example `45 min` | Enter an amount and tap **Add**. A message confirms it, such as "Added 30 min. Total today: 75 min." **Undo** reverses the last add. **Set total instead** replaces the total, and **Clear** returns it to the default. |
| `reading` | **Current**, for example `7.5 hrs` | One value per day. Enter it and tap **Save** (or **Update** to change it). **Clear** removes it. |
| `scale` | **Current**, with that button highlighted | Tap a button to set it. Tapping another changes it. **Clear** removes it. |
| `choice` | **Current**, with that option highlighted | Same as a scale. |
| `text` | **Current**, for example `09:30` | Type and tap **Save** or **Update**, or press Enter. **Clear** removes it. |

A quantity nothing has been saved for shows its default, `N/A` unless you set `default`.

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

A metrics file is a small JavaScript file that reads your saved entries and returns results to display under **Metrics**. Each result can be a number, a bar chart, or a pie chart.

### Choosing the dates

The button above the metrics (it starts as **All time**) opens a calendar:

- **Presets:** All time, Last 7 days, Last 30 days, This month.
- **One day:** tap a day, then tap the same day again.
- **A range:** tap the first day, then the last day. You can go back through earlier months with the arrows.
- Small dots mark days that have an entry. Future days can't be picked.

Metrics are recalculated for the chosen dates, and the number of entries in range is shown next to the button. The choice resets to All time when you reopen the app.

### Contract

Define one function:

```js
function compute(entries, quantities, view) {
  return [ { label: 'Days logged', value: entries.length, note: view.label } ];
}
```

- `entries`: only the days inside the chosen range, oldest first, each with `date` (`2026-11-28`), `ts`, and one key per quantity that was logged, for example `{ date: '2026-11-28', mood: 4, sleep: 7.5, screen_time: 135 }`. Quantities not logged that day are **missing**, so check `typeof value === 'number'` before averaging. (The CSV shows these as `N/A`.)
- `quantities`: your definitions (`id`, `type`, `unit`, `label`), if you want to format values.
- `view`: information about the chosen range.

| `view` field | Meaning |
|---|---|
| `label` | The range as text, such as `All time` or `Nov 20 – Nov 28, 2026`. |
| `mode` | `all`, `range`, or `day`. |
| `from`, `to` | First and last date of the range (`YYYY-MM-DD`). For All time, `from` is your first entry and `to` is today. |
| `days` | Every date in the range, including days with no entry. Handy for charts with gaps. |
| `today` | Today's date. |
| `all` | Your full history, in case you want to compare the range with other periods. |

If your metrics need "the last 7 days", count back from `view.to` rather than from today's date, so they still make sense when you look at an earlier period.

### Display types

Return a list. Each item is one of the following, and `note` is always optional.

| Display | Item | Notes |
|---|---|---|
| number (default) | `{ label, value, note }` | `value` can be a number or text. Numbers are rounded to 2 decimals. |
| bar chart | `{ label, display: 'bar', data, note }` | One bar per item in `data`. A `value` of `null` leaves a gap. Negative values are supported. Labels are thinned out automatically when there are many bars. |
| pie chart | `{ label, display: 'pie', data, note }` | One slice per item with a positive value. A legend shows each value and its percentage. |

`data` is either a list such as `[{ label: 'Mon', value: 3 }, { label: 'Tue', value: 5 }]` or an object such as `{ Light: 3, Hard: 2 }`. If a chart item is malformed, the app shows a short message for that item and still displays the rest.

### Importing

1. Save the file in your cloud storage.
2. Tap **Import metrics file** and choose it. The app test-runs it first and keeps it only if it works.
3. Metrics refresh each time you save, delete an entry, change the date range, or open the app. **Remove** clears the file.

The code runs in a background worker with a 5-second limit, so a bad loop can't freeze the app. Only import metrics files you wrote or fully trust. After renaming a quantity, update its id in your metrics file; errors show in the Metrics section.

### Examples

`examples/metric_compute_basic.js` (works with `quantities_basic.json`): three numbers and a bar chart of mood by day.

```js
function compute(entries, quantities, view) {
  const nums = (key) => entries.map(e => e[key]).filter(v => typeof v === 'number');
  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

  return [
    { label: 'Days logged', value: entries.length, note: view.label },
    { label: 'Average sleep', value: avg(nums('sleep')), note: 'hours' },
    { label: 'Average mood', value: avg(nums('mood')), note: 'out of 5' },
    {
      label: 'Mood by day',
      display: 'bar',
      data: entries.slice(-14).map(e => ({ label: e.date.slice(8), value: typeof e.mood === 'number' ? e.mood : null })),
      note: 'last 14 logged days in the range',
    },
  ];
}
```

`examples/metric_compute_full.js` (works with `quantities_full.json`): days logged out of the days in range, average screen time as hours and minutes, average sleep, a bar chart of screen time per day, a pie chart of exercise levels, and a comparison of average mood on 7+ hours of sleep against less.

## 4. Daily use and backups

- The app keeps **one row per day**. Every Add, Save, tap, or Clear writes to today's row straight away, so nothing waits for a Save button.
- **A new day** starts at the time set by `timezone` and `day_starts_at`. Everything then shows its default (`N/A`), and the previous day's row stays as it was.
- **Unsaved typing is saved automatically at the new day.** Anything you typed but did not Add or Save is kept as a draft, and when the day changes it is saved to the day it was typed on (added for accumulate quantities, set for the rest). A message tells you when this happens.
- The rollover happens while the app is open. If the app is closed at that moment, it happens the next time you open it. iOS does not let a home-screen app run at midnight, but nothing is lost, because drafts are stored on the phone as you type.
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
| A new day didn't start | It starts while the app is open or the next time you open it. Check the line under the date, which shows the time zone and start time in use. |
| Changes to the app don't show | Bump `CACHE` in `sw.js`, then close and reopen the app a couple of times. |
| Import says "Item 3 ..." | The message names the quantity and the rule it broke. Fix that item and import again. |
| Metrics show an error | The message comes from your file. Check ids and that every `entries` value is checked with `typeof`. |
| Import warning about a changed unit | Expected. Confirm to archive old entries, or cancel and keep the old unit. |

## Disclaimer

This is a personal project shared in plain-language terms. It is not legal advice, and you may want a lawyer's help if you need formal terms.

- **No warranty.** The app, the examples, and this documentation are provided "as is", without warranty of any kind, express or implied. You use them at your own risk, and the author is not liable for any loss or damage that results.
- **Not professional advice.** Metrics are simple calculations on what you type in. They can contain mistakes and are not medical, health, financial, or other professional advice. Don't use them to make important decisions without checking them yourself.
- **Your data can be lost.** Entries live in your browser's storage on your phone. Deleting the home-screen icon, clearing website data, iOS storage cleanup, a bug, or an update can erase them. Export a CSV regularly and keep your own backups. The undo feature is a convenience, not a guarantee.
- **Privacy.** The app does not send your entries, quantities, or metrics anywhere, and has no accounts or analytics. The page itself is served by GitHub Pages, and GitHub (and your network) may record ordinary web-request information, such as your IP address, when the page loads. Files you save to cloud storage are governed by that provider's terms and privacy policy.
- **Hosted version.** If you use a version hosted by someone else, you are trusting that person not to publish harmful code, because the app's code runs on your phone. It may change or disappear without notice.
- **Metrics files run code.** A metrics file is JavaScript that runs inside the app. Only import files you wrote or fully trust. You are responsible for what you import.
- **No affiliation.** This project is independent. It is not affiliated with, endorsed by, or sponsored by Apple, GitHub, Microsoft, Google, Dropbox, or any other company mentioned. All trademarks belong to their owners.
- **Reuse.** The code is released under the MIT License (see the `LICENSE` file), which lets others copy, modify, and share it as long as the copyright notice is kept.
