# Bonbila Auto – redesign prototype

Clickable HTML prototype for the redesign of **redesign.bonbila.ro** (WordPress + Elementor + WooCommerce).
It keeps Bonbila's logo, layout and backend components. Only the design of those elements changes, plus some proposed improvements.

**Round 2 (day & night):** light "day" sections for shopping, alternating with "night" sections in Bonbila navy: header, the lighting section, parts on request, footer and the order summary. Small details carry the brand: the yellow dot from the logo marks the current or selected item, wiper lengths are drawn as dimension lines, bulbs show their socket and light colour (Kelvin), and the add button is a small yellow disc with "+".

**Homepage hero:** back to the light round 1 layout (Paul preferred it): eyebrow, headline with the yellow marker, the white vehicle finder on the left, and the night headlight photo as a rounded card on the right with two badges and three stats. On phones the photo card is hidden so the finder stays at the top.

**Floating menu:** the header is a dark capsule that floats above the page and stays on top while scrolling. On desktop, "Becuri auto" and "Ștergătoare" open floating menu panels (by socket, technology, brand, maker, and the saved car), and search opens as a floating panel with frequent searches. On phones, the menu opens as a floating night card with the two categories, the saved car, sockets and links, and the bottom bars (Filters/Sort, Add to cart, Checkout) float as capsules too. In Elementor this maps to a sticky header with a Mega Menu widget; the panels use the same night colours as the header.

