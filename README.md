# Business UI Component Library

465 free website components built with Tailwind CSS 4, HTML5 and vanilla JavaScript. No framework and no jQuery. Use them in personal, client or commercial projects under the MIT licence.

![Component dashboard](docs/preview.png)

There are 155 component types with 3 layouts each: header and navigation, hero banners, about, services and products, why choose us, statistics, clients, portfolio, industries, process, team, testimonials, blog, FAQ, call to action, contact forms, footers and utility components.

## Open it

Click **Code > Download ZIP**, unzip it and double-click `index.html`. Everything is prebuilt, so no install is needed. An internet connection is only used for Google Fonts.

## The dashboard

- Pick a category on the left, or search by name.
- **All styles / A / B / C** shows every layout or just one style.
- Each preview has desktop and mobile sizes, **Copy HTML**, **Copy JS**, **View code**, **Full screen** and **Reset**.
- **View code** shows the HTML, script, Tailwind classes and dependencies. **Copy full page** gives you a whole HTML file.
- Click a component name to get a link to it, such as `component-library.html#header-sticky-01`.

A is the clean corporate layout, B is the richer business layout and C is the more creative one.

## Change the colours

Edit `config/theme.css`. Save and refresh. No rebuild needed.

Text on the orange buttons is navy (`--brand-on-primary`) because white on #FE6B0C does not meet WCAG AA contrast. Set it to `#FFFFFF` if you prefer the white look. When you change brand colours, check both `on-` values.

The logo file in `assets/images/logo.svg` and the placeholder images and video keep their own colours.

## Use a component on another website

1. In the dashboard, click **Copy HTML** and paste it into your page.
2. Copy `assets/css/output.css` and `config/theme.css` to that site and link them in this order:
   ```html
   <link rel="stylesheet" href="css/output.css">
   <link rel="stylesheet" href="css/theme.css">
   ```
3. Add `class="font-body text-body"` to `<body>`.
4. If the dashboard shows **Copy JS**, paste that script before `</body>`, inside `<script>` tags. You can also link the whole `assets/js/components.js` once.
5. Add the fonts (or change the font variables):
   ```html
   <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&display=swap">
   ```
6. Fix image paths, links, phone numbers and company name.

**Existing sites:** `output.css` includes Tailwind's base reset, which can change the look of a site that was not built with Tailwind. Test on a staging copy first. If your site already uses Tailwind, don't add `output.css`. Copy the `@theme` block from `input.css` and the classes from `custom.css` into your own build.

The video heroes and video about sections use `assets/images/placeholder-video.mp4`; copy your own video to the new site. Figures, years, client names and the mission text are samples. Replace them before publishing.

Certificates, specifications and comparison rows are placeholders. So are client logos, projects, case studies, achievements and progress figures. Team names, customer quotes, review ratings and process timings are placeholders too. So are blog articles, news, FAQ answers and contact details. Forms use `action="#"` and send nothing until you point them at your form handler. Replace `assets/brochure-sample.pdf` with your own brochure. Forms validate in the browser only. Set each form's `action` to your form handler.

The filter, photo viewer, before-and-after slider, progress rings and moving logos each need their script (**Copy JS**). The moving logo strips also need the `.ui-marquee` styles, which are already in `output.css`.

Blog pagination and the search boxes also need their script (**Copy JS**).

If you copy two components that have the same ID onto one page, rename the IDs.

## Edit and rebuild

Change files in `components/`. New Tailwind classes need a rebuild (Node 20+):

```bash
npm install
npm run build
```

The build also refreshes the dashboard. The four demo pages are separate files and don't update automatically.

## Forms and maps

- Every form in `components/forms` and `components/footer` has `action="#"`. Put your form handler address there. Until you do, nothing is sent and the visitor sees a "Not sent" message.
- Your handler or service must check the data again on the server and deal with spam. The browser checks are only a first filter.
- Forms from earlier batches (`hero-left-02`, the `cta` quote and newsletter forms, `product-detail-02`) also use `action="#"`, but they do not show the "Not sent" message. Set their action before going live.
- Maps load only after the visitor clicks "Load map". Set the address in `data-map-query`.
- Office names, phone numbers, emails, addresses and social links are placeholders.

## Popups, cookies and floating buttons

- Newsletter and lead popups open on a timer or on scroll, once per browser session. Change `data-popup-delay` or `data-popup-scroll`. Use one popup per page, or visitors will get fed up.
- The exit popup needs a mouse. It does not fire on phones or tablets.
- The cookie banner only records the choice. It does not block scripts by itself. Start analytics or ads code from the `cookie-consent` event, and check the wording against the law that applies to you.
- Replace `910000000000` (WhatsApp) and `+910000000000` (phone) with your numbers. The WhatsApp icon is a plain chat bubble, not the official logo.
- If a page has several floating items, give them different corners.
- Loading animations are shown with `uiLoader.show('id')` and hidden with `uiLoader.hide('id')`.

## Folders

- `components/header`, `navigation`, `hero`, `about`, `services`, `products`, `features`, `statistics`, `clients`, `portfolio`, `industries`, `process`, `team`, `testimonials`, `blog`, `faq`, `cta`, `forms`, `footer`, `utilities`: one standalone HTML file per variation
- `config/theme.css`: colours, fonts, radius, shadow
- `assets/js/components.js`: interactions
- `assets/js/main.js`, `library-data.js`: dashboard
- `pages/`: dashboard, documentation and demo pages
- `tools/`: build script and component catalogue

## Before you go live

- Replace every placeholder: names, numbers, figures, quotes, logos, images and legal text.
- Connect each form to a handler and test that you receive the messages.
- Social links show two letters (Fb, Ig, In, Yt). Swap in the official icons if you have them.
- Test in Safari and Firefox, on a real phone and with a screen reader. The library was tested in Chromium only.
- If you change colours, check text contrast again. `--brand-primary-text` is the darker orange used for text on light backgrounds.
- A header that sits over a hero (`header-transparent-02`) needs a dark image behind it.

## Contributing

Bug reports and pull requests are welcome. Please describe the problem, the component name (for example `header-sticky-01`) and your browser. If you edit a component, run `npm run build` and include the rebuilt files.

## Licence

[MIT](LICENSE). Icons come from [Lucide](https://lucide.dev); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
