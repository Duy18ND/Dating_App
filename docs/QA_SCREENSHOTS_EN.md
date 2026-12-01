# UI test review: "Thư Nhỏ" web app

## Your role (reviewer)

You are reviewing screenshots and screen recordings of a web app. Compare each file with the **Expected result** of the test case that has the same ID, then report using the format at the end of this document.

**About the product.** A user designs a small two-sided card and an envelope, prints them on one A4 sheet, and cuts and folds them by hand. The card carries a QR code that opens a personal web page with music, photos and text. Creators must sign in; recipients do not. The interface is in **Vietnamese**. Vietnamese strings below are quoted exactly as they appear on screen, followed by their meaning in brackets.

**How to match files.** File names start with the test ID, for example `B3-android.png` belongs to test `B3`. IDs such as `AC-18.1` refer to acceptance criteria in the project specification. You do not need the specification: the expected result is written in each row.

**Rules**

- Report only what you can see or hear in the files. Mark anything inferred as "guess".
- If the files do not show enough to decide, answer **Not enough evidence** and say what is missing.
- A test with no file is **Not enough evidence**. Never mark it as passed.
- A still image cannot prove timing, smoothness, sound, or that the keyboard opened from a single tap.
- Do not propose code changes.
- Write the report in English. Quote on-screen Vietnamese text as it appears.

## Test setup (for the person capturing files)

- Test the latest deployed build, or run `npm run build && npx next start`. An older deployment does not contain these changes.
- Supabase: CAPTCHA protection is **off** (Authentication → Attack Protection) and migration `0005_review_moderation.sql` has been applied.
- Screen sizes: **Phone** = a real device (iPhone Safari and Android Chrome) or DevTools at 360 x 640 and 390 x 844. **PC** = 1366 x 768. **Narrow PC** = a window about 900 px wide.
- File names: `<ID>-<device>.png`, for example `A1-pc.png` or `B3-iphone.mp4`. "Record" means a screen recording.
- Before sharing, hide passwords, real email addresses, bank account numbers, the bank QR image and secret values in logs.

## Test order

Capture and send one batch at a time. IDs do not follow the running order: start with section H.

| Batch | Sections | What it covers |
|---|---|---|
| 1 | H | Core journey, from sign-up to the recipient's reply. Run first: if it fails, stop and report |
| 2 | A, B | Sign-in, colours, card editor on phones |
| 3 | C, G | Web page editor and effects |
| 4 | D, F | Templates and the tear-to-open effect |
| 5 | E | Donation, reviews, data cleanup |

## H. Core functions (end to end)

Use a test account. Use test names and test photos only.

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| H1 | On `/dang-nhap?che-do=dang-ky`, create a new account with a username and a password of at least 8 characters | The page after submitting | `H1-pc.png` | The account is created and you are signed in |
| H2 | Sign out, then sign in with a **wrong** password | The error message | `H2-pc.png` | A message says the username or password is wrong, without revealing whether the account exists |
| H3 | While signed out, open `/editor` | The page you land on | `H3-pc.png` | You are sent to the sign-in page; after signing in you return to the editor |
| H4 | In the editor: edit a card text, add one photo to the card, add a sticker | The card after the changes | `H4-phone.png`, `H4-pc.png` | All three appear on the card; the photo upload finishes without an error |
| H5 | Web page tab: add one photo to a section and write a short message; enable music under "Nhạc nền" | The preview and the music panel | `H5-pc.png` | The preview shows the photo and message; a track is selected |
| H6 | Press **Xuất bản** (Publish) | The publish dialog | `H6-pc.png` | The letter is saved and a letter link and QR code are shown, with no error |
| H7 | Press the PDF button ("Tải PDF bộ in") | The print guide dialog, then both PDF pages | `H7-guide.png`, `H7-page1.png`, `H7-page2.png` | A printing guide appears before the download. The PDF has 2 pages: page 1 has the envelope and the card front; page 2 has only the card back with the QR code. No instruction text is printed |
| H8 | Print the PDF double-sided at 100%, flip on the long edge, and measure the card | Photos of both sides with a ruler | `H8-print-front.jpg`, `H8-print-back.jpg` | The card measures 105 x 74 mm and the back lines up with the front |
| H9 | Scan the QR code on the printed card with a different phone that is not signed in | **Record with audio** from the scan to the open letter | `H9-phone.mp4` | The letter opens without sign-in; opening the envelope starts the music |
| H10 | Open the letter link with `?to=Minh-Anh` added | The envelope screen | `H10-phone.png` | It reads "Gửi Minh Anh" |
| H11 | As the recipient, answer the interactive block (accept, RSVP or poll) and send a reply message | The screen after sending | `H11-phone.png` | A confirmation appears with no error |
| H12 | As the creator, open **Thiệp của tôi** (My letters) and the letter's detail page | The list and the detail page | `H12-list.png`, `H12-detail.png` | The letter shows its open count, expiry date and the reply from H11 |
| H13 | Press **Xem thử (không tính lượt mở)** (Preview without counting), then **Tải lại số liệu** (Reload figures) | Open count before and after | `H13-before.png`, `H13-after.png` | The open count does not increase |
| H14 | Press **Sửa thiệp** (Edit), change a web page text, save, then reload the public link | The updated public page | `H14-phone.png` | The change appears and the link is the same, so the printed QR code still works |
| H15 | With 5 active letters on the account, try to publish a sixth | The message | `H15-pc.png` | A message says an account keeps at most 5 letters at a time |
| H16 | Delete a test letter (confirm the dialog), then open its old link | The confirmation dialog and the old link | `H16-confirm.png`, `H16-gone.png` | The app asks for confirmation; afterwards the old link no longer shows the letter |

