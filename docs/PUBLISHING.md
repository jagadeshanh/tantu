# Publishing guide: maintainer planning notes

> This document describes proposed distribution and signing steps, not confirmed live channels. Homebrew, WinGet and store commands below are examples to be configured and verified before use. Prices, eligibility requirements and signing procedures may have changed. Do not run the repository initialization, commit or push examples in an existing checkout. See [installation](INSTALLATION.md) for currently documented downloads.

# Building & Publishing Tantu v1.0.0

This guide covers building and shipping **Tantu** across:
1. **GitHub Releases** (Direct macOS `.dmg`, Windows `.exe`, Linux `.AppImage`/`.deb`/`.rpm`)
2. **Homebrew Cask** (`brew install --cask tantu` & custom tap)
3. **Mac App Store (MAS)**
4. **Microsoft Store (Windows Store / MSIX)** & **WinGet**

---

## 0. Prerequisites (Local First Build)

Install `electron-builder` (already listed in `package.json` `devDependencies`):

```bash
npm install
```

Test an unpackaged local build first:

```bash
npm run pack
```

This creates an unpacked app under `dist/` (e.g. `dist/mac-arm64/Tantu.app` on Apple Silicon) so you can verify native modules (`better-sqlite3`, `ssh2`, `oracledb`), Monaco Editor, and OS Keychain before signing.

---

## 1. GitHub Releases (Foundation for Open Source + Homebrew + WinGet)

The included `.github/workflows/release.yml` automatically builds macOS (`arm64` + `x64`), Windows (`x64`), and Linux (`AppImage`, `.deb`, `.rpm`) whenever you push a version tag:

```bash
git init
git add .
git commit -m "chore: prepare Tantu v1.0.0"
git remote add origin https://github.com/jagadeshanh/tantu.git
git push -u origin main

# Tag and trigger the cross-platform release workflow
git tag v1.0.0
git push origin v1.0.0
```

> **Tip**: Update `"homepage"` and `"repository"` in `package.json` with your real GitHub org/username before tagging.

---

## 2. Open-Source Distribution: Homebrew (`brew install --cask tantu`)

Desktop GUI apps (`.app` / `.dmg`) use a **Homebrew Cask** (not a Formula).

### Option A — Launch Immediately with Your Own Homebrew Tap (Recommended for v1.0)
You don't have to wait for `homebrew-cask` popularity thresholds (75+ GitHub stars / 30+ forks).

1. Create a public GitHub repo named **`homebrew-tap`** (e.g. `https://github.com/jagadeshanh/homebrew-tap`).
2. Copy `packaging/homebrew/tantu.rb` into `Casks/tantu.rb` in that repo.
3. After your GitHub Release (`v1.0.0`) finishes, compute the SHA-256 checksums of the uploaded DMGs:
   ```bash
   shasum -a 256 Tantu-1.0.0-arm64.dmg Tantu-1.0.0-x64.dmg
   ```
4. Replace `YOUR_ORG` and the two `sha256` values in `Casks/tantu.rb`, then push.
5. Anyone can now install Tantu with:
   ```bash
   brew install --cask jagadeshanh/tap/tantu
   ```

### Option B — Official `homebrew/homebrew-cask` (`brew install --cask tantu`)
Once your GitHub repo meets Homebrew's notability criteria (typically 75+ stars or 30+ forks, signed & notarized `.dmg`), submit a PR adding `Casks/t/tantu.rb` to `Homebrew/homebrew-cask`:
```bash
brew audit --cask --new tantu
```

