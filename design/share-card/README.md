`card.html` is the source of Orchard's sharing image, a still 1200 by 630 page.
`client/public/og.png` is a picture of it: open `card.html` in a browser window at least 1280 px wide, wait for the fonts, and take the top-left 1200 by 630 px at one image pixel per CSS pixel.
Its values come from `client/src/index.css` (light tokens) and `client/src/components/front/front.css`.
Change them together with those files.
The arc's ends assume the page card is 275px high; recheck it if the card's words or fonts change.
