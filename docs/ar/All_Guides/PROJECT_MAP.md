# 🗺️ خريطة مشروع PyMT5

> عرض المشروع كاملًا في شجرة مشروحة بروابط. **تشير الروابط إلى الصفحات العامة للأقسام، وليس إلى صفحات الطرائق الفردية**؛ افتح صفحة القسم للوصول إلى تفاصيل طرائقه.

---

## 🧱 الطبقات الثلاث

يتكوّن PyMT5 من ثلاث طبقات مستقلة، ويمكن أن يبدأ كودك من أي مستوى:

| الطبقة | المصدر | الوظيفة | نظرة عامة |
| --- | --- | --- | --- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | أدوات مساعدة فوق Service: تحديد الحجم وفق المخاطر، وتطبيع السعر والحجم، ومساعدات الإزاحة بالنقاط، والإغلاق أو الإلغاء الجماعي. | [نظرة عامة على MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | واجهة Typed بتواقيع واضحة تعيد بيانات Python جاهزة بدل protobuf الخام؛ تستخدمها معظم التطبيقات. | [نظرة عامة على MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC منخفض المستوى: طلبات واستجابات protobuf، والاتصال والجلسات، وإعادة الاتصال والبث. تعتمد عليها الطبقات الأخرى. | [نظرة عامة على MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```text
كودك ← MT5Sugar ← MT5Service ← MT5Account ← gRPC ← بوابة MetaRPC ← محطة MT5
```

---

## 🌳 شجرة المستودع

- **`PyMT5/`** — جذر المستودع (أمثلة ومشروع تجريبي؛ الحزمة القابلة للاستيراد هي `pymt5`).
  - **`src/pymt5/`** — الحزمة التي تستوردها في Python.
    - `mt5_service.py` — مصدر **الطبقة 2** ← [نظرة عامة على MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).
    - `mt5_sugar.py` — مصدر **الطبقة 3** ← [نظرة عامة على MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).
  - **`package/MetaRpcMT5/`** — طبقة gRPC منخفضة المستوى.
    - `mt5_account.py` — مصدر **الطبقة 1** ← [نظرة عامة على MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).
    - **`helpers/`** — `errors.py` ومساعدات الاتصال وإعادة المحاولة.
    - `*_pb2.py` و`*_pb2_grpc.py` — ملفات gRPC وprotobuf المولّدة (تعريف البروتوكول الخام).
  - **`examples/`** — أمثلة قابلة للتشغيل (قائمة مرقّمة) تبدأ من `main.py`.
    - `main.py` — قائمة تفاعلية ومشغّل CLI ← [البدء](GETTING_STARTED.md).
    - **`0_common/`** — أدوات مشتركة (`demo_helpers.py` و`progress_bar.py`) و`settings.json` (بيانات اعتماد MT5)، إضافة إلى مستكشف protobuf (16) ← [دليل مستكشف Protobuf](PROTOBUF_INSPECTOR_GUIDE.md).
    - **`1_lowlevel/`** — الأمثلة `01`–`03` ← [نظرة عامة على MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).
    - **`2_service/`** — الأمثلة `04`–`05` ← [نظرة عامة على MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).
    - **`3_sugar/`** — الأمثلة `06`–`10` ← [نظرة عامة على MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).
    - **`4_orchestrators/`** — الأمثلة `11`–`15` ← [نظرة عامة على الاستراتيجيات](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/).
    - **`5_usercode/`** — المثال `17` ← [دليل بيئة UserCode المعزولة](USERCODE_SANDBOX_GUIDE.md).
  - **`docs/`** — موقع التوثيق هذا.
  - **`tests/`** — اختبارات الوحدة.
  - `mkdocs.yml` — إعدادات الموقع؛ و`.github/workflows/` — التكامل المستمر CI.

---

## 📚 شجرة التوثيق

- **`docs/`**
  - [الرئيسية](../index.md) — صفحة البداية.
  - **`All_Guides/`** — أدلة البدء والمشروع الأول والمسرد والتزامن والبث وENUMs ورموز الإرجاع وغيرها؛ تصفحها من القائمة الجانبية أو [موقع التوثيق](https://metarpc.github.io/PyMT5/).
  - **`MT5Account/`** — توثيق gRPC منخفض المستوى ← [نظرة عامة](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) (توجد صفحات تفصيلية لكل طريقة).
  - **`MT5Service/`** — توثيق الواجهة Typed ← [نظرة عامة](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) (توجد صفحات تفصيلية لكل طريقة).
  - **`MT5Sugar/`** — توثيق واجهة الأدوات المساعدة ← [نظرة عامة](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) (توجد صفحات تفصيلية لكل طريقة).
  - **`Strategies/`** — خمسة أوركسترات ← [نظرة عامة](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) (توجد صفحات تفصيلية لكل استراتيجية).
  - `Guide_Images/` و`styles/` و`javascripts/` و`includes/` — الأصول والسمات.

> تحتوي المجلدات `MT5Account/` و`MT5Service/` و`MT5Sugar/` و`Strategies/` على صفحات للطرائق أو الاستراتيجيات. تعرض هذه الخريطة صفحات النظرة العامة فقط؛ وكل نظرة عامة هي فهرس للصفحات التفصيلية الخاصة بها.

---

## 🎯 أي طبقة تختار؟

- **معظم تطبيقات التداول ← [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/):** يساعد تحديد الحجم وفق المخاطر والتطبيع التلقائي على تجنّب رفض الأسعار خارج النطاق أو الأحجام غير الصالحة.
- **تنفيذ مخصص ← [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/):** استدعاءات Typed عندما تدير بنفسك تحديد الحجم والتطبيع.
- **تحكم على مستوى البروتوكول ← [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/):** هياكل protobuf الخام والبث.
