---
hide:
  - navigation
  - toc
---

# توثيق PyMT5 SDK

> ℹ️ **معرّف الحساب / معرّف الجلسة**: عند الاتصال عبر `Connect` أو `ConnectEx`، ينشئ MetaRPC تلقائيًا معرّف جلسة GUID للمحطة ويعيده في `terminalInstanceGuid`. لا حاجة إلى استدعاء `GetId` أو إرسال ترويسة `id` قبل الاتصال. تستخدم الاستدعاءات اللاحقة، مثل الاشتراكات وطلبات الأوامر، معرّف الجلسة هذا تلقائيًا.

!!! info "استخدم حزمة MT5 SDK مع MetaRPC"

    توفر MetaRPC واجهات API وبنية طرفيات مستضافة للمطورين. تبني العميل على Windows أو macOS أو Linux، وتبقى حسابات الوسيط وقرارات التداول بيدك.

    ابدأ بدليل إعداد واجهة API، أو جرّب ساحة التجربة في المتصفح، أو اربط مسار نسخ الصفقات.

    [إعداد واجهة API والأسعار](https://mrpc.pro/start/api?lang=ar&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [تجربة ساحة API](https://mrpc.pro/api?lang=ar&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [استكشاف نسخ الصفقات](https://mrpc.pro/start/copier?lang=ar&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[اقرأ ملخص حساب MT5 بلغة Python](https://mrpc.pro/sdks/python?lang=ar&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_ar&platform=mt5#request) عبر REST. يحتاج هذا المثال المنفصل إلى طرفية تجريبية متصلة. أبقِ مفتاح API على خادمك.

<details>
<summary>دروس وفيديوهات تجريبية لـ MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ar">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>مثال للقراءة فقط بـ 16 لغة</summary>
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
  <p class="hx-sub">حزمة Python SDK متكاملة لأتمتة التداول عبر MetaTrader 5 باستخدام gRPC وREST؛ اتصل، واستقبل الأسعار اللحظية، ونفّذ الصفقات من أي تطبيق Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">طبقات API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ بروتوكول REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">محطة سحابية</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">بيئة التشغيل</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ابدأ الآن</div>
      <div class="hx-gcTitle">بدء سريع</div>
      <p class="hx-gcDesc">أنشئ مشروعك الأول من الصفر خلال 10 دقائق: اتصل، واقرأ الرصيد، ونفّذ صفقة.</p>
      <div class="hx-gcCount">10 دقائق · تطبيق عملي</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">تعلّم</div>
      <div class="hx-gcTitle">البدء</div>
      <p class="hx-gcDesc">هل هذه زيارتك الأولى؟ ابدأ بالإعداد والتهيئة والتعرّف إلى بنية SDK.</p>
      <div class="hx-gcCount">الإعداد · نظرة عامة</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">البنية</div>
      <div class="hx-gcTitle">خريطة المشروع</div>
      <p class="hx-gcDesc">نظرة عامة على البنية: كيف تتكامل الطبقات منخفضة المستوى والمتوسطة والعالية.</p>
      <div class="hx-gcCount">الهيكل · الطبقات</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">المنظومة</div>
      <div class="hx-gcTitle">ناسخ الصفقات</div>
      <p class="hx-gcDesc">كرّر استراتيجية عبر حسابات متعددة؛ تعرّف إلى تكامل PyMT5 مع PyCopier (رئيسي ← تابعون).</p>
      <div class="hx-gcCount">النسخ · رئيسي ← تابعون</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · منخفض المستوى</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">طبقة gRPC وprotobuf مباشرة، تمنحك تحكمًا كاملًا في كل طلب واستجابة.</p>
      <div class="hx-gcCount">gRPC مباشر · تحكم كامل</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · متوسط المستوى</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">غلاف واضح فوق MT5Account، مع أنواع Python أصلية وطرائق مساعدة.</p>
      <div class="hx-gcCount">رمز أقل بنسبة 30–50٪</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">مرجع · عالي المستوى</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">عمليات مختصرة في سطر واحد، وتحديد حجم الصفقة وفق المخاطر، وإعدادات افتراضية ذكية لبناء الاستراتيجيات بسرعة.</p>
      <div class="hx-gcCount">استدعاءات مختصرة · حجم وفق المخاطر</div>
    </div>
  </a>

</div>

</div>
