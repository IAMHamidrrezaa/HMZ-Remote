# HMZ Remote 1.2

ریموت فارسی اندروید برای دستگاه‌های دارای گیرندهٔ کنترل از راه دور مادون‌قرمز و کنترل پخش رسانه روی گوشی. اجرا به اینترنت یا حساب کاربری وابسته نیست. شناسهٔ برنامه `ir.hmz.remote` است.

بانک Flipper-IRDB در خود برنامه قرار دارد. برای استفاده از این بانک به دانلود یا وارد کردن دوبارهٔ ZIP نیازی نیست. نسخهٔ ۱٫۲ برای به‌روزرسانی مستقیم نسخه‌های ۱٫۰ و ۱٫۱ با همان شناسه و گواهی ساخته شده است.

## powered by HMZ

در صفحهٔ ریموت و بخش «وضعیت و راهنما»، با لمس [GitHub](https://github.com/IAMHamidrrezaa) پروفایل و با لمس [Telegram](https://t.me/hmz_ir) کانال باز می‌شود. برای دیدن راهنما، بالای صفحه روی وضعیت فرستنده بزن. برنامه لینک انتخاب‌شده را به اندروید می‌دهد تا در مرورگر یا برنامهٔ مربوط باز شود. اگر برنامه‌ای برای بازکردن لینک در دسترس نبود، می‌توانی نشانی را کپی کنی. عملکرد ریموت همچنان آفلاین است.

## شروع کار

۱. در «دستگاه‌ها» برند یا مدل را جست‌وجو کن. می‌توانی از فیلتر برند و نوع دستگاه کمک بگیری. برای مثال، در «خودرو» عبارت پایونیر یا RC-406 را وارد کن. اگر نتیجه‌ای نبود «حذف فیلترها» را بزن و در همهٔ دسته‌ها بگرد. در خودروی ایرانی یا خارجی، مدل ضبط و وجود گیرندهٔ مادون‌قرمز تعیین‌کننده است. هنگام توقف خودرو ریموت را تنظیم کن.

۲. گوشی را مستقیم به سمت گیرنده بگیر. «تست ریموت» را باز کن و یک فرمان مثل کاهش صدا را بفرست. اگر دستگاه پاسخ داد همان مدل را ذخیره کن. در غیر این صورت مدل بعدی را امتحان کن.

۳. برای هدفون یا اسپیکر بلوتوثی، اول در تنظیمات اندروید متصل شو و پخش موسیقی را شروع کن. بخش «هدفون» به خروجی جاری گوشی و پخش‌کنندهٔ فعال فرمان می‌دهد. اسپیکر پسیو به تقویت‌کننده یا پخش دارای گیرنده نیاز دارد.

۴. برای افزودن یک مدل خارج از بانک، از «افزودن ← انتخاب فایل» استفاده کن. می‌توانی یک فایل ‎`.ir`، آرایهٔ فرمان‌ها در `devices.json` یا [ZIP مخزن Flipper-IRDB](https://github.com/Lucaslhm/Flipper-IRDB/archive/refs/heads/main.zip) را انتخاب کنی. برای ZIP نیازی به استخراج دستی نیست. مدل را جستجو، انتخاب و ذخیره کن. تا زمان باز بودن برنامه می‌توان به فهرست فایل برگشت. ذخیرهٔ دائمی فقط برای مدل‌های انتخاب‌شده انجام می‌شود.

۵. برای گرفتن پشتیبان، کنار نام دستگاه در فهرست روی مداد بزن و نسخهٔ متنی را کپی کن. این متن را در قسمت «افزودن» گوشی دیگر وارد کن. حذف برنامه داده‌های محلی را پاک می‌کند.

## پوشش

این برنامه ۹٬۱۴۷ پروفایل مادون‌قرمز و ۲۹۹٬۴۰۰ فرمان دارد. پنل صدای گوشی جداگانه است. ممکن است چند پروفایل یک دستگاه را کنترل کنند. تعداد کلیدها و زبان نام آن‌ها به اطلاعات موجود در هر فایل بستگی دارد. برای ریموت‌های بزرگ از «جست‌وجو در کلیدها» استفاده کن. کارکرد همهٔ مدل‌ها و پوشش ضبط‌های فابریک ایرانی تضمین نمی‌شود.

| گروه | تعداد پروفایل |
|---|---:|
| ضبط و مولتی‌مدیای خودرو و فرستندهٔ FM | ۴۰ |
| سیستم صوتی، گیرنده، بلندگو و ساندبار | ۱٬۵۴۹ |
| چراغ و LED | ۲۲۳ |
| تلویزیون، نمایشگر و پخش تصویری | ۲٬۱۶۲ |
| سایر دستگاه‌ها و مدل‌های بدون دستهٔ دقیق | ۵٬۱۷۳ |

از ۹٬۰۰۱ فایل ریموت، ۸٬۹۶۷ فایل دست‌کم یک فرمان قابل تبدیل داشتند و به ۱۸۰ پروفایل قبلی اضافه شدند. ۷۳ فایل فقط تا حدی قابل استفاده بودند. ۳۴ فایل هیچ فرمان قابل استفاده‌ای نداشتند. در مجموع ۲٬۵۳۸ فرمان نامعتبر و ۲٬۹۹۴ فرمان تکراری درون فایل‌ها کنار گذاشته شد. گزارش در `data/bank-report.json` است. پروفایل‌های جدا با کلیدهای یکسان نام‌های خود را حفظ کرده‌اند و از داده‌های مشترک استفاده می‌کنند. دسته‌بندی فایل‌های تبدیل‌شده با توجه به نام آن‌ها تخمینی است.

چند نمونهٔ خودرو عبارت‌اند از Pioneer DEH 80PRS، Pioneer CXC3173، JVC RM-RK60، Kenwood RC-406، Kenwood RC-601، Sony RM-X95 و Clarion RCB-177.

ارسال IR به فرستندهٔ داخلی قابل دسترس اندروید نیاز دارد. حسگر مجاورت یا گیرندهٔ تنها کافی نیست. برنامه یادگیری مستقیم از ریموت، فرستندهٔ USB، رادیویی، کنترل مستقل بلوتوث یا کنترل شبکه‌ای ندارد. در ریموت کولرها گاهی هر فرمان کل وضعیت را شامل می‌شود. در این حالت فقط وضعیت‌های موجود در فایل قابل ارسال‌اند. زمان‌بندی و فرکانس روی همهٔ مدل‌ها یکسان نیست. مقادیر اسمی پالس‌ها آزمایش نرم‌افزاری شده‌اند. آزمایش سخت‌افزاری با گوشی و گیرندهٔ فیزیکی انجام نشده است.

## فرمت داده

پروفایل‌های پایه در `app/src/main/assets/devices.json` و بانک افزوده‌شده در `web/packed.js` قرار دارند. نمونهٔ آرایهٔ ورودی در ادامه آمده است.

```json
[
  {"brand":"Samsung","type":"TV","model":"Samsung AA59-00741A","protocol":"samsung","code":3772793023,"label":"Power"},
  {"brand":"Sony","type":"TV","model":"Sony SIRC","protocol":"sony12","code":2704,"label":"Power"},
  {"brand":"LG","type":"TV","model":"LG TV","protocol":"NEC","address":4,"command":8,"label":"Power"}
]
```

کد عددی کامل در قالب کلاسیک، از پرارزش‌ترین بیت خوانده می‌شود. برای اعداد هگز از رشته با پیشوند `0x` استفاده کن. برای داده‌های تجزیه‌شدهٔ Flipper، آدرس و فرمان هر کدام یک عدد مستقل هستند. رشته‌های بایتی Flipper به ترتیب کم‌ارزش‌ترین بایت خوانده می‌شوند. در ساخت برنامه، شناسهٔ `remote` را ثابت نگه دار تا علاقه‌مندی‌های قبلی معتبر بمانند.

نمونهٔ متنی برای قسمت «افزودن» که در هر خط یک فرمان دارد

```text
power = 20DF10EF
plus = NEC 04 02
minus = NEC 04 03
mute = NEC 04 09
```

در حالت دستی مقادیر پروتکل‌ها هگز هستند. RAW از فرکانس هرتز و زمان‌های ده‌دهی برحسب میکروثانیه استفاده می‌کند. در کد Pronto یادگرفته‌شده با پیشوند 0000، بخش شروع و در صورت نبود آن بخش تکرار ارسال می‌شود. پروتکل‌های شناخته‌نشده کنار گذاشته می‌شوند. در فایل فشرده تنها رکوردهای ذخیره‌شده یا فشرده با DEFLATE و بدون رمز، حداکثر ۵۱۲ هزار بایت برای هر ریموت، خوانده می‌شوند. ZIP64 و فایل چندقسمتی پشتیبانی نمی‌شوند. حد ZIP برابر ۹۶ مگابایت و حد فایل JSON برابر ۲۴ مگابایت است. ورود دستی عادی یا ورود پروندهٔ ‎.ir حداکثر ۱۸۰ کلید برای هر مدل دارد. برای پشتیبان HMZ1 سقف هر مدل ۴٬۰۹۶ دکمه و ۱٬۵۰۰٬۰۰۰ نویسه است.

## Source and build

The Android Studio project uses an Activity, a local WebView with a script hash policy, and a narrow JavaScript interface. No INTERNET or broad storage permission is declared. The OS file chooser grants access to the selected document. A modern Android System WebView is required. The minimum Android API is 21 and the target is 34. API level alone does not ensure a sufficiently recent WebView.

The IR database groups controls into searchable remote profiles. The Sony implementation varies the mark width. RC5 and RC6 emit Manchester half-bits and use a toggle bit. Sharp and Denon use paired frames. Mitsubishi defaults to the measured DIVA29 TV profile. Use `mitsubishi33` for the alternative 33 kHz TV family. Panasonic full numbers are 48-bit MSB wire values. An unknown protocol never defaults to NEC.

- Open this directory in Android Studio with JDK 17, Android SDK 34 and Gradle 8.9. The generated offline page is included. The Gradle build uses the Java implementation under `app/src/main/java/ir/hmz/remote`.
- To regenerate the Flipper bank, use Python 3.11+ and run `python3 tools/pack_bank.py`. The inputs in `data/signals.zip` contain the supplied IR files and license. To process an updated archive, pass its path as the first argument. This refreshes `web/packed.js`, the import report and the offline page. The app searches metadata in memory and decompresses button maps on demand. Up to six maps stay cached.
- After changing the base database or files in `web/`, run `python3 tools/bundle.py`. It regenerates `web/db.js` and `app/src/main/assets/index.html`. The latter also works as the browser preview without an Android bridge.
- A standard debug build uses `gradle :app:assembleDebug`. No Gradle wrapper is bundled. Sign distribution builds with your own private key.
- The supplied APK was produced with the SDK-independent packager. It uses `tools/native.py` and `tools/dalvik.py` for the small native bridge, not a Java compiler. The Android Studio Java implementation is kept in parallel. Changes to Java require a Gradle build or a corresponding bridge change in the packager.
- For the SDK-independent build, install Python 3.11+ and the Python package `cryptography`, then run `python3 tools/package_apk.py`. This produces `build/HMZ-Remote-1.2.apk` and keeps the generated private signing key in `~/.hmzremote-key`. The supplied APK's private key is excluded from this source. For updates use a consistent signing key. Export custom remotes before removing an installation signed by a different key.

### Optional conversion of a Flipper archive

The in-app importer is the simplest way to choose a remote. The Python tool can also read a checked-out directory or a ZIP and merge model records into the bundled database. It recognizes actual name, type, protocol, address and command fields as well as raw timings. It keeps stable per-file identifiers and deduplicates entries within each remote.

```sh
python3 tools/flipper_to_json.py Flipper-IRDB --match Car_Multimedia
python3 tools/flipper_to_json.py Flipper-IRDB-main.zip --match Speakers --output build/speakers.json
```

With the default destination, the first command updates the app assets and regenerates the embedded page. An explicit alternate destination writes only the selected JSON. For large archives use a category filter or open the ZIP in the app. No repository clone is required to build the included version.

### Tests

```sh
node tests/ir.test.js
node tests/bank.js
python3 tests/imports.py
python3 tests/apk.py build/HMZ-Remote-1.2.apk
```

Use Node.js 18+ for the tests. The final command is specific to the included SDK-independent packager. `tests/ui.js` is a desktop browser smoke test for an isolated copy of the bundled page. The static APK checks do not replace Android installation or an IR receiver test. See CREDITS.md for sources and licensing.
