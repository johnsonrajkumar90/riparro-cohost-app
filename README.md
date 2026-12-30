# TripArro Co host — mobile app (React Native · Expo SDK 58)

The phone app for **https://manage.triparro.com**. It is for hosts, co-hosts, TripArro admins, PG owners and PG staff, on Android and iPhone.
Every screen is built into the app: it never opens the website.
The app talks to Co host's own API (`/api/app/…`). Co host v4.10.0 or later must be uploaded first.

| | |
|---|---|
| App name | TripArro Co host |
| Android package / iOS bundle | `com.triparro.cohost` (permanent once published) |
| Version | 1.1.1 (`app.json`); on GitHub the Android build number = the workflow run number |
| Server | `https://manage.triparro.com` (`app.json` → `extra.apiUrl`, or `API_URL=…` when building) |
| Design | Co host's web design (navy, red actions, white cards). The colours live in `src/lib/theme.ts`, so a new design can replace them in one place |

## What is in the app (stage 1)

| Tab / screen | What it does |
|---|---|
| **Sign in** | Same accounts and rules as the website: Co host accounts, TripArro admins, and TripArro hosts or PG owners with their triparro.com password. Residents are sent to the TripArro app. A switched-off account is signed out. |
| **Today** | The front desk: Today (arriving, leaving, not checked in yet), Staying now, Tomorrow and Upcoming. Also commission this month, earned but not paid, and OTA bookings missing details. PG-only accounts get PG Manager here instead. |
| **Bookings** | Upcoming, Staying now, Completed, Awaiting payment, Cancelled and All, with search and pages. Shows which bookings are already in Finance. |
| **Booking** | Guest, dates, amounts, stay amount and your commission. Call or WhatsApp the guest. Share the booking message (host, mobile, map, payment link). Copy the payment link. Check out with a note. |
| **Enquiries** | Open, Due, and each stage, with search and this month's numbers. **New enquiry:** a check for numbers you already have, call from, reason, stay or resort, dates, guests, budget, notes and follow-up. **Enquiry:** call or WhatsApp; log a call (with its outcome), a WhatsApp message or a note; move the stage (lost reason, booking ref); set or clear the follow-up; history. |
| **PG Manager** | Choose a PG. Tiles for Residents, Rent, Food orders, Kitchen and Complaints (each shown only with the matching permission). Also beds, occupancy, collected this month, open complaints, money to collect, moving in or out this week, and tips. |
| **Residents** | Staying, On notice, Left and All, with search and dues. A resident's page has rent, deposit, dues, credit, contact details, guardian, masked ID, bills and payments. Call or WhatsApp the resident. |
| **Rent** | Unpaid, Overdue or By month, with totals. **Residents say they paid:** see the screenshot, then mark Received (recorded with a receipt) or Not received (with a reason). **Bill:** the lines, a reminder, and Record a payment (amount, method, date, UTR). |
| **Food orders** | New, Accepted, Ready, Done and Cancelled. Accept, Ready, Delivered, Reject (with a reason) and Undo within 10 minutes. Mark paid (UPI or cash, with a UTR). |
| **Kitchen** | Today or tomorrow, by meal: the number to cook, how that number is made up, the dishes, extras and notes. |
| **Complaints** | Open, Resolved, Closed and All. Add a complaint (PG, title, category, priority, room, assign to). Change the status, assign it, and see the photo. Housekeeping staff see only complaints assigned to them. |
| **More** | Finance & reports (period, totals, a 6-month chart, each booking's commission, payouts), alert settings and sign-out. |

## Push alerts, Razorpay and Google Maps (1.1.0)

**Push alerts (Android and iPhone):**
- These are the same alerts the website sends: new bookings, food orders, complaints, "a resident says they paid", payments and so on.
- They go through Firebase (TripArro's Firebase project).
  - Android: the "Co host alerts" channel, with the TripArro icon and colour.
  - iPhone: through Apple's push service.
- While the app is open, an alert shows as a banner. Tapping an alert opens the matching screen.
- **More → Alerts:** turn alerts on or off for this phone, send a test alert, see which alerts Co host sends, and remove devices.

**Razorpay (Razorpay's own checkout inside the app):**
- Customers can pay by UPI apps, card, net banking or wallet.
- **PG plan & Sponsored** (PG owners): choose a plan, renew or upgrade, or buy Sponsored days for a PG. This works even after a plan has ended.
- **Bills to pay** (hosts): pay a co-host's bill (commission, TripArro advertising, agent fees).
- **The safety rule:** Co host makes the Razorpay order, so the amount always comes from Co host or TripArro and never from the app. After paying, Co host checks Razorpay's signature and the amount with Razorpay before anything is marked paid. Razorpay's webhook confirms it as well.
- The key comes from Co host or TripArro's gateway settings, and no secret is kept in the app. Test keys (`rzp_test_…`) show "test mode".

**Google Maps:**
- **More → Map:** your stays, resorts and PGs as pins on a Google map, with a Directions button on each place.
- **A booking's page:** a Location card with a small map and "Directions in Google Maps".
- Pins use the latitude and longitude saved on triparro.com. Places without them are listed and still get directions by address.

### Coming next (stages 2+)

- Check-in with ID photos.
- The rest of PG Manager: admitting residents, bed moves, notice and move-out, food setup (dishes, weekly menu, food plan, order settings), attendance, visitors, notices, expenses, reports, staff, PG enquiries and leads, and the PG plan.
- Host bills, coupons, the calendar, properties, booking a stay for a guest, and admin pages.

## Security

- **Sign-in:**
  - Signing in gives the phone a random 64-character key. It is kept in the phone's secure storage (Android Keystore / iOS Keychain). Co host stores only its SHA-256 hash.
  - A key unused for 90 days stops working, and signing out deletes it.
  - Sign-in has two limits: 8 wrong tries per email, and 20 tries a minute per network.
- **Permissions:**
  - Every screen runs through the website's own code, so permissions, PG plan rules, duplicate-number checks and money rules are exactly the same as on the website.
  - PG staff only reach PG Manager.
  - TripArro admins are re-checked against triparro.com every 10 minutes.
- **On the phone:**
  - No secrets are kept in the app.
  - Android backups of the app's data are off.
  - Connections use https only.

## Build

### Android on GitHub (nothing to install)

1. Make a **private** GitHub repository and upload this folder, including the hidden `.github` folder.
2. **Optional — signing for Google Play:** add these repository secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Without them, the build is signed with a test key. That's fine for installing on a phone, but not for Google Play.
3. **Push alerts:**
   1. In **TripArro's** Firebase project, add an Android app with the package `com.triparro.cohost`.
   2. Download its `google-services.json`.
   3. Add the whole file as the secret `GOOGLE_SERVICES_JSON`.
   4. For iPhone, also add an iOS app (bundle `com.triparro.cohost`), put `GoogleService-Info.plist` in this folder, and upload your APNs key in Firebase → Cloud Messaging.
4. **Google Maps:**
   1. In Google Cloud, turn on "Maps SDK for Android" (and "Maps SDK for iOS" if you want Google Maps on iPhone; without it iPhone uses Apple Maps).
   2. Make a key restricted to the app.
   3. Add it as the secret `GOOGLE_MAPS_ANDROID_KEY`. For iPhone builds, set `GOOGLE_MAPS_IOS_KEY` when building.
5. **Razorpay:** nothing to add in the app. Co host uses the Razorpay keys already set in Co host (Admin → Settings) or TripArro.
6. Open **Actions → Build Android app → Run workflow**. The APK and the `.aab` (for Google Play) are in the run's artifacts.

### Android and iPhone with Expo (EAS)

```
npm install
npx eas-cli@latest build -p android --profile production
npx eas-cli@latest build -p ios --profile production    # needs an Apple Developer account
```

### Try it on a computer

```
npm install
EXPO_PUBLIC_API_URL=https://manage.triparro.com npx expo start      # scan the QR code with Expo Go, or press w for the web
npm run typecheck
```

## Folders

| Folder | What's in it |
|---|---|
| `src/app/` | The screens (Expo Router): `(tabs)/` holds Today, Bookings, Enquiries, PG and More, plus `booking/`, `enquiry/`, `pg/` and `finance.tsx` |
| `src/components/` | The UI kit (`ui.tsx`), booking rows, the PG home, pickers and private images |
| `src/lib/` | The API client, sign-in, alerts, the theme, the data loader and alert links |

## Sign-in: new design, Forgot password, Continue with Google (1.2.0)

- **New sign-in screen.** Navy top and a white sheet, the same look as the website's new login.
- **Forgot password.** All inside the app: email → 6-digit code → new password. Needs Co host v4.13.0.
- **Continue with Google.** Uses the phone's native Google account picker; no web page opens. The button shows only when Co host's Admin → Settings → Google sign-in is on.
  - **Android:** needs an Android OAuth client in TripArro's Google Cloud project, with package `com.triparro.cohost` and these SHA-1s:
    - upload key: `A7:A1:4B:BA:7B:C4:36:87:9C:B7:E9:83:B3:9E:F0:F4:D9:F2:EA:EE`
    - Google Play's app signing key: shown in Play Console → App integrity.
  - **iPhone:** build with `GOOGLE_IOS_CLIENT_ID` set. Without it, the button is hidden on iPhone.

## Colourful design and month calendar (1.3.0)

- **Colours.**
  - Each part of the app has its own colour: Today red, Bookings blue, Calendar violet, Enquiries orange, PG teal and More navy.
  - Top cards have a gradient (navy → violet → red), and tiles and menu rows have coloured round icons.
  - Each booking platform has the same colour everywhere: TripArro red, Airbnb pink, Booking.com blue, Agoda violet, MakeMyTrip/Goibibo orange, resorts amber and others teal.
  - The colours live in `src/lib/theme.ts` (`P`, `HERO` and `platformHue`).
- **Calendar tab (full month).**
  - First a list of your stays and resorts, each with its bookings, nights and % booked this month. Tap one to see its calendar ("Change" goes back to the list). With only one stay, its calendar opens straight away.
  - A Monday-first month grid. Each booking is a coloured bar from check-in to the last night, with the guest's first name, and host blocks are grey.
  - Up to 3 bars show per day, plus "+N".
  - Move between months with the arrows, or tap "Today".   - The month shows bookings, nights booked and value, with a colour key.
  - Tap a day to see who arrives, stays and leaves, plus any blocks.
  - **PG** (PG owners and staff): move-ins, move-outs, rent due and rent paid for the month. Tap one to open the resident or the bill.
  - Needs Co host v4.14.0 (`GET /api/app/calendar` and `GET /api/app/pg/calendar`).

## Students (1.3.0)

- **Students sign in** after their PG admits them:
  - with their triparro.com account, or
  - by tapping "🎓 Student? First time here" on the sign-in screen. They type the email they gave the PG, get a 6-digit code and choose a password.
- **They get their own tabs:**
  - **My PG:** room and bed, rent to pay, today's menu and notices.
  - **Rent:** open bills; pay the PG's UPI ID (copy it, or open a UPI app on the phone); "I've paid — tell my PG" with the UTR and a screenshot; payments reported and receipts.
  - **Food:** a 7-day menu with photos and veg / egg / non-veg marks, and "Skip this meal".
  - **Help:** complaints.
  - **More:** leave, the move-out request, the PG's details and rules, "Call my PG" and sign out.
- **Everything stays inside the app.** A UPI app or the phone dialer opens only when the student taps those buttons.
- Needs Co host v4.14.0.
- **PG owners:** "Plan & pay" is now a tile on the PG home too (the PG plan and Sponsored with Razorpay checkout, as in More).

## TripArro Smart Service (1.4.0)

- **The app is now "TripArro Smart Service"**, for Co Host · PG Manager · Students, with the new icon: three linked circles (Co Host, PG Manager, Students) on the navy → violet → red gradient.
  - The Android package stays `com.triparro.cohost`, because Google Play doesn't allow changing it.
  - The home-screen label may be shortened by the phone.
- **PG owners open on PG Manager.** Their stays desk is the "Stays" tab.
- **New PG owner screens** (tiles on the PG home, and in More):
  - **Finance:** collected, expenses and operating surplus, with a 6-month chart.
  - **Reports:** every website report on screen, shared as a PDF or Excel file from the phone.
  - **Expenses:** add one, with a bill photo; delete one.
  - **Admit resident:** bed, rent, deposit, food and details. With the student's email, they can sign in to the app straight away.
  - **TripArro inbox:** confirm or decline visits, mark visited or moved in, and accept or decline My PG requests.
  - **Roll call**, **Visitors** and **Notices** (residents get the notice in their app).
- **Students:** a new food menu design: a meal switcher with icons, dish cards with big photos, veg / non-veg marks, an "Eating this meal" switch and "Coming up".

## Enquiries: bulk select (1.4.1)

- **The Enquiries tab** has **PG enquiries** and **Stay enquiries** (both appear when you have both). PG owners see PG enquiries first.
- **Select several:** long-press a row, or tap **Select**, then tap more rows (or "Select all"). A bar at the bottom offers **Mark contacted** or **Move to…** a stage. **Lost** asks why.
- **PG enquiries:** tapping a row selects it, and the phone icon calls the student. The full enquiry page for PGs is still on the website.
- Needs website v4.14.1.
- **Add to Finance** on the booking screen, when the booking isn't in Finance yet. It also works for checked-out bookings that TripArro still marks "awaiting payment" (needs website v4.14.2).

## Enquiries tabs (1.4.1)

Stay and PG enquiries open on **To call** (only *New* enquiries nobody has contacted). An enquiry marked contacted — one by one
or with bulk select — or moved to another stage leaves *To call* and shows under **In progress**. Then come *Due* and one tab per
stage. Needs Smart Service v4.15.0 or later (the `active` stage).


## Commission on the booking screen (1.4.1)

The booking screen shows **Your commission** for your own rows. For a booking on a stay you host that a co-host runs, it shows
**Commission · {co-host} (your stay)**: that commission is the co-host's and is on your host bill. "Add to Finance" only
appears when the booking really isn't in Finance (a booking stored once for the stay's co-host counts). Needs Smart Service
v4.15.1 or later.

## Contacted tab and Finance by month (1.4.1)

- **Enquiries:** stay and PG enquiries have a **Contacted** tab between *To call* and *In progress*. After "Mark contacted" the
  app opens it.
- **Finance:** shows *Income & commission, last 6 months*, with bars and a month-by-month list of income and commission.
- **Host accounts:** a host whose stays a co-host runs sees *Co-host commission on your stays* in place of *Your commission*,
  plus a third bar for it.
- Needs Smart Service v4.15.2 or later.

## Admit: room map (1.4.1)

The Admit screen picks the bed on a room map, floor by floor (`src/components/RoomMap.tsx`):
- each room is a card with its free count;
- each bed is a tile: green = free, with the rent; yellow = reserved; grey = taken, and can't be tapped;
- the picked bed gets a red outline and a ✓, and its rent fills the Rent box.

There is no "Link My PG" toggle: "My PG" on triparro.com is always linked automatically. Needs Smart Service v4.16.0 or later.

## Razorpay only (1.4.2)

Razorpay is the app's only online payment gateway (PG plan, Sponsored days and add-ons are paid in the app with Razorpay
checkout). The app has no PayU code. When TripArro's Razorpay keys are missing, the Plan & pay screen says online payment isn't
set up yet. Needs Smart Service v4.16.1 or later.