## A. Sign-in and interface colours

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| A1 | Open `/dang-nhap`, sign in with a test account, press "Đăng nhập" (Sign in) **once** | The screen right after pressing | `A1-pc.png` | The target page opens. There is no "Xác thực chống spam thất bại" (anti-spam check failed) message |
| A2 | On the home page, press Tab a few times | A focused button | `A2-pc.png` | A dark brown focus outline, clearly visible on the ivory background (not a faint light-brown one) |
| A3 | Look at the small grey secondary text on the home page | Close-up of a template description | `A3-pc.png` | The text is easy to read and not too pale against the background |

## B. Card editor on phones

Open `/editor?template=confession`, tab **Bản in → Mặt trước** (Print → Front side).

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| B1 | Double-tap the text "Gửi cậu một điều nhỏ" | **Record** from the tap until the keyboard appears | `B1-iphone.mp4`, `B1-android.mp4` | A "Sửa chữ" (Edit text) box appears at the top, the keyboard opens at once and does **not cover** the input (AC-18.1, 18.2) |
| B2 | In that box, type "Tiếng Việt có dấu" with the Telex input method | The box after typing | `B2-iphone.png` | All Vietnamese diacritics are correct, the cursor does not jump, and the text on the card updates (AC-18.3) |
| B3 | With the box open, press the Android back button | The screen after pressing | `B3-android.png` | The box closes, you are **still in the editor**, and the page does not reload (AC-18.4) |
| B4 | Open the "Chữ" (Text) tab → **Thêm chữ** (Add text) | The screen right after tapping | `B4-iphone.png` | The text box opens with the keyboard |
| B5 | Tap just beside the small star icon, without hitting it | The screen after tapping | `B5-phone.png` | The icon is selected (red selection frame) (AC-18.5) |
| B6 | Tap a text element lightly and lift without dragging | Position before and after | `B6-before.png`, `B6-after.png` | The text has not moved (AC-18.6) |
| B7 | Select an icon → tap the four-arrow button on the floating toolbar → tap "Dịch sang phải" (Move right) 3 times → Undo once | After the 3 taps, and after Undo | `B7-moved.png`, `B7-undo.png` | The icon moves right; one Undo returns it to its original position (AC-18.7) |
| B8 | Tap **+** at the bottom right of the card area until 200% | The zoomed screen | `B8-zoom.png` | The card is zoomed around the selected element and "200%" is shown (AC-18.8) |
| B9 | While zoomed, drag an empty area of the card | **Record** | `B9-pan.mp4` | The view follows the finger and no element is dragged along |
| B10 | Tap **Các lớp** (Layers) at the bottom left | The open list | `B10-layers.png` | Each element has a name (for example "Chữ: Gửi cậu…", "Icon: …"); locked elements show a lock (AC-18.9) |
| B11 | Select a text → open the "Chữ" (Text) tab, which shows its properties | Screen at 360 x 640 | `B11-sheet.png` | The panel sits **below** the card; the card and the selected text stay visible (AC-18.10) |
| B12 | On PC, double-click a text | The screen | `B12-pc.png` | Text is edited directly on the card (AC-18.11) |

## C. Web page editor

