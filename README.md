# Victoria Ko’re — artist portfolio

A lightweight, responsive portfolio built with plain HTML, CSS, and JavaScript. No build step or package install is required: open `index.html` in a browser, or serve this folder with any static web server. The Syne font and illustrative photos/video are included locally in `assets/`.

The site has dedicated pages for the bio, music, watch, gallery, events, and contact sections. They share the navigation, footer, and stylesheet.

## Updating the site

- Update the artist biography in `bio.html`, music titles and links in `music.html`, and event details and map location in `events.html` as they are confirmed.
- Replace any placeholder social profile links with Victoria Ko’re’s official profiles.
- Replace the illustrative images in `assets/images/` with official press and performance photos, keeping the filenames or updating their paths in the HTML pages and `styles.css`.
- YouTube video previews load on hover or keyboard focus. To change the videos, update each `.video-card` `data-video-id`, thumbnail, title, and `Watch video` URL in `index.html` and `watch.html`.
- Spotify and Apple Music buttons currently open search results for Victoria Ko're; replace them with direct artist or release URLs when available.
- The contact form collects name, email, phone, and message, then opens the visitor's email app. Update the contact email link in `index.html` and `contact.html` when the booking inbox changes; there is no server-side submission.
- Replace `assets/videos/live-show-background.mp4` with your own video if desired. The section includes a static poster image for browsers that cannot autoplay video.
- The events page map is a general Lagos preview, not a confirmed venue. Replace it with the event location once dates and venues are available.

The artist biography is based on the details supplied for Victoria Ko’re. Some bundled photos and video are illustrative placeholders.
