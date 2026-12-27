---
hide:
  - navigation
  - toc
---

# PyMT5 SDK دستاویزات

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` کے ذریعے جُڑتے وقت، MetaRPC خودکار طور پر ایک ٹرمینل سیشن GUID بناتا ہے اور اسے `terminalInstanceGuid` میں واپس کرتا ہے۔ جُڑنے سے پہلے `GetId` کال کرنے یا `id` ہیڈر دینے کی ضرورت نہیں۔ بعد کی کالیں (جیسے سبسکرپشنز یا آرڈر درخواستیں) خودکار طور پر یہ سیشن ID استعمال کرتی ہیں۔

!!! info "MT5 SDK کو MetaRPC کے ساتھ استعمال کریں"

    MetaRPC ڈویلپرز کے لیے API اور ہوسٹڈ ٹرمینل انفراسٹرکچر دیتا ہے۔ کلائنٹ آپ Windows، macOS یا Linux پر بناتے ہیں؛ بروکر اکاؤنٹ اور ٹریڈنگ فیصلے آپ کے پاس رہتے ہیں۔

    API سیٹ اپ گائیڈ سے شروع کریں، براؤزر میں پلے گراؤنڈ آزمائیں، یا ٹریڈ کاپی کرنے کا بہاؤ جوڑیں۔

    [API سیٹ اپ اور قیمتیں](https://mrpc.pro/start/api?lang=ur&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API پلے گراؤنڈ آزمائیں](https://mrpc.pro/api?lang=ur&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ٹریڈ کاپی دیکھیں](https://mrpc.pro/start/copier?lang=ur&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python میں MT5 اکاؤنٹ خلاصہ پڑھیں](https://mrpc.pro/sdks/python?lang=ur&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_ur&platform=mt5#request) REST کے ذریعے۔ اس الگ مثال کے لیے جڑا ہوا ڈیمو ٹرمینل چاہیے۔ API کلید اپنے سرور پر رکھیں۔

<details>
<summary>MT5 ٹیوٹوریلز اور ڈیمو ویڈیوز</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ur">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>16 زبانوں میں صرف پڑھنے کی مثال</summary>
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
      <div class="hx-gcTitle">شروعات</div>
      <p class="hx-gcDesc">یہاں نئے ہیں؟ سیٹ اپ، کنفیگریشن اور SDK کی ساخت کے جائزے سے شروع کریں۔</p>
      <div class="hx-gcCount">سیٹ اپ · جائزہ</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">آرکیٹیکچر</div>
      <div class="hx-gcTitle">پروجیکٹ کا نقشہ</div>
      <p class="hx-gcDesc">آرکیٹیکچر کا جائزہ — کم، درمیانی اور sugar پرتیں کیسے مل کر کام کرتی ہیں۔</p>
      <div class="hx-gcCount">ساخت · پرتیں</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ایکو سسٹم</div>
      <div class="hx-gcTitle">ٹریڈ کاپیئر</div>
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