Open the **Trang web** (Web page) tab of the same card.

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| C1 | PC at 1366 px | Full screen | `C1-pc.png` | 3 columns: section list, preview, properties panel with tabs "Phần đang chọn" (Selected section) / "Phong cách" (Style) / "Nhạc nền" (Music) |
| C2 | Click the section "Lời muốn gửi cậu" inside the preview | Full screen | `C2-pc.png` | That section gets a red outline and the right panel shows the inputs for that section (AC-19.1) |
| C3 | In the normal (edit) mode, click the **Đồng ý** (Accept) button in the preview | Full screen | `C3-pc.png` | The button does **not** act (no confetti); it only selects the "Câu hỏi & Tương tác" (Questions and interaction) section (AC-19.2) |
| C4 | Turn on **Bấm thử** (Try it out), then click Accept again | Full screen | `C4-pc.png` | The effect runs as it would for a recipient; the top line says "Đang bấm thử như người nhận" (Trying it as the recipient) |
| C5 | Enable an empty section (for example "Kỷ niệm", Memories) | The preview | `C5-pc.png` | A dashed placeholder says "Chạm để thêm nội dung" (Tap to add content) (AC-19.3) |
| C6 | Narrow the window to about 900 px | Full screen | `C6-pc-narrow.png` | Preview and panel remain; a **Các phần** (Sections) button opens the list |
| C7 | Drag a section further down the list | While dragging | `C7-drag.png` | A coloured line marks the drop position (AC-19.5) |
| C8 | On a phone, open the Web page tab | Full screen | `C8-phone.png` | The preview fills the screen; the bottom bar has "Các phần" / "Phong cách" / "Nhạc"; there is **no** "Soạn / Xem trước" (Edit / Preview) switch |
| C9 | Tap a section on the page | Full screen | `C9-phone.png` | An edit sheet opens at half height with "Phần trước / Phần sau" (Previous / Next section) |
| C10 | Tap a text input in the sheet | **Record** | `C10-phone.mp4` | The sheet goes full screen and the keyboard does not cover the active input (AC-19.6) |
| C11 | Make the preview fail to load: in DevTools, block the request URL `*/editor/xem-truoc*`, reload the editor, open the Web page tab and wait 15 seconds | The preview area | `C11-offline.png` | The message "Chưa tải được bản xem trước" (Preview could not load) and a **Thử lại** (Retry) button (AC-19.7) |

## D. Template library

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| D1 | On the home page, scroll to "Chọn một mẫu thiệp" (Choose a card template) | The whole library on PC and phone | `D1-pc.png`, `D1-phone.png` | 12 templates and 5 filter buttons; one column on phones with no horizontal page scroll |
| D2 | Click each occasion filter | One image per occasion | `D2-<occasion>.png` | Exactly 3 templates per occasion, the default template first |
| D3 | For **each** new template, click "Xem thử trang web" (Preview web page), open the letter and scroll to the end | The envelope screen plus 2–3 content images | `D3-<id>-1.png` … | No overlapping or overflowing text; the Vietnamese reads naturally (give your assessment); colours and effects suit the template name |
| D4 | Editor → "Mẫu" (Templates) tab → switch template **before changing anything** | The screen | `D4-noconfirm.png` | The template changes at once with no confirmation |
| D5 | Edit one text, then switch template | The dialog | `D5-confirm.png` | A confirmation asks "Đổi mẫu sẽ bỏ những gì bạn vừa sửa" (Switching will discard your edits) (AC-21.4) |
| D6 | Editor → **Xem cả bộ** (Preview full kit) for each new template | Printed pages 1 and 2 | `D6-<id>.png` | The back of the card has the QR code at the top right; text does not overlap the ruled writing area |

New template IDs: `confession-night`, `confession-diary`, `wedding-sage`, `wedding-blush`, `dinner-coffee`, `dinner-weekend`, `holiday-birthday`, `holiday-noel`. Preview path: `/xem-thu/<id>`.

## E. Recipient page, donation, reviews, data cleanup

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| E1 | Publish a test card | The donation block in the publish dialog (blur the QR image, account number and name) | `E1-donate.png` | A QR image; bank name, account number, account holder and a **Copy STK** (Copy account number) button, if the `NEXT_PUBLIC_DONATE_*` variables are set |
| E2 | Tap "Copy STK", paste into a notes app and compare it yourself | The button state after copying (do not capture the number) | `E2-copied.png` | The button confirms the copy. The tester notes whether the pasted number matched |
| E3 | Open `/l/<slug>` of the published card and scroll to the bottom | The end of the page | `E3-footer.png` | A tip to screen-record the page with the date it will be deleted ("Thư sẽ tự xóa sau ngày …"), and the link "Làm một lá thư miễn phí" (Make a free letter) |
| E4 | Submit a review on the home page | The message after submitting | `E4-review.png` | "Đánh giá sẽ hiện sau khi được duyệt" (Your review appears after approval); the review is **not** yet listed |
| E5 | GitHub → Actions → Daily cleanup → Run workflow | The run log | `E5-cleanup.png` | The "Call cleanup endpoint" step is green and prints a JSON result |