**Version 2, "LED night" (second design option):** the same pages, data, finder, filters, cart and checkout, in a dark look modelled on the two fintech dashboards Paul sent (FluX and Nexora on Behance): near-black pages lit like a pair of headlights: cool LED blue on one side and warm Bonbila yellow on the other (instead of the references' violet), so the brand colour stays in charge. The two lights meet in the hero glow, the dashboard edge, the light-simulator window, the parts-on-request banner and the "Bonbila" wordmark; bulb cards and step numbers are yellow, wiper and maker cards blue. Glass panels with a thin light edge, pill buttons and big quiet headlines. Yellow is also the colour of the logo, the main buttons and the dot in the headline; green marks "fits" and "in stock". One typeface, Archivo, at normal width (headlines at weight 500), plus JetBrains Mono only for codes people copy (SKU, VIN). Both fonts are self-hosted under the SIL Open Font License. The homepage reads like a product dashboard:
- **Hero (round 4):** a night band holding the headline ("Piesa potrivită. Din prima."), a one-line lead, a technical drawing of the wipers and the white wiper finder card. The drawing (`wiperDrawing()`) shows a windshield in front view with both blades parked, the wiped area, the two dimensions the shop filters by (Lungime 1, Lungime 2) and "Detaliu A", the U-hook mount. It draws in once on load and the blades wipe once; with reduced motion it shows still. Headline, drawing and the whole finder fit in a 1280 × 800 screen; on phones the drawing sits between the lead and the finder. The WhatsApp label stays folded while the hero is on screen, so it never covers the finder button.
- **Sunshade banner ("Soarele rămâne afară."), right under the hero:** a container-width yellow banner for Bonbila's own windshield sunshade, their invention, drawn after their product photos and sketches. When the drawing scrolls into view it plays the fitting (cover unrolls, straps go into the doors, wipers come down); three clickable steps follow along and a round button plays it again. With reduced motion the finished state shows. The button target is still to confirm with Bonbila.
- **Parts on request:** its own section right after the sunshade banner, before the categories, with the 3-step strip and the VIN form.
- **Categories:** a three-tile bento (wipers tall, LED, halogen) on white; the wiper tile has no length chips and the blades sit above the button.
- **Popular products:** "Produse populare" (four products and "Vezi toate produsele", as on the WP home). The OSRAM / PHILIPS / BOSCH / HELLA strip was removed (round 4).
- **Light simulator** on a black band: Halogen / Xenon / LED presets and a 2700–6700 K slider that changes the headlight beam and links to the matching bulbs.
- **How it works** (three steps, no photo), the car-brand wall, guides and a large "Bonbila" wordmark above the footer. The ticker and the night-photo card were removed (client feedback, round 3).

Earlier v2 rounds ("Bold", then a calmer pass) are in git history (commits c8b7fbb and 0c6ed11) if Bonbila wants to compare. The v2 home before the 2026-11-16 client round (saved-car card, maker names, "most searched" table, mega menus) is commit d515d25.

**Round 4 (2026-12-01, same day): light home, dark subpages.** Only the v2 home is light (with its night hero and light-simulator band); every other v2 page (shop, categories, product, cart, checkout, cars, contact, account) is back on the "LED night" dark look. The "Alege mașina" car button is gone from the header and the car box from the phone menu (the finder on the home, the bar on category pages and the fit check on product pages stay). The WhatsApp label folds into the round button after 7 seconds and comes back on hover.

**Round 5 (2026-12-01, same day): room switch and mount pictures.** On the light home, night and day sections no longer meet on an edge: like the GRIFFNER Concepts pages, the whole screen takes the colour of the section under its middle and flips between night and day as a boundary crosses it; the colour eases over 0.8 s, so the switch is smooth at any scroll speed. Headings of the other colour fade out until their section arrives. Technically: `data-room="night|day"` on the home sections and the footer, `bindRooms()` in `app.js` sets the colour on `html` (12 px hysteresis per boundary), sets `data-room-now`, and adds `data-rooms`, which takes away the sections' own backgrounds (the footer keeps its own). On a screen too tall for the footer to reach the middle, the last switch point moves down so the page still ends in night. The subpages stay night; going from the light home to a subpage and back cross-fades over 0.7 s (cross-document view transition; an inline script from `build.mjs` skips it when both pages are night).

**Cars: Marcă → Mașina → Produse.** A brand click (home brand wall, Ștergătoare menu, "Toate cele 108 mărci") opens `masini.html?vehicle_make=…`: every car of that brand on one page (each generation, plus models that have no generation data yet), oldest first by the year it came out, with photo, years and the number of fitting products (client's request, 2 Dec 2026: no model step; one car per row on phones). The search field takes a model name or a year ("2015" shows the cars built that year). A card opens the matching products. Models without years in the demo data sit at the end; models without generation photos show the brand logo until the client's photos are in. `masini.html` without a brand lists all 108 brands; brand + model (from the search) still shows that model's generations. The wiper mount types now use the client's pictures from redesign.bonbila.ro (see Ștergătoare below); the product page shows the same picture next to "Tip prindere", with the same hover card.

**Round 3 (2026-12-01): all pages.** The sun/moon switch and `?tema=` are gone (old `?tema=zi` links still open the same page). Night pieces on the light home: the hero and top bar, the light-simulator band, the header capsule, the menu drawer, the phone action bars and the footer. The menu shows plain links on every v2 page (Becuri auto, Ștergătoare, Piese la cerere, Ghiduri, Contact) and a WhatsApp button sits bottom right on every page (raised above the phone action bars). Page structure follows redesign.bonbila.ro (the new WordPress site; bonbila.ro is the old one):
- **Magazin** (`magazin.html`, WP `/magazin/`): all products, "Afișez 1–16 din N rezultate", default sort, 16 per page with pages 1, 2, 3. Search results use the same page (`magazin.html?q=`, WP `?s=`): "Rezultatele căutării: „…”", sort by relevance. The header search goes there.
- **Ștergătoare** (`categorie.html?vehicle_type=wipers`, WP `/categorie-produs/stergatoare/`): "Alege tipul de prindere" with the client's own 16 mount pictures (`bbw_prindere`, in their order, files in `assets/img/prinderi/`) as small tiles, 16 in a row on desktop, 8 on tablets, 4 on phones; hovering or focusing a tile grows the picture into a card with its name and product count. Then Producător, Lungime 1 and Lungime 2 filters. Bulbs keep socket/technology/price filters.
- **Product:** brand and "Cod produs", stock, price, three ticks, fit check, buy row, free-shipping note, three badges, then tabs Descriere / Specificații tehnice / Livrare și retur.
- **Cart** with an empty state ("Coșul tău este gol acum!", back to the shop). **Checkout** in WooCommerce order: billing details (name, country, street, apartment, city, county, postcode, phone, email, optional company with CUI and Reg. Com.), "Livrezi la o altă adresă?", order notes, delivery, payment (cash on delivery, card, bank transfer for companies), "Comanda ta" summary.
- **Contact** (`contact.html`): form, quick contact with WhatsApp, opening hours, address with map link, three FAQ links and a parts-on-request call to action.
- **Contul meu** (`cont.html?panel=`): dashboard, orders, view order (`&id=`), my cars, favourites, addresses (`edit-address`, `&addr=facturare|livrare`), returns, requests, account details, log out (shows the login and register forms). Demo data only: placeholder customer "Andrei Popescu" and orders built from the catalogue; nothing from real customers.
- **Cars:** on phones the generation list shows one car per row.

The footer used to have a "Varianta de design: Clasic | Modern" switch (DE: "Klassisch | Modern"); it is hidden since the client picked v2 (`SHOW_VERSIONS = false` in `app.js`), and v1 stays reachable by its URL. Technically, `build.mjs` writes the v2 pages to `/v2/` and `/v2/de/` (`<html data-v="2">`), and generates `assets/css/v2.css` from `style.css` (dark token mapping) plus `assets/css/v2-bold.css`. So edit those two files, not `v2.css`. In `app.js`, only the homepage branches (`pageHomeV2()` with `sunScene()`, `bindBeam()`, `bindSun()` and `finderHome({ big: true })`); every other page is shared. New in round 3: `pageContact()`, `pageAccount()` with the `ACP` panel renderers, `mountGrid()`, `addrFields()` and a generic `validate(form)`; `FREE_SHIP = 500` and `SHIP_COST = 15`. Light mode lives in the `[data-theme=light]` block of `v2-bold.css`; `build.mjs` writes `data-theme="light"` on the v2 home only. The hero drawing is `wiperDrawing()` + `bindHeroDraw()` in `app.js` and the `.wd` rules in `v2-bold.css`.

**Live:** https://paulborlovan-bb.github.io/bonbila-redesign/ · German: https://paulborlovan-bb.github.io/bonbila-redesign/de/
**Live, version 2 (the one the client picked: light home, dark subpages):** https://paulborlovan-bb.github.io/bonbila-redesign/v2/ · German: https://paulborlovan-bb.github.io/bonbila-redesign/v2/de/ · English: https://paulborlovan-bb.github.io/bonbila-redesign/v2/en/

| Page | Romanian | German | Matches on the WP site |
|---|---|---|---|
| Home + vehicle finder | `index.html` | `de/index.html` | home (Elementor) |
| Shop / search | `magazin.html` | `de/magazin.html` | `/magazin/`, `?s=` |
| Category | `categorie.html` | `de/categorie.html` | `/categorie-produs/stergatoare/`, `/becuri-auto/` |
| Cars: brand, model, generation | `masini.html` (`?vehicle_make=` models, `+ vehicle_model` generations) | `de/masini.html` | `/masini/?vehicle_make=&vehicle_model=&vehicle_type=` |
| Product | `produs.html?id=2172` | `de/produs.html?id=2172` | single product (`.bb-product`) |
| Cart | `cos.html` | `de/cos.html` | cart (`.bb-cart-*`) |
| Checkout | `checkout.html` | `de/checkout.html` | checkout |
| Contact | `contact.html` | `de/contact.html` | `/contact/` |
| My account | `cont.html?panel=…` | `de/cont.html?panel=…` | `/contul-meu/` and its endpoints |

Demo cars with generation photos: Ford Kuga, Dacia Logan / Duster / Sandero, VW Golf / Passat, Skoda Octavia, BMW 3 Series, Renault Clio, Toyota Corolla, Mercedes-Benz C-Class, Audi A4, Opel Astra, Hyundai Tucson.
Every other make or model still works and falls back to "all generations".

## Round 6 (2 Dec 2026): every flow finished, English added

Before sending the prototype to the client every page state was crawled (all links, then every button clicked) and the dead ends were built:

- **English** in `/en/` and `/v2/en/` next to Romanian and German (language switch RO | DE | EN in the top bar, menu and footer). Strings: the `en` block in `i18n.js` (UK English, "basket", prices in € like German at the demo rate, € in front); product names: `en` in `data.js`.
- **Info pages** `info.html?p=about|shipping|payment|returns|privacy|terms|cookies`, one template with the account-style side nav; texts in `assets/js/content.js` (`BB_CONTENT`, ro/de/en). Privacy, terms and cookies carry a "placeholder text" note until Bonbila's lawyer sends the final text. Footer, checkout terms and the register form link here.
- **Guides** `ghiduri.html` (list) and `ghiduri.html?g=g1|g2|g3` (article with a "find the parts for your car" box, recommended products and more guides). Home cards, menu and footer link here.
- **Sunshade page** `parasolar.html`: the home banner (now `sunBanner()`) at the top, then what makes it different, fitting steps, "does it fit my car", a "tell me when it's available" email form and questions. Price, sizes and launch date are still open, so there is no buy button yet.
- **Discount code** in the basket (demo code `BONBILA10` = −10 %, wrong codes get an inline error), carried into checkout and the order.
- **Order confirmation**: order number, "what happens next", the order summary and "view the order in your account"; basket and code are cleared and the order appears first in Contul meu › Comenzi (`bb_orders` in localStorage).
- **Forgotten password**: `cont.html?panel=lost-password` with a sent state.
- **Cookie consent**: small card bottom-left (sheet on phones), "Doar necesare" / "Accept toate", "Setări cookies" in the footer opens it again (`bb_ck`).

## Component map (what we keep → how it looks now)

| Their component (backend stays) | New design |
|---|---|
| Hero tabs `body.home .hero .tabs` (Ștergătoare / Becuri auto) | Segmented tabs in the finder card (ARIA tablist, arrow keys) |
| `select.ymm-select[name=vehicle_make]` | Grid of 8 popular **brand logos** + a searchable brand list with logos. It writes into the same `vehicle_make` field, so the native select can stay in the DOM and stay in sync. |
| `select.ymm-select[name=vehicle_model]` | Same native select, styled, with the brand logo inside |
| `button.ymm-submit-any-selection` "Alege mașina" | Primary yellow button; sends the same `vehicle_make`, `vehicle_model`, `vehicle_type` params to `/masini/` |
| `/masini/` generation cards | Photo cards with years, product count, body-type chips (I / II / III), stepper Marcă → Mașina → Produse; the brand page shows all the brand's cars, oldest first |
| `vehicle_generation` filter on category | **Vehicle bar** with the car's logo and photo, "Schimbă generația" and remove buttons |
| Sidebar filters + `#bbw-wiper-filter-form` | Collapsible groups, chips for lengths, live count. On mobile: sticky "Filtre / Sortează" bar and bottom sheets with "Vezi N produse" |
| `.bbw-attachment-grid .bbw-attachment-card input[name=bbw_prindere]` | Icon cards for each mount type (same radio/checkbox inputs) |
| bonbila-vehicle-confirmation dialog (bbvc): Marca, Modelul, Generația / caroseria, Anul + optional VIN / talon photo | Bottom sheet on mobile, centred dialog on desktop. Pre-filled from the chosen car, mismatch warning, VIN check (17 chars, no I/O/Q), camera upload, success state "Produs adăugat în coș" |
| Cart vehicle data | Car line on every cart item (logo, generation, year, VIN end) with "Modifică mașina" |
| `.bb-product`, `.bb-gallery`, `.bb-specs`, `.bb-buy`, `.bb-related`, `.bb-sale-corner` | Swipe gallery, buy box with **"Se potrivește cu mașina ta"** check, compatible cars as logo chips, sticky mobile buy bar |
| Checkout `.bb-client-type-*`, company fields, `.bb-delivery-option`, `.bb-free-shipping`, `.bb-postcode-assist` | PF/PJ switch, numbered steps, delivery and payment cards, free-shipping bar, collapsible summary on mobile |

## Design tokens → Elementor Site Settings

**Global colours**

| Name | Hex | Use |
|---|---|---|
| Primary (Bonbila yellow) | `#FFC20E` | main buttons, the yellow dot; text on it is always Night |
| Night | `#0E1422` | header, night sections, footer, order summary, hero photo card; also the text colour on day sections |
| Night panel | `#161C2C` | panels on night (vehicle finder) |
| Day | `#EDEFF1` | page background (cool grey) |
| Surface | `#FFFFFF` | tiles, product photo tiles (photos use `mix-blend-mode:multiply`) |
| Text secondary (day) | `#434B5A` / `#5B6372` | body / meta (8.4:1 and 6.0:1 on white) |
| Text secondary (night) | `#BAC1CD` / `#8E97A7` | body / meta on Night (10:1 and 6.1:1) |
| Lines | `#DCE0E5` / `#C3C9D1` on day, white at 12 % / 24 % on night | hairlines |
| Success / Warning / Error | `#137A3A` / `#8F5300` / `#B42323` on day, `#6FD49A` / `#F5B85A` / `#FF8A7E` on night | stock, fit check, errors |

**Global fonts** (all self-hosted woff2 with Romanian and German characters, SIL Open Font License, no Google Fonts request):
- **Outfit** for headings and prices. Its round letters match the logo.
- **Barlow** 400/500/600 for body text. It was drawn after road signs and number plates.
- **Barlow Semi Condensed** 500/600 for codes, specs, sizes and small labels.

**Radii by hierarchy:** 24 big containers, 20 panels, 14 tiles and cards, 10 small tiles, 6 labels, pills for buttons. Shadows only on popovers and dialogs. **Container:** 1320 px.

**Logo on dark:** `assets/img/bonbila-logo-negative.png` is made from their PNG (white letters, black "b" kept inside the yellow disc). Please ask Bonbila for an official negative logo (SVG) before the build.

**One motion moment:** the headlight photo in the hero switches on once when the page loads ("lights on"). It is off when the visitor has reduced motion turned on.

## Mobile and accessibility

- Built mobile first (375 px): finder above the fold, list view by default, sticky filter/sort and buy bars, bottom sheets, 16 px inputs (no iOS zoom), and 44 px or larger tap targets.
- Skip link, landmarks, visible focus ring, ARIA combobox / tablist / dialog with focus trap and Esc, live result count, `prefers-reduced-motion`, and AA contrast.

## Open questions for Bonbila

1. **German prices:** the prototype shows € at a demo rate (1 € = 5,09 lei). Should DE show lei, or real € via WooCommerce multi-currency?
2. **Free shipping threshold** (placeholder 500 lei) and **courier price** (placeholder 15 lei); payment methods (cash on delivery, card, bank transfer for companies) are assumed, because the staging cart was empty.
3. **Delivery options:** courier, easybox/locker and personal pickup in Vladimirescu. Which couriers?
4. Wiper **mount types**: the 16 pictures and their order are the client's (`bbw_prindere`), named "Prindere N" after their value. Which demo product has which mount is illustrative; real values come from `bbw_prindere`.
5. Many product names have no diacritics ("Stergatoare"). We suggest fixing them in WooCommerce.
6. Found on the preview site: `/product-category/stergatoare/` redirects to a single product, and the `/masini/` heading has very low contrast.
7. Still to come: Despre noi, Ghiduri/Blog article, legal pages (not on redesign.bonbila.ro yet). "Piese la cerere" and "Ghiduri" are "#" on staging, so they point to the home sections.
8. Hero drawing: the blade lengths and the mount in the drawing are illustrative (labelled Lungime 1 / Lungime 2 and U-hook, no real car).
9. The WP product ticks are the same on every product ("Lumina clara" on wipers too); the prototype shows bulb or wiper ticks by type.

## Run locally

```bash
node serve.mjs 8782      # http://127.0.0.1:8782/
node build.mjs           # regenerates the 36 HTML shells (9 pages, RO + DE, v1 + v2) and assets/css/v2.css
```

`assets/js/data.js` holds a snapshot of products, prices and vehicles from the preview store (Store API) and the theme's vehicle list. `assets/js/i18n.js` holds all RO and DE texts, and `assets/js/app.js` holds the components.
Car logos come from [car-logos-dataset](https://github.com/filippofilip95/car-logos-dataset). The make/model list comes from [vehicle-makes-models](https://github.com/gor3a/vehicle-makes-models) (ODbL).

## Review page (feedback with pinned notes)

`review/` is the page the client uses to leave feedback: the v2 prototype in a desktop, tablet or phone frame, with notes pinned to elements and saved per page, device and language. It only works with a key in the link (`review/?k=…`); the keys are kept outside this repo. The code comes from `~/Documents/Claude/review-tool` (copy it in with `node tools/install.mjs ../bonbila-redesign/review`), the notes live in a Cloudflare Worker + D1 database.
