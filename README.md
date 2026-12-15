# Victoria Ko’re — artist portfolio

A lightweight, responsive portfolio built with plain HTML, CSS, and JavaScript. No build step or package install is required: open `index.html` in a browser, or serve this folder with any static web server. The Syne font and illustrative photos/video are included locally in `assets/`.

The site has dedicated pages for the bio, music, watch, gallery, events, and contact sections. They share the navigation, footer, and stylesheet.

## Updating the site

- Edit the marked page copy, photos, and artwork in the site editor at `/admin.html`; the HTML files remain the fallback content and define the page layouts.
- Replace any placeholder social profile links with Victoria Ko’re’s official profiles.
- Use the sun/moon control in the navigation to switch between light and dark themes; the selection is saved across pages. Dark theme colors are defined in `styles.css`: `#171a20` main surface, `#1d2128` secondary surface, `#252a32` cards, `#f3efe7` primary text, and `#d9a94f` accent.
- Replace the illustrative images in `assets/images/` with official press and performance photos, keeping the filenames or updating their paths in the HTML pages and `styles.css`.
- YouTube video previews load on hover or keyboard focus. To change the videos, update each `.video-card` `data-video-id`, thumbnail, title, and `Watch video` URL in `index.html` and `watch.html`.
- Spotify and Apple Music buttons currently open search results for Victoria Ko're; replace them with direct artist or release URLs when available.
- The contact form saves name, email, phone, and message to Supabase after setup; until configured, it opens the visitor's email app. Update the contact email link in `index.html` and `contact.html` when the booking inbox changes.
- Replace `assets/videos/live-show-background.mp4` with your own video if desired. The section includes a static poster image for browsers that cannot autoplay video.
- The events page map is a general Lagos preview, not a confirmed venue. Replace it with the event location once dates and venues are available.

The artist biography is based on the details supplied for Victoria Ko’re. Some bundled photos and video are illustrative placeholders.

## Supabase setup

The booking forms save enquiries to Supabase. The public website can submit enquiries but cannot read them; review and update them in **Table Editor → `contact_inquiries`**. Statuses are `new`, `contacted`, `booked`, and `closed`.

The content editor at `/admin.html` lets the site admin update the marked text and image fields across the home, bio, music, watch, gallery, events, and contact pages. Image uploads are stored in the public `site-media` bucket so the public site can display them. Content changes publish immediately; the site layout and any fields not marked for editing remain in the HTML/CSS.

### Configure the project

1. In Supabase, run both SQL files from `supabase/migrations/` in the **SQL Editor** (contact enquiries first, then site CMS).
2. In **Authentication → Users**, create the one admin account you will use for the editor. Disable public sign-ups in the Supabase Auth settings.
3. In the SQL Editor, promote that account by running the commented `update auth.users` statement at the bottom of `20261206004300_site_cms.sql`, replacing `admin@example.com` with the admin account’s email. Then sign in again so the new admin role is included in its session.
4. In **Project Settings → API**, copy the project URL and public anon/publishable key into `supabase-config.js`. Never put a `service_role` or secret key in website files.
5. Deploy the site files together and serve them over HTTP/HTTPS. Sign in at `/admin.html`, select a page, edit fields or upload an image, then save. Test a public page and the contact form.

Until Supabase is configured, the booking forms retain their email-app fallback. Email notifications are not sent automatically. The `site-media` bucket is public because the website needs to display its images; do not upload private files.

The public form can accept anonymous submissions, but this starter does not include rate limiting or CAPTCHA. Add a Supabase Edge Function with spam protection before the site receives significant public traffic.