## F. "Tear the envelope" opening effect

Open `/xem-thu/confession` → **Phong cách & Hiệu ứng** (Style and effects) → opening style **Vuốt xé mép phong bì** (Swipe to tear the envelope edge). F3 needs a letter with music: enable music in the editor and publish, then use that letter.

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| F1 | Look at the envelope before opening | Full phone screen | `F1-phone.png` | A dashed line along the top edge, a "Xé" (Tear) handle and the instruction starting "Vuốt ngang dọc mép trên…" |
| F2 | Swipe about a quarter of the edge, then release | **Record** | `F2-iphone.mp4` | The handle follows the finger; after releasing part-way the letter stays **closed** and the handle slides back |
| F3 | Swipe along the whole edge | **Record with audio** | `F3-iphone.mp4`, `F3-android.mp4` | The letter opens and **music plays** (AC-20.3) |
| F4 | On PC, Tab to the envelope and press Enter | The screen afterwards | `F4-pc.png` | The letter opens using the keyboard |
| F5 | Turn on the operating system's "Reduce motion", then tap the envelope | **Record** | `F5-reduced.mp4` | The letter opens immediately with no animation (AC-20.2) |

## G. New effects and the "Try" button

Choose effects at `/xem-thu/confession` → **Phong cách & Hiệu ứng**. For G7–G9, use the editor → **Trang web → Phong cách** (Web page → Style).

| ID | Steps | Capture | File name | Expected result |
|---|---|---|---|---|
| G1 | Background particles: "Tuyết rơi" (Snow), "Đom đóm" (Fireflies), "Bong bóng" (Bubbles), each on a light theme ("Thư tay ấm áp") and a dark theme ("Đêm sao") | One image per effect per theme | `G1-<effect>-<theme>.png` | Particles are visible on both backgrounds and do not hide text |
| G2 | Text reveal "Mờ rồi rõ" (Fade in); reopen the letter | **Record** | `G2-phone.mp4` | The opening line fades in |
| G3 | Photos "Dải phim ngang" (Horizontal film strip); scroll to Memories and swipe sideways | **Record** | `G3-phone.mp4` | A film strip with sprocket holes, smooth swiping, no horizontal scroll of the whole page, no vertical scrollbar inside the strip |
| G4 | Counter "Vòng tròn chạy" (Running ring); scroll to the counter | **Record** | `G4-phone.mp4` | The ring draws clockwise from the top until full while the number counts up |
| G5 | Turn on "Reduce motion" and repeat G1–G4 | Images of Memories and the counter | `G5-reduced-photos.png`, `G5-reduced-counter.png` | No particles; photos form a static grid; the ring is already full and the final number shows at once (AC-20.2) |
| G6 | On a mid-range phone, scroll quickly with Bubbles at the "Rực rỡ" (Rich) intensity | **Record** | `G6-android.mp4` | No obvious stutter |
| G7 | In the editor, press **Xem thử** (Try) for each effect group | One image or recording per group | `G7-<group>.png` | The preview replays the selected effect and scrolls to where it is visible. If the effect needs a section that is off or empty, a message says which section to enable (AC-20.6) |
| G8 | Turn off the counter section, then press Try under "Hiển thị con số" (Counter style, inside advanced effects) | The screen | `G8-blocked.png` | The message "Hãy bật phần "Con số" và điền nội dung để xem thử." (Enable the Counter section and add content to try it) |
| G9 | Press Try on "Cách mở phong bì" (Envelope opening), then press **Về trang đã mở** (Back to the opened page) | Two images | `G9-sealed.png`, `G9-back.png` | A closed envelope appears; the button returns to the opened page |

## Limits of this review

Screenshots cannot prove timing, smoothness, sound or touch feel. For B1, B9, C10, F2, F3, F5, G2, G3, G4, G6 and H9, judge only from recordings. Even with a recording, say "Not enough evidence" if you cannot tell. The tester must confirm on a real device that music is audible and that dragging feels smooth.

## Report format

Return one table with one row for **every** test ID:

| ID | Result (Pass / Fail / Not enough evidence) | What you saw (file name, location, detail) | Severity (Blocker / Major / Minor, for failures only) |
|---|---|---|---|

Then add:

1. **Counts:** number of Pass, Fail and Not enough evidence.
2. **Top issues:** up to 5 failures, most severe first.
3. **Other observations:** visible problems not covered by any test, such as clipped text, overlaps, low contrast or awkward Vietnamese. Name the file for each.

Severity: **Blocker** = the user cannot finish the task. **Major** = the task works but something is clearly broken. **Minor** = cosmetic.
