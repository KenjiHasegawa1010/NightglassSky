# Nightglass Sky

[日本語版 README](README.ja.md)

Created by Kenji Hasegawa, 2026

An offline, browser-based planisphere for exploring the sky from an observing site. View the horizon in any direction, inspect the celestial sphere, or switch to an all-sky map.

## Quick start

Open [index.html](index.html) in a modern browser. The page works locally without installation or an internet connection. On GitHub, download the repository ZIP and extract it first, or use GitHub Pages if the repository owner has enabled it.

1. Choose an observing city or enter latitude, longitude and time zone.
2. Set the local date and time, or return to live time.
3. Select Ground, Sky chart or Celestial sphere. Drag the ground view to turn, or use the direction and height controls. Drag the sphere to rotate it.
4. Adjust constellation lines, labels and limiting magnitude in the display settings. Select a star to inspect it.
5. Use the language menu to switch among 15 languages. English is the default and Japanese appears last in the menu.

## Views and data

| View | Purpose |
| --- | --- |
| Ground | Perspective view from the observer’s horizon with a 360° heading control |
| Sky chart | Zenith-centred chart of the visible hemisphere |
| Celestial sphere | Rotatable sphere with equatorial, ecliptic and horizon guides |

The default limit is magnitude 6.0. Ground view offers limits up to magnitude 10.0, while the sky chart and celestial sphere offer up to 6.5. Ground view settings are saved separately. Around 6.5 is a typical naked-eye limit under dark skies. Fainter settings are useful for optical observation planning. The HYG catalog is not complete to magnitude 10.

The chart uses Western constellation patterns and covers all 88 IAU constellations. The app is intended for visual exploration. It uses approximate precession and sidereal time, a geometric horizon and no atmospheric refraction or proper motion. It does not plot the Sun, Moon or planets. The sky remains visible in daylight for planning.

## Build and test

Node.js 20 or later is required for development. There are no package dependencies or network requests in the build.

```sh
npm run build
npm test
npm run check:names
```

The build writes the self-contained `index.html` from `src/` and `data/atlas.json`. Commit the generated file alongside source changes. CI builds it again, runs the smoke tests and checks for uncommitted build differences.

| Path | Contents |
| --- | --- |
| `src/` | HTML template, translations and interactive views |
| `data/atlas.json` | Filtered stellar catalog and constellation geometry and names |
| `data/translations/` | Relevant Stellarium translation excerpts, with original headers |
| `scripts/` | Build, translation checks and local HYG import |
| `tests/` | Headless smoke tests with a simulated browser environment |
| `LICENSES/` | Third-party license texts |

To regenerate the star entries from a locally obtained HYG v4.1 CSV, run `node scripts/import-hyg.cjs path/to/hygdata_v41.csv --write`, then rebuild and test. The import retains stars through magnitude 10 and any additional constellation-line stars.

## Publish on GitHub Pages

1. Create a repository and upload the contents of this folder, including the hidden `.github` folder.
2. Run the build and tests before committing changes.
3. In the repository settings, open **Pages**, select **Deploy from a branch**, and choose the branch and `/ (root)` folder.
4. Open the Pages URL shown by GitHub after deployment.

The included CI workflow tests changes. Pages deployment is enabled by the repository owner.

## Contributing and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Original project code and documentation are offered under the [MIT License](LICENSE). Catalog data and upstream translations have separate terms described in the notices.
