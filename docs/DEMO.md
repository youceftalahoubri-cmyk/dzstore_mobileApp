# Demo video script (60–90 seconds)

A short shot list for an optional screen recording (Android phone + Expo Go).
Record the phone screen; keep it under ~90 seconds.

| Time | Shot | Narration / action |
| --- | --- | --- |
| 0:00–0:06 | Launch the app in Expo Go | "DzStore — React Native e-commerce app using the existing Express + MongoDB API." |
| 0:06–0:16 | Login screen | Show validation (empty fields), then tap **Use demo account** and **Sign in**. |
| 0:16–0:30 | Products list | Scroll the 2-column grid; type in search; tap a category chip; change sort; show the loading spinner and pull-to-refresh. |
| 0:30–0:45 | Product details | Tap a product; show image, price/savings, rating, stock pill; change quantity; **Add to cart** (toast). |
| 0:45–0:58 | Cart | Open the Cart tab (badge count); change quantities; show free-shipping progress and subtotal/shipping/total. |
| 0:58–1:12 | Checkout | Fill delivery form, show cash-on-delivery card, **Place order**, show the success screen + order reference. |
| 1:12–1:22 | Orders | Open the Orders tab; show status filter + order details timeline. |
| 1:22–1:30 | Error handling | Turn on airplane mode or stop the backend, pull to refresh, show the friendly error message. |

End on the Orders/Details screen.

Recording tips:
- Android: swipe down for Quick Settings → Screen recorder, or `adb shell screenrecord /sdcard/demo.mp4`.
- Keep the status bar visible; good lighting hides screen glare.
