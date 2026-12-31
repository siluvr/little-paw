# The Little Paw Grooming Studio

A mobile-first, single-page website for a small, one-to-one dog grooming studio in Manchester.

**Status: placeholder version.** It is not ready for customers yet (see “Before going live”).

## What the site is for

It helps local dog owners find out about the studio, check starting prices and get in touch, so fewer basic questions need answering by Instagram message. There is no online booking.

## What’s on the page

- An introduction to the studio
- A price menu with starting prices
- A photo gallery with category filters and a larger view
- Common questions, opening hours and contact details
- A message builder that opens a ready-written enquiry in WhatsApp

## Preview 

![Home page of The Little Paw Grooming Studio website](screenshots/home.png)
![More About The Little Paw Grooming Studio website](screenshots/more-section.png)
![Contact The Little Paw Grooming Studio website](screenshots/contact-section.png)

## Files

| File | Contents |
| --- | --- |
| `index.html` | Page content and structure |
| `css/styles.css` | Styling |
| `js/head.js` | Marks that JavaScript is on, before the page is drawn |
| `js/script.js` | Menu, gallery, contact links and message builder |
| `download-images.mjs` | Saves the placeholder photos into `images/` |

Open `index.html` in a browser to view the site. To store the photos locally, run `node download-images.mjs` once (Node 18 or newer). Fonts load from Google Fonts.

## Use of AI

This website was built with substantial help from AI tools (Claude, by Anthropic). AI assistance covers the website’s code and design, splitting it into separate files, the image download script and this README. The code should not be read as a sample of unaided work.

## Before going live

- Replace the WhatsApp number and Instagram link at the top of `js/script.js`.
- Replace the address and check the opening hours.
- Check the prices, both in `index.html` and in `STARTING_PRICE` in `js/script.js`.
- Check the FAQ answers and the studio wording, which are sample text.
- Replace the stock photos with the studio’s own, and update their descriptions.

## Photo credits

Placeholder photos from Pexels by Goochie Poochie Grooming, Gustavo Fring, Yaroslav Shuraev, Tima Miroshnichenko and Erwin Bosman.