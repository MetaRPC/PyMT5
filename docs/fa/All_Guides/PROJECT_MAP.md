# 🗺️ نقشه پروژه PyMT5

> کل پروژه به‌صورت یک درخت حاشیه‌نویسی‌شده، با لینک‌ها. **لینک‌ها به *مرور کلی* بخش‌ها اشاره می‌کنند، هرگز به صفحات متد تکی** — یک مرور کلی را باز کنید تا به متدهایش فرو بروید.

---

## 🧱 سه لایه

PyMT5 در سه لایه جداشده ساخته شده است. کد شما می‌تواند در هر سطحی وارد شود.

| لایه | منبع | چه می‌کند | مرور کلی |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | راحتی روی Service: اندازه‌گیری مبتنی بر ریسک، نرمال‌سازی قیمت/حجم، کمک‌کننده‌های point-offset، بستن/لغو دسته‌ای. | [مرور کلی MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | facade typed: امضاهای تمیز که داده پایتونی آماده بازمی‌گردانند (بدون proto خام). آنچه بیشتر کدها استفاده می‌کنند. | [مرور کلی MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC سطح‌پایین: درخواست/پاسخ proto، اتصال/نشست، اتصال مجدد خودکار، استریم. همه‌چیز دیگر روی آن ساخته می‌شود. | [مرور کلی MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → ترمینال MT5
```

---

## 🌳 درخت مخزن

- **`PyMT5/`** — ریشه مخزن (پروژه نمونه/دمو؛ خود SDK همان پکیج قابل‌import یعنی `pymt5` است)
  - **`src/pymt5/`** — پکیجی که `import` می‌کنید
    - `mt5_service.py` — منبع **لایه 2** → [مرور کلی MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — منبع **لایه 3** → [مرور کلی MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — لایه gRPC سطح‌پایین
    - `mt5_account.py` — منبع **لایه 1** → [مرور کلی MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`، کمک‌کننده‌های اتصال و retry
    - `*_pb2.py` / `*_pb2_grpc.py` — استاب‌های تولیدشده gRPC / protobuf (قرارداد خام)
  - **`examples/`** — دموهای قابل‌اجرا (منوی شماره‌دار)، که از `main.py` راه‌اندازی می‌شوند
    - `main.py` — منوی تعاملی / اجراکننده CLI → [آغاز به کار](GETTING_STARTED.md)
    - **`0_common/`** — کمک‌کننده‌های مشترک (`demo_helpers.py`، `progress_bar.py`) + `settings.json` (اعتبارنامه‌های MT5 شما) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [مرور کلی MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [مرور کلی MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [مرور کلی MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [مرور کلی Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — این سایت مستندات (نقشه زیر را ببینید)
  - **`tests/`** — تست‌های واحد
  - `mkdocs.yml` — پیکربندی سایت مستندات · `.github/workflows/` — CI

---

## 📚 درخت مستندات

- **`docs/`**
  - [خانه](../index.md) — صفحه فرود
  - **`All_Guides/`** — راهنماها (آغاز به کار، اولین پروژه شما، واژه‌نامه، Sync در برابر Async، استریم gRPC، ENUMها، کدهای بازگشتی، …)؛ آن‌ها را در ناوبری سمت چپ یا در [سایت مستندات](https://metarpc.github.io/PyMT5/) مرور کنید
  - **`MT5Account/`** — مستندات gRPC سطح‌پایین → [مرور کلی](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(صفحات به‌ازای هر متد در داخل)*
  - **`MT5Service/`** — مستندات facade typed → [مرور کلی](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(صفحات به‌ازای هر متد در داخل)*
  - **`MT5Sugar/`** — مستندات API راحتی → [مرور کلی](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(صفحات به‌ازای هر متد در داخل)*
  - **`Strategies/`** — پنج orchestrator → [مرور کلی](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(صفحات به‌ازای هر استراتژی در داخل)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — دارایی‌ها و تم

> پوشه‌های `MT5Account/`، `MT5Service/`، `MT5Sugar/` و `Strategies/` صفحات به‌ازای هر متد / هر استراتژی را نگه می‌دارند. طبق طراحی، این نقشه فقط به **مرور کلی** آن‌ها لینک می‌دهد — هر مرور کلی نمایه‌ای به درون صفحات جزئیات خودش است.

---

## 🎯 کدام لایه را باید استفاده کنید؟

- **بیشتر برنامه‌های معاملاتی → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** اندازه‌گیری ریسک و نرمال‌سازی خودکار از شما در برابر رد شدن‌های off-quote و حجم‌نامعتبر محافظت می‌کنند.
- **اجرای سفارشی → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** فراخوانی‌های typed وقتی اندازه‌گیری/نرمال‌سازی خودتان را مدیریت می‌کنید.
- **کنترل در سطح پروتکل → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** ساختارها و استریم‌های proto خام.
