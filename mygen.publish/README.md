# mygen.publish

Publish your MyGen app and connect `mygen.online`.

## Current DNS Status
Both root and `www` DNS records are already configured for Google Cloud Run:
- `mygen.online` (`A` `@`): `216.239.32.21`, `216.239.34.21`, `216.239.36.21`, `216.239.38.21`
- `www.mygen.online` (`CNAME` `www`): `ghs.googlehosted.com.`

## Final 2 Steps Outside Code (Required for HTTPS & Google Search)
1. **Publish & Map Custom Domain on Cloud Run**
   - Click **Publish** in AI Studio so the production service is live.
   - Open Google Cloud Console → **Cloud Run** → **Domain Mappings** → **Add Mapping**.
   - Select your published service and add **`mygen.online`** and **`www.mygen.online`**.
   - Google automatically issues the free HTTPS SSL certificate (usually 5–30 minutes).
2. **Make it show up in Google Search**
   - Open **Google Search Console** (`https://search.google.com/search-console`).
   - Add domain property **`mygen.online`**.
   - Submit the sitemap URL: **`https://mygen.online/sitemap.xml`**.

## Commands
- Build & display DNS records:
  ```bash
  node mygen.publish/publish.mjs mygen.online
  ```
- Re-check live DNS & HTTPS status:
  ```bash
  node mygen.publish/verify-dns.mjs mygen.online
  ```
