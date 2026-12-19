# Mustjab Qasim Kang — Digital Contact Card

Static GitHub Pages site hosting the digital contact card, weekly schedule, and Ask & Answers Q&A portal for Mustjab Qasim Kang (Murabbi Silsila, Vaughan — Ahmadiyya Muslim Jama'at Canada).

## Pages

- **`index.html`** — Interactive 6-page paper cut-out contact card deck (Card, Contact, About & WhatsApp composer, Weekly Schedule, Ask & Answers preview, QR / vCard download).
- **`answers/index.html`** — Anonymous/named Islamic Q&A submission form (backed by Google Forms) and live published answers reader (backed by the public `Published` tab of Google Sheets).
- **`everyone/index.html`** — General-audience contact card designed for neighbours, teachers, and interfaith contacts.
- **`404.html`** — Branded fallback page for mistyped routes.
- **`assets/config.js`** — Shared configuration (`CARD_URL`, `SHEET_ID`, `TIMEZONE`, `WEATHER_URL`) and helper utilities (`fetchWithTimeout`, `parseGvizRows`, `getVaughanToday`, `escHtml`, `slugify`).

## Google Sheet Schema (`Published` tab)

The `Published` sheet columns are read in order (`0`-indexed):

| Col | Field | Notes |
| --- | --- | --- |
| 0 | `Publish` | Must be `Yes` / `Y` (case-insensitive) to display |
| 1 | `Date` | Formatted date string (`cell.f` preferred over raw `cell.v`) |
| 2 | `Category` | Topic label |
| 3 | `Title` | Article headline (also used to generate URL slug) |
| 4 | `Question` | Anonymous question text |
| 5 | `Standfirst` | Short summary under title |
| 6 | `Synopsis` | Bullet-point "Short Answer" lines |
| 7 | `Answer` | Detailed answer (`## Heading`, `> Quote`, `**bold**`, `*italic*`) |
| 8 | `Further Reading` | One item per line (`Label | https://...`) |

## Privacy & Pre-Publish Checks

Run `python3 scripts/audit.py` before publishing to verify:
1. No image in `assets/` or inline base64 data contains EXIF GPS metadata.
2. No personal `@gmail.com` address is accidentally committed.
3. All local asset references in HTML files resolve cleanly.
