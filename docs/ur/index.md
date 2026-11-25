---
hide:
  - navigation
  - toc
---

# PyMT5 SDK دستاویزات

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` کے ذریعے جُڑتے وقت، MetaRPC خودکار طور پر ایک ٹرمینل سیشن GUID بناتا ہے اور اسے `terminalInstanceGuid` میں واپس کرتا ہے۔ جُڑنے سے پہلے `GetId` کال کرنے یا `id` ہیڈر دینے کی ضرورت نہیں۔ بعد کی کالیں (جیسے سبسکرپشنز یا آرڈر درخواستیں) خودکار طور پر یہ سیشن ID استعمال کرتی ہیں۔

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST کے ذریعے MetaTrader 5 ٹریڈنگ آٹومیشن کے لیے مکمل Python SDK — کسی بھی Python ایپلیکیشن سے جُڑیں، لائیو ٹِکس اسٹریم کریں اور ٹریڈ انجام دیں۔</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API پرتیں</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST پروٹوکول</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">کلاؤڈ ٹرمینل</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">رن ٹائم</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">شروع کریں</div>
      <div class="hx-gcTitle">فوری آغاز</div>
      <p class="hx-gcDesc">صفر سے اپنا پہلا پروجیکٹ 10 منٹ میں۔ جُڑیں، بیلنس پڑھیں، ٹریڈ لگائیں۔</p>
      <div class="hx-gcCount">10 منٹ · عملی</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">سیکھیں</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">یہاں نئے ہیں؟ سیٹ اپ، کنفیگریشن اور SDK کی ساخت کے جائزے سے شروع کریں۔</p>
      <div class="hx-gcCount">سیٹ اپ · جائزہ</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">آرکیٹیکچر</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">آرکیٹیکچر کا جائزہ — کم، درمیانی اور sugar پرتیں کیسے مل کر کام کرتی ہیں۔</p>
      <div class="hx-gcCount">ساخت · پرتیں</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ایکو سسٹم</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">حکمتِ عملی کو اکاؤنٹس کے درمیان مِرر کریں — PyMT5، PyCopier کے ساتھ کیسے جُڑتا ہے (master → followers)۔</p>
      <div class="hx-gcCount">کاپیئر · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">حوالہ · نچلی سطح</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">براہِ راست gRPC / protobuf پرت۔ ہر درخواست اور جواب پر زیادہ سے زیادہ کنٹرول۔</p>
      <div class="hx-gcCount">خام gRPC · مکمل کنٹرول</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">حوالہ · درمیانی سطح</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account پر صاف ریپر، نیٹو Python اقسام اور آسان طریقوں کے ساتھ۔</p>
      <div class="hx-gcCount">30–50% کم کوڈ</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">حوالہ · اعلیٰ سطح</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ایک سطری آپریشنز، رسک کی بنیاد پر سائزنگ اور ذہین ڈیفالٹس۔</p>
      <div class="hx-gcCount">ایک سطر · رسک کی بنیاد پر</div>
    </div>
  </a>

</div>

</div>
