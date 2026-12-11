# My Home Call: redesign

A static redesign of myhomecall.com that keeps My Home Call's branding and uses Tritally-style motion: a floating glass nav, drifting gradient blobs, headlines that rise into view, words that fill in as you scroll, staggered card reveals and sticky step sections.

## Pages
| File | Live URL it replaces |
|---|---|
| index.html | / |
| always-a-way-home.html | /always-a-way-home/ |
| schools.html (Parents › Phone Free Schools) | /schools/ |
| primary-schools.html (Parents › Before Their First Phone) | /primary-schools/ |
| phone-free-school-solution.html (Schools) | /phone-free-school-solution/ |
| mobile-phones-primary-schools.html (Schools › Primary Schools) | /mobile-phones-primary-schools/ |
| phone-lockers-for-schools.html | /phone-lockers-for-schools/ |
| student-safety-university.html | /student-safety-university/ |
| travel.html | /travel/ |
| plans-family-packs.html | /plans-family-packs/ |
| business-partnerships.html | /business-partnerships/ |
| about-us.html | /about-us/ |
| how-it-works.html | /how-it-works/ |
| we-support-live-events.html | /we-support-live-events/ |
| contact.html | /contact/ |

The Blog, Ideas & Stories and legal pages link to the live site.

## Editing
- Page content: `src/pages/<page>.html`
- Navigation and footer (shared by every page): `build.mjs`
- Styles: `assets/site.css`. Behaviour and animations: `assets/site.js`

After editing anything in `src/` or `build.mjs`, rebuild the pages:

```
node build.mjs
```

## Before going live
- Images load from myhomecall.com/wp-content. Copy them locally if the site moves.
- The contact form is a front-end demo. Connect it to your form handler or email service.
- Social links in the footer point to the network homepages. Replace them with your profile URLs.
