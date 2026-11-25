---
hide:
  - navigation
  - toc
---

# توثيق PyMT5 SDK

> ℹ️ **معرّف الحساب / معرّف الجلسة**: عند الاتصال عبر `Connect` أو `ConnectEx`، ينشئ MetaRPC تلقائيًا معرّف جلسة GUID للمحطة ويعيده في `terminalInstanceGuid`. لا حاجة إلى استدعاء `GetId` أو إرسال ترويسة `id` قبل الاتصال. تستخدم الاستدعاءات اللاحقة، مثل الاشتراكات وطلبات الأوامر، معرّف الجلسة هذا تلقائيًا.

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
