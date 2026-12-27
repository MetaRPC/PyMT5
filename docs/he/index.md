---
hide:
  - navigation
  - toc
---

# תיעוד PyMT5 SDK

> ℹ️ **Account ID / Session ID**: בעת התחברות דרך `Connect` / `ConnectEx`, MetaRPC מייצר אוטומטית GUID של סשן טרמינל ומחזיר אותו ב-`terminalInstanceGuid`. אין צורך לקרוא ל-`GetId` או לספק כותרת `id` לפני ההתחברות. קריאות הבאות (כגון מנויים או בקשות הוראות) משתמשות במזהה סשן זה אוטומטית.

!!! info "השתמשו ב-SDK של MT5 יחד עם MetaRPC"

    MetaRPC מספקת למפתחים ממשקי API ותשתית מסופים מתארחת. את הלקוח בונים ב-Windows, ב-macOS או ב-Linux; חשבונות הברוקר והחלטות המסחר נשארים אצלכם.

    התחילו במדריך הגדרת ה-API, נסו את מגרש המשחקים בדפדפן, או חברו תהליך העתקת עסקאות.

    [הגדרת API ומחירים](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [נסו את מגרש ה-API](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ראו העתקת עסקאות](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[קריאת סיכום חשבון MT5 ב-Python](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) דרך REST. הדוגמה הנפרדת הזו צריכה מסוף דמו מחובר. שמרו את מפתח ה-API בשרת שלכם.

<details>
<summary>מדריכים וסרטוני הדגמה של MT5 — סרטונים באנגלית</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>דוגמה לקריאה בלבד ב-16 שפות</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">ערכת Python SDK מלאה לאוטומציה של מסחר ב-MetaTrader 5 דרך gRPC &amp; REST — התחברו, הזרימו טיקים חיים ובצעו עסקאות מכל אפליקציית Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">שכבות API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ פרוטוקול REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">טרמינל ענן</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">סביבת ריצה</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">להתחיל</div>
      <div class="hx-gcTitle">התחלה מהירה</div>
      <p class="hx-gcDesc">הפרויקט הראשון שלכם מאפס ב-10 דקות. התחברו, קראו את היתרה, בצעו עסקה.</p>
      <div class="hx-gcCount">10 דק׳ · מעשי</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ללמוד</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">חדשים כאן? התחילו בהתקנה, הגדרה וסקירה של מבנה ה-SDK.</p>
      <div class="hx-gcCount">התקנה · סקירה</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ארכיטקטורה</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">סקירת ארכיטקטורה — כיצד משתלבות השכבות הנמוכה, הביניים וה-sugar.</p>
      <div class="hx-gcCount">מבנה · שכבות</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">אקוסיסטם</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">שקפו אסטרטגיה בין חשבונות — כיצד PyMT5 משתלב עם PyCopier ‏(master → followers).</p>
      <div class="hx-gcCount">מעתיק · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">עיון · רמה נמוכה</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">שכבת gRPC / protobuf ישירה. שליטה מרבית על כל בקשה ותגובה.</p>
      <div class="hx-gcCount">gRPC גולמי · שליטה מלאה</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">עיון · רמת ביניים</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">עטיפה נקייה מעל MT5Account עם טיפוסי Python מקומיים ושיטות נוחות.</p>
      <div class="hx-gcCount">‏30–50% פחות קוד</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">עיון · רמה גבוהה</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">פעולות בשורה אחת, קביעת גודל לפי סיכון וברירות מחדל חכמות.</p>
      <div class="hx-gcCount">שורה אחת · לפי סיכון</div>
    </div>
  </a>

</div>

</div>