### macOS Signing & Notarization (Required so Gatekeeper doesn't show "damaged/unidentified developer")
1. Enroll in the **Apple Developer Program** (\$99/year).
2. Create a **Developer ID Application** certificate in Apple Developer Portal and export it as `.p12`.
3. Create an **App-Specific Password** at [appleid.apple.com](https://appleid.apple.com).
4. Add these repository secrets in GitHub Actions (or export locally):
   - `MAC_CSC_LINK` (base64 of `.p12`: `base64 -i cert.p12 | pbcopy`)
   - `MAC_CSC_KEY_PASSWORD`
   - `APPLE_ID`
   - `APPLE_APP_SPECIFIC_PASSWORD`
   - `APPLE_TEAM_ID`
5. Run locally:
   ```bash
   npm run dist:mac
   ```
   `electron-builder` automatically signs with `build/entitlements.mac.plist` and notarizes via Apple's `notarytool`.

---

## 3. Publishing to the Mac App Store (MAS)

Mac App Store apps must be **sandboxed** and signed with **Mac App Distribution** + **Mac Installer Distribution** certificates.

### Setup Steps
1. **Apple Developer Portal**:
   - Register App ID: `app.tantu.desktop`
   - Create an **App Group**: `TEAM_ID.app.tantu.desktop`
   - Create two certificates:
     - **3rd Party Mac Developer Application**
     - **3rd Party Mac Developer Installer**
   - Create a **Mac App Store Provisioning Profile** for `app.tantu.desktop` and save it as `build/Tantu_Mac_App_Store.provisionprofile`.
2. **Update Entitlements & Config**:
   - In `build/entitlements.mas.plist`, replace `TEAM_ID` with your 10-character Apple Team ID.
   - In `electron-builder.yml`, uncomment `provisioningProfile: build/Tantu_Mac_App_Store.provisionprofile` under `mas:`.
3. **App Store Connect**:
   - Create a new macOS app record with Bundle ID `app.tantu.desktop` (Category: Developer Tools).
4. **Build the `.pkg`**:
   ```bash
   npm run dist:mas
   ```
   This outputs `dist/mas/Tantu-1.0.0.pkg` (or `mas-arm64` / `mas-universal`).
5. **Upload to App Store Connect**:
   - Use Apple's **Transporter** app (from the Mac App Store) or CLI:
     ```bash
     xcrun altool --upload-app -f dist/mas/Tantu-1.0.0.pkg -t macos -u "$APPLE_ID" -p "$APPLE_APP_SPECIFIC_PASSWORD"
     ```
6. **Important MAS Sandbox Note for Database Clients**:
   - Because MAS enforces App Sandbox, Tantu can only read local files (SQLite DBs, SSH keys, TLS certs) that the user selects through macOS Open/Save dialogs (already enabled via `com.apple.security.files.user-selected.read-write` in `build/entitlements.mas.plist`). Outbound TCP connections to databases are enabled via `com.apple.security.network.client`.

---

## 4. Publishing to the Microsoft Store (Windows Store) & WinGet

### Option A — Microsoft Store (MSIX / `.appx`)
1. Register a **Microsoft Partner Center** developer account (one-time ~\$19 individual fee).
2. Reserve the app name **Tantu** in Partner Center -> Windows & Xbox -> Apps and games.
3. Copy your **Package Identity Name**, **Publisher ID** (`CN=...`), and **Publisher Display Name** from Partner Center -> *Product Identity*.
4. Update the `appx:` section in `electron-builder.yml` with your exact `identityName`, `publisher`, and `publisherDisplayName`.
5. Build the Store package on Windows:
   ```bash
   npm run dist:appx
   ```
   This produces `dist/Tantu 1.0.0.appx`.
6. Upload the `.appx` in Partner Center -> Submissions -> Packages, complete age ratings & screenshots, and submit for certification. Microsoft signs the Store package automatically for you (no separate paid EV cert required for Store distribution!).

### Option B — Direct Windows Installer (NSIS) + WinGet (`winget install`)
1. Build on Windows (or via `.github/workflows/release.yml`):
   ```bash
   npm run dist:win
   ```
2. Optional code signing (removes SmartScreen "Unknown Publisher" warning): use **Azure Trusted Signing** or an EV code-signing certificate via `WIN_CSC_LINK` + `WIN_CSC_KEY_PASSWORD`.
3. Publish to **WinGet** (`microsoft/winget-pkgs`):
   ```bash
   wingetcreate new https://github.com/jagadeshanh/tantu/releases/download/v1.0.0/Tantu-Setup-1.0.0.exe
   ```
   This auto-generates and opens a PR to `microsoft/winget-pkgs` so Windows users can run:
   ```bash
   winget install Tantu.Tantu
   ```

---

## 5. Quick Distribution Checklist for v1.0.0

- [ ] Replace `YOUR_ORG` in `package.json` and `packaging/homebrew/tantu.rb`
- [ ] Run `npm install` and `npm run pack` locally to smoke-test the packaged app
- [ ] Push to GitHub and tag `v1.0.0` to trigger `.github/workflows/release.yml`
- [ ] Publish `Casks/tantu.rb` to `jagadeshanh/homebrew-tap` with real DMG SHA-256 hashes
- [ ] Submit `.pkg` via Transporter for Mac App Store (after setting Apple Team ID & provisioning profile)
- [ ] Submit `.appx` via Partner Center for Microsoft Store (and optionally `wingetcreate` for WinGet)
