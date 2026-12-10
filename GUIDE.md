# Keria: launch guide

Site: https://spicyweeb0.github.io/keria/ · Admin: https://spicyweeb0.github.io/keria/admin.html

Until step 2 is done the shop already works with WhatsApp checkout only. Accounts, saved orders and analytics switch on as soon as `config.js` has the Firebase keys.

---

## 1. Basics (5 min)
1. Open `config.js` and put your WhatsApp number in `WHATSAPP`, digits only, e.g. `995599123456`.
2. Check the prices, the delivery prices (`DELIVERY`) and the product texts in the same file.

## 2. Firebase project (15 min)
1. Go to https://console.firebase.google.com → **Add project** → name it `keria`. Google Analytics: **Enable** (choose "Default account").
2. Click the **Web** icon (`</>`) → app nickname `keria-web` → **Register app**. Leave Hosting unticked.
3. Copy the `firebaseConfig` values into `config.js` → `FIREBASE` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId).
   - These keys are meant to be public. Security comes from the rules in step 4.
4. **Build → Authentication → Get started → Email/Password → Enable → Save.**
5. **Authentication → Settings → Authorized domains → Add domain:** `spicyweeb0.github.io`
6. Optional: **Authentication → Templates** → set the template language to Georgian for the verification and password-reset emails.

## 3. Firestore database
1. **Build → Firestore Database → Create database** → location `eur3 (europe-west)` → **Start in production mode**.

## 4. Security rules
1. Firestore Database → **Rules** tab → delete everything → paste the whole `firestore.rules` file → **Publish**.
2. Repeat this every time `firestore.rules` changes.

What the rules allow:

| Collection | Who can read | Who can write |
|---|---|---|
| `orders` | the admin; a customer only their own orders | anyone can create a validated order (status `new`, prices > 0, Georgian phone, max 10 items); only the admin can change status/history/note or delete |
| `users` | the user themself and the admin | the user themself (name, phone, email only) |
| `stats`, `sstats` | the admin | visitors may only add **+1 to one counter** per write (visits, product views, add-to-cart, orders, per ad source) |
| `admins` | the user can read only their own entry | nobody from the site (you add it by hand) |
| anything else | closed | closed |

## 5. Make yourself admin
1. Push `config.js` with the Firebase keys (or tell Claude to), wait 1 min.
2. Open the site → 👤 **Login** → **Register** with your email → open the verification email.
3. Open `/admin.html` and log in. It shows "this account is not an admin" and **your UID**. Copy it.
4. Firestore → **Start collection** → Collection ID `admins` → Document ID = **your UID** → add a field `role` (string) `owner` → Save.
5. Refresh `/admin.html`. You now see **Analytics** and **Orders**.
   - Your own browser is automatically excluded from visit counting after the first admin login.

## 6. Test everything (10 min, in a private/incognito window)
- [ ] Open the site → product popup → swipe photos → add to cart → change city → place an order.
- [ ] Admin → Orders: the order appears live (with a beep). Change its status → WhatsApp link pre-fills a message for the customer.
- [ ] Admin → Analytics: visits, product views, add-to-cart and orders counted; source = `direct`.
- [ ] Register a test customer → place an order → 👤 → "my orders" shows it and its status.
- [ ] **Forgot password?** sends an email (check Spam).
- [ ] Open the site with `?utm_source=test` → order → Analytics → Sources shows `test`.

---

## 7. Analytics: what you get
- **Admin → Analytics:** visits, orders, revenue, conversion, average order, a daily chart, a funnel (visits → product views → add to cart → orders), a **source table** (facebook / instagram / tiktok / google / direct with visits, orders, conversion, revenue) and per-product views/sales. Export orders to CSV from the Orders tab.
- **Google Analytics** (if `measurementId` is set): Firebase console → Analytics → Dashboard. Events: `view_item`, `add_to_cart`, `purchase`.
- **Meta Pixel** (step 8): `PageView`, `ViewContent`, `AddToCart`, `Purchase` with value in GEL.

## 8. Meta (Facebook + Instagram) ads
1. https://business.facebook.com → create a Business portfolio "Keria" → add the Facebook page and the Instagram account.
2. **Events Manager → Connect data source → Web → Meta Pixel** → name it "Keria" → copy the Pixel ID → put it in `config.js` → `META_PIXEL_ID` → push.
3. Events Manager → **Test events** → open the site → you should see PageView/ViewContent/AddToCart.
4. Use links with UTM tags in **every** ad so the admin Sources table works:
   - Facebook: `https://spicyweeb0.github.io/keria/?utm_source=facebook&utm_campaign=ear`
   - Instagram: `...?utm_source=instagram&utm_campaign=bundle`
   - TikTok: `...?utm_source=tiktok` · Google: `...?utm_source=google`
5. **Ads Manager → Create → Sales** (or **Traffic** for the very first days, while the Pixel has no purchases yet).
   - **Location:** Georgia; start with Tbilisi +40 km, then add Batumi/Kutaisi/Rustavi.
   - **Age:** 18–45 for ear warmers/ski; 25–55 for the car cover; broad for the bundle (gift).
   - **Interests (optional; broad often works better):** skiing, snowboarding, Gudauri, Bakuriani, motorcycles; cars/auto accessories for the cover.
   - **Placements:** Advantage+ (automatic). **Language:** Georgian creatives.
   - **Budget:** 10–15 ₾/day per ad set, 3 ad sets (ear warmer · hand warmer · snow cover/bundle), run 4–5 days before judging.
6. **Creatives:** vertical 9:16 video, 8–15 s, hook in the first 2 s ("ყინულს ისევ ფხეკ? ❄️"), price on screen, CTA "შეუკვეთე — გადახდა მიღებისას". Reuse the style of the AutoPulse ads.
7. **How to judge** (after ~4 days):
   - Cost per order = ad spend / orders (Admin → Sources).
   - **Profitable if the cost per order is below about 45–50% of the order margin.** Ear warmer ~18 ₾ margin → max ~8 ₾ per order; hand warmer ~37 ₾ → max ~17 ₾; bundle ~45 ₾ (free delivery included) → max ~20 ₾.
   - CTR < 1% → change the creative. Many add-to-carts but few orders → check the price, delivery fee and form.
   - Kill the losers, double the budget of the winner (+20–30% per day, not more).
8. **Best timing:** the ski season opens 20 Dec; push the snow cover right after snow/ice forecasts (Jan–Feb). Gifts: 15–31 Dec.

## 9. Google Analytics / Google Ads (optional)
- Analytics data appears in Firebase → Analytics (or analytics.google.com) about 24 h after the first visits.
- Google Ads: link the GA4 property (GA4 → Admin → Google Ads links) and import `purchase` as a conversion.

## 10. Before buying stock / going big
- [ ] Real WhatsApp number in `config.js`
- [ ] Firebase keys + rules published + admin created
- [ ] Test order done end-to-end
- [ ] Real product photos once the Temu test order arrives (send them to Claude: they get recoloured to the site's palette and become the first photo in each gallery)
- [ ] Optional: your own domain (keria.ge ≈ 30–60 ₾/yr) → GitHub repo Settings → Pages → Custom domain, then add it to Firebase Authorized domains too.

## Limits to know
- Free Firebase (Spark) is plenty: 50k reads / 20k writes per day.
- Guests can place orders without logging in (for conversion). Spam orders are possible but are rejected if malformed. Delete fake ones in Admin.
- Counters can be inflated by someone who abuses them deliberately; treat analytics as a guide, and orders as the truth.
