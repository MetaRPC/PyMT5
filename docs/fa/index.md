---
hide:
  - navigation
  - toc
---

# مستندات PyMT5 SDK

> ℹ️ **شناسه حساب / شناسه نشست**: هنگام اتصال از طریق `Connect` / `ConnectEx`، سرویس MetaRPC به‌طور خودکار یک GUID نشست ترمینال تولید می‌کند و آن را در `terminalInstanceGuid` بازمی‌گرداند. پیش از اتصال نیازی به فراخوانی `GetId` یا تأمین هدر `id` نیست. فراخوانی‌های بعدی (مانند اشتراک‌ها یا درخواست‌های سفارش) به‌طور خودکار از این شناسه نشست استفاده می‌کنند.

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
