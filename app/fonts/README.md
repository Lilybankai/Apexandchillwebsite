# Site fonts, self-hosted

Oswald (display), Barlow (body) and JetBrains Mono (timing data), loaded by
`next/font/local` in `app/layout.tsx`.

They used to come from `next/font/google`, which downloads them from Google
Fonts during every build. On 26 Dec 2026 a production build failed because
Google answered with a font URL that Next 15.5 couldn't parse
(`TypeError: Cannot read properties of null (reading '1')` in next/font's
Google loader). Shipping the files here means a build needs no font
download at all. Visitors see no difference: next/font self-hosted them
before as well.

## How they were made

From the official sources in github.com/google/fonts (`ofl/oswald`,
`ofl/barlow`, `ofl/jetbrainsmono`), with fontTools:

- Oswald and JetBrains Mono are variable fonts, cut to the weights the site
  uses (Oswald 500–700, JetBrains Mono 400–700). Barlow is one static file
  per weight: 400, 600, 700.
- Each is subset to Latin and Latin Extended (driver names from across
  Europe), with punctuation, currency, arrows and geometric shapes:
  `U+0000-024F, U+0259, U+02B0-02FF, U+0300-036F, U+1E00-1EFF, U+2000-206F,
  U+2070-20CF, U+2100-214F, U+2190-21FF, U+2212, U+2215, U+25A0-25FF,
  U+FEFF, U+FFFD`.
- Saved as woff2.

All three are under the SIL Open Font License 1.1; each licence is beside
its files (`*-OFL.txt`).
