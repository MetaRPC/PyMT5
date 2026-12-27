---
hide:
  - navigation
  - toc
---

# مستندات PyMT5 SDK

> ℹ️ **شناسه حساب / شناسه نشست**: هنگام اتصال از طریق `Connect` / `ConnectEx`، سرویس MetaRPC به‌طور خودکار یک GUID نشست ترمینال تولید می‌کند و آن را در `terminalInstanceGuid` بازمی‌گرداند. پیش از اتصال نیازی به فراخوانی `GetId` یا تأمین هدر `id` نیست. فراخوانی‌های بعدی (مانند اشتراک‌ها یا درخواست‌های سفارش) به‌طور خودکار از این شناسه نشست استفاده می‌کنند.

!!! info "SDK ‏MT5 را همراه MetaRPC به کار ببرید"

    MetaRPC برای توسعه‌دهندگان API و زیرساخت ترمینال میزبانی‌شده فراهم می‌کند. کلاینت را روی Windows، macOS یا Linux می‌سازید؛ حساب‌های کارگزار و تصمیم‌های معاملاتی نزد شما می‌ماند.

    از راهنمای راه‌اندازی API شروع کنید، زمین بازی را در مرورگر امتحان کنید، یا جریان کپی معاملات را وصل کنید.

    [راه‌اندازی API و قیمت‌ها](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [امتحان زمین بازی API](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [دیدن کپی معاملات](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[خواندن خلاصه حساب MT5 با Python](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) از راه REST. این نمونه جدا به یک ترمینال دموی متصل نیاز دارد. کلید API را روی سرور خودتان نگه دارید.

<details>
<summary>آموزش‌ها و ویدئوهای نمایشی MT5 — ویدئوهای انگلیسی</summary>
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
<summary>نمونه فقط‌خواندنی به ۱۶ زبان</summary>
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
  <p class="hx-sub">یک Python SDK کامل برای خودکارسازی معاملات MetaTrader 5 از طریق gRPC &amp; REST — متصل شوید، تیک‌های زنده را استریم کنید و از هر برنامه پایتونی معامله انجام دهید.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">لایه API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ پروتکل REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">ترمینال ابری</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">محیط اجرا</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">شروع کنید</div>
      <div class="hx-gcTitle">شروع سریع</div>
      <p class="hx-gcDesc">اولین پروژه شما از صفر در ۱۰ دقیقه. متصل شوید، موجودی خود را بخوانید، یک معامله انجام دهید.</p>
      <div class="hx-gcCount">۱۰ دقیقه · عملی</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">یاد بگیرید</div>
      <div class="hx-gcTitle">آغاز به کار</div>
      <p class="hx-gcDesc">تازه‌وارد هستید؟ با راه‌اندازی، پیکربندی و یک مرور کلی از نحوه سازمان‌دهی SDK شروع کنید.</p>
      <div class="hx-gcCount">راه‌اندازی · مرور کلی</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">معماری</div>
      <div class="hx-gcTitle">نقشه پروژه</div>
      <p class="hx-gcDesc">مرور کلی معماری — چگونه لایه‌های سطح‌پایین، میان‌رده و sugar کنار هم قرار می‌گیرند.</p>
      <div class="hx-gcCount">ساختار · لایه‌ها</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">اکوسیستم</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">یک استراتژی را در چندین حساب بازتاب دهید — چگونه PyMT5 با PyCopier جفت می‌شود (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · سطح‌پایین</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">لایه مستقیم gRPC / protobuf. حداکثر کنترل روی هر درخواست و پاسخ.</p>
      <div class="hx-gcCount">gRPC خام · کنترل کامل</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · میان‌رده</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">رپری تمیز روی MT5Account با انواع بومی پایتون و متدهای راحت.</p>
      <div class="hx-gcCount">۳۰ تا ۵۰٪ کد کمتر</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · سطح‌بالا</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">عملیات تک‌خطی، اندازه‌گیری مبتنی بر ریسک و پیش‌فرض‌های هوشمند برای استراتژی‌های سریع.</p>
      <div class="hx-gcCount">تک‌خطی‌ها · اندازه‌گیری ریسک</div>
    </div>
  </a>

</div>

</div>
