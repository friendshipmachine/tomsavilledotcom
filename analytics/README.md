# Portfolio analytics for Windows

1. Open https://script.google.com/home/start with your Google account. Create a standalone project and replace the editor contents with Code.gs. Save. Select setup and click Run. Review Google's authorization prompt. Under Project Settings, copy READ_TOKEN from Script properties into your password manager. Running setup again changes the token.
2. Choose Deploy > New deployment > Web app. Execute as yourself and select Anyone for access so visitors can send counts without signing in. Only the token can read totals. If your organization blocks anonymous access, use a personal account. Copy the public web app URL ending in /exec.
3. Extract the Windows files. Open Start.cmd, enter the URL and paste your private token at the hidden prompt. Leave the console minimized. Right-click the information icon in the notification area. It refreshes every 30 seconds when the menu is closed. Quit from the menu.
4. Set endpoint in docs/visits.js to the public /exec URL and publish the branch to main. Never commit or share the token. Visit a page and check the menu. Clear endpoint to disable tracking.

Each visible page load gets a random in-memory ID. Active tabs expire after 75 seconds without a check-in and Google may evict cache entries earlier. The script keeps daily page totals for seven UTC dates and drops older rows on next read or view. It stores no IPs, cookies, query strings or referrers. Google processes network requests. Review your privacy notice before activation. Public submissions can be spoofed and consume quotas. Blockers, browser privacy preferences and Google quotas can suppress counts.

Run node analytics/test.mjs with Node 22+ for a local test with simulated Google services.
