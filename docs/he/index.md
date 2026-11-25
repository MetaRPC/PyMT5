---
hide:
  - navigation
  - toc
---

# תיעוד PyMT5 SDK

> ℹ️ **Account ID / Session ID**: בעת התחברות דרך `Connect` / `ConnectEx`, MetaRPC מייצר אוטומטית GUID של סשן טרמינל ומחזיר אותו ב-`terminalInstanceGuid`. אין צורך לקרוא ל-`GetId` או לספק כותרת `id` לפני ההתחברות. קריאות הבאות (כגון מנויים או בקשות הוראות) משתמשות במזהה סשן זה אוטומטית.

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
