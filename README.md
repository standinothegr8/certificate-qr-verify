# Certificate QR Verify

Issue certificates that anyone can check with a phone. Staff fill in a short form, the certificate is drawn onto your own design with a serial number and a QR code, and every issue is recorded in a Google Sheet you own. Scanning the QR opens a page that says whether the certificate is genuine.

The interface is available in English and Myanmar (Burmese), switchable on every page.

It needs no server and no paid service: a static website (Vercel, Netlify, GitHub Pages or any web host) and one Google Sheet.

## How it works

| Part | What it does | Where it runs |
|---|---|---|
| Staff page (`issue/`) | Form, live preview, PDF download | The browser |
| Register (`backend/Code.gs`) | Checks the staff passcode, assigns the serial number, signs it, records the row | Google Apps Script, inside your Sheet |
| Verifier (`index.html`) | Checks the signature in the QR, then asks the register whether the certificate is revoked | The browser |
| Designer (`designer/`) | Lets you place text and the QR on your own certificate background | The browser |

Each QR code holds the serial number, the certificate date and an ECDSA P-256 signature. A QR cannot be produced without the signing key, which is created inside your Google account and never leaves it. The QR holds no names or other certificate contents.

A scan can show four results:

- **Valid:** the signature is correct and the register lists the certificate.
- **Not valid:** the QR was not made with your key.
- **Revoked:** you marked the certificate as revoked in the Sheet.
- **Not in the register:** the signature is correct but the Sheet has no such certificate.

If the register cannot be reached, the verifier falls back to the signature check alone.

## Setup

The same steps, with more detail on preparing a blank certificate, are in the site's own guide at `guide/`.

### 1. Create the register

1. Create a new Google Sheet and open **Extensions → Apps Script**.
2. Replace the sample code with the whole of `backend/Code.gs` and save.
3. Optional: add `/** @OnlyCurrentDoc */` as the first line so the script can only touch this Sheet.
4. Choose the `setup` function and click **Run**. Google will warn that the app is unverified, because it is your own script; continue and allow access.
5. The Sheet now has three tabs: **Certificates**, **Staff** and **Setup**.
6. In **Staff**, replace the sample row with your staff: a name, a passcode of at least 8 characters, and `yes`.
7. Click **Deploy → New deployment → Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**. Copy the web app URL (it ends in `/exec`).

### 2. Connect the site

Edit `config.js`:

```js
window.CERT_CONFIG = {
  orgName: "Your Organisation",
  backend: "https://script.google.com/macros/s/.../exec",
  publicKey: "the value from the Setup tab"
};
```

### 3. Add your certificate design

1. Export your certificate as a JPEG or PNG **without** the text that changes from one certificate to the next.
2. Open `designer/` in a browser, choose that image, list the fields staff should fill in, and drag each text line and the QR to its place.
3. Download `template.json` and put it in the `template/` folder with your image (and font file, if you chose one), using the file names the designer shows.

The repository ships with a sample template so you can try everything first.

### 4. Publish

Host the folder as a static site. On Vercel: import the repository, choose the framework preset **Other**, leave the build settings empty.

- The site's main address shows the staff sign-in.
- QR codes point to the same address with the certificate code after `#`, which shows the verification screen.

The QR link is built from the address the staff page is opened at. If you serve the site from more than one address, set `siteUrl` in `config.js` to the one that should appear in QR codes. If you later move to a new address, keep the old one working or re-issue the certificates, because the old address is inside their QR codes.

## Everyday use

- **Issue:** sign in, fill in the form, check the preview, click *Issue certificate*, download the PDF.
- **Revoke:** type `REVOKED` in the certificate's *Status* cell in the Sheet.
- **Remove a staff member:** set their *Active* cell to `no`.
- **Serial numbers:** set `SERIAL_FORMAT` near the top of the script to `monthly` (`011226`: number 01 of December 2026), `yearly` (`2026-0001`) or `running` (`000001`).

After any change to the script, publish it with **Deploy → Manage deployments → Edit → Version: New version**. This keeps the same URL.

## Security notes

- The signing key lives in the script's properties. Anyone with edit access to the Sheet can open the script and read it, so share the Sheet with as few people as possible. Staff do not need access to the Sheet, only a passcode.
- Passcodes are stored as plain text in the **Staff** tab. Use long ones and do not reuse them elsewhere.
- The Sheet holds everything staff typed into the form. Think about who may see it before you record personal data.
- The public status check answers only "known / revoked" for a serial number. It never returns certificate contents.
- The blank certificate background is served publicly by the site. The protection against forgery is the QR code, not the secrecy of the design.
- Deleting the key (or the script) makes it impossible to issue more certificates under the same public key. Already issued certificates keep verifying as long as `config.js` holds the public key.

## Limits

- Text is drawn by the browser and embedded in the PDF as a high-resolution image over your background, so it is not selectable text.
- The QR goes on a single-page certificate.
- Google Apps Script quotas apply; they are far above what manual certificate issuing needs.

## Credits and licence

MIT licence, see `LICENSE`. Bundled libraries: [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), [noble-curves and noble-hashes](https://github.com/paulmillr) (MIT). The sample font is Noto Sans (SIL Open Font Licence).
