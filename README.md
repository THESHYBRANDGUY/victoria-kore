# Victoria Ko’re — artist portfolio

A lightweight, responsive portfolio built with plain HTML, CSS, and JavaScript. No build step or package install is required: open `index.html` in a browser, or serve this folder with any static web server. The Syne font and illustrative photos/video are included locally in `assets/`.

The site has dedicated pages for the bio, music, watch, gallery, events, and contact sections. They share the navigation, footer, and stylesheet.

## Updating the site

- Update the artist biography in `bio.html`, music titles and links in `music.html`, and event details and map location in `events.html` as they are confirmed.
- Replace any placeholder social profile links with Victoria Ko’re’s official profiles.
- Replace the illustrative images in `assets/images/` with official press and performance photos, keeping the filenames or updating their paths in the HTML pages and `styles.css`.
- YouTube video previews load on hover or keyboard focus. To change the videos, update each `.video-card` `data-video-id`, thumbnail, title, and `Watch video` URL in `index.html` and `watch.html`.
- Spotify and Apple Music buttons currently open search results for Victoria Ko're; replace them with direct artist or release URLs when available.
- The contact form saves name, email, phone, and message to Supabase after setup; until configured, it opens the visitor's email app. Update the contact email link in `index.html` and `contact.html` when the booking inbox changes.
- Replace `assets/videos/live-show-background.mp4` with your own video if desired. The section includes a static poster image for browsers that cannot autoplay video.
- The events page map is a general Lagos preview, not a confirmed venue. Replace it with the event location once dates and venues are available.

The artist biography is based on the details supplied for Victoria Ko’re. Some bundled photos and video are illustrative placeholders.

## Booking enquiry backend (Supabase)

The booking forms on the home and contact pages can save enquiries to Supabase. The database table keeps the name, email, phone, message, submission time, and a follow-up status. The public website can submit enquiries but cannot read them; review and update them in the Supabase dashboard under **Table Editor → contact_inquiries**. Statuses are `new`, `contacted`, `booked`, and `closed`.

### Set it up

1. Create a Supabase project at [supabase.com](https://supabase.com/) and open its **SQL Editor**.
2. Run the SQL in `supabase/migrations/20261206000000_contact_inquiries.sql`.
3. In **Project Settings → API**, copy the project URL and the public anon/publishable key. Never use a `service_role` or secret key in this website.
4. Put those two public values in `supabase-config.js`, replacing the placeholders.
5. Serve the website over HTTP (for example, with VS Code Live Server) and submit a test booking. Confirm it appears in the Supabase `contact_inquiries` table.

Until Supabase is configured, the forms retain their email-app fallback. With Supabase configured, successful submissions are stored in the dashboard; email notifications are not sent automatically. The rest of the site content is still maintained in its HTML files and is not yet loaded from the database.

The public form can accept anonymous submissions, but this starter does not include rate limiting or CAPTCHA. Add a Supabase Edge Function with spam protection before the site receives significant public traffic.
