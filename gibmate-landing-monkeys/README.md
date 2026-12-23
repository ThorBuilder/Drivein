# GibMate monkey landing page

Host this folder on Netlify so that the form works:

1. In Netlify, add a new site by uploading this folder.
2. Open the site's **Forms** page and enable form detection, then upload the folder again so Netlify finds the form.
3. Add the domain under **Domain management** and follow the DNS steps shown.
4. Send a test entry and check that it appears under **Forms**. Add an email notification to info.gibmate@gmail.com so you hear about each one.

On any other host the page displays, but the form reports that it didn't send.

## Animation

The monkeys breathe, blink and look towards the mouse. It is all in the last script block of `index.html`, with no libraries. Visitors who ask their device for less motion see still pictures, and the pause button stops it for everyone else. If you replace a monkey picture, update its positions in `mates`.
