# Forex AI — Market Analysis Website (V1)

A responsive static website starter that can be hosted free with GitHub Pages.

## Included
- Responsive dark trading dashboard
- TradingView embedded chart with selectable forex pairs and timeframes
- Manual EMA20 / EMA50 / RSI / ATR rule-based signal calculator
- Entry, stop-loss and three take-profit levels when a BUY or SELL setup is detected
- Position-size / risk calculator
- Strategy reference cards (SMC, ICT, trend, range, news, retracement, grid, carry, 50-pips-a-day and 1-hour)
- Local trade journal saved in the browser with `localStorage`

## Important data limitation
The TradingView chart is an embedded live chart. This starter does **not** read TradingView's iframe data or automatically turn it into signals. To calculate signals, enter the current price and indicator values from your chart into the analysis form. This is intentional: browser security prevents this page from reading another site's embedded chart data.

For automated signals in a later version, connect a market-data provider (for example Twelve Data or another provider) through a backend/serverless function, then calculate indicators from the returned candles. Keep API keys on the server; do not put private API keys in `app.js`.

Signals are educational rule-based examples, not financial advice and not guaranteed profitable. Validate the strategy and test on a demo account before risking money.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. Internet access is required for the TradingView embed and Google Fonts.

## Publish with GitHub Pages
1. Sign in at https://github.com and create a new public repository, e.g. `forex-ai-website`.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for GitHub Pages to publish your site. The URL will look like `https://YOUR-USERNAME.github.io/forex-ai-website/`.

## Files
- `index.html` — page structure and widgets
- `styles.css` — layout, colors and responsive design
- `app.js` — chart controls, signal rules, risk calculator and journal
