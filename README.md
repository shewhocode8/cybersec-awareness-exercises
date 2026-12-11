# Cybersecurity Workshop Exercises (GitHub Pages + Google Sheets)

This static bundle hosts **Exercises A, B, C, and D** on GitHub Pages, automatically checks every participant/group answer with explanations, and records all checked scores into your Google Sheet.

## 1. Set Up Google Sheets Collector (2 minutes)
1. Create a new Google Sheet (e.g., `Generika Cybersecurity Training Results`).
2. Click **Extensions → Apps Script**.
3. Replace the default code with the contents of `google-apps-script/Code.gs`.
4. Click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize and copy the generated `https://script.google.com/macros/s/.../exec` URL (never use `/dev` or the Sheet URL).

> **Troubleshooting:** If your company Google Workspace account does not offer **Anyone** (only "Anyone within organization") or forces a login prompt, create the Sheet on a personal `@gmail.com` account. After any edit to `Code.gs`, always choose **Deploy → Manage deployments → Edit → New version**.
> Submissions automatically create four tabs: `Exercise_A_Phishing`, `Exercise_B_Allowed`, `Exercise_C_Tabletop`, and `Exercise_D_Assessment`.

## 2. Host on GitHub Pages (2 minutes)
1. Create a new public GitHub repository (e.g., `cybersecurity-exercises`).
2. Upload all files in this folder (`index.html`, `.github/workflows/pages.yml`, `google-apps-script/Code.gs`, `README.md`) to the `main` branch.
3. In your GitHub repo, open **Settings → Pages → Source** and select **GitHub Actions** (or **Deploy from a branch → main / root**).
4. Open your live link: `https://<your-username>.github.io/<repo-name>/`.

> Tip: If you did not bake in your Apps Script URL before downloading, you can also append `?sheet=YOUR_APPS_SCRIPT_URL` to the GitHub Pages link!
