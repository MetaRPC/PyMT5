# آغاز به کار با PyMT5

> **راه‌اندازی و مرور کلی سریع** - خودکارسازی معاملات خود را با PyMT5 (پایتون برای MetaTrader 5) در چند دقیقه آغاز کنید.

---

## 🎯 PyMT5 چیست؟

**PyMT5** یک کتابخانه کلاینت پایتون صنعتی و type-safe برای تعامل با ترمینال‌های **MetaTrader 5** از طریق **gRPC** پرکارایی است. این کتابخانه رپرهای پیچیده C++ DLL را حذف می‌کند و معامله برنامه‌نویسی‌شده مستقیم و قابل‌اعتماد ارائه می‌دهد.

این کتابخانه در **سه لایه** سازمان یافته است که می‌توانید آزادانه با هم ترکیب کنید:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC خام، protobuf ورودی/خروجی، کنترل کامل.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — اشیاء typed، آرگومان‌های ساده.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — کمک‌کننده‌های تک‌خطی.

برای درک نحوه کنار هم قرار گرفتن آن‌ها، [نقشه پروژه](PROJECT_MAP.md) را ببینید.

### 🌟 مزایای کلیدی

-  **توان عملیاتی بالا**: استریم بومی gRPC برای تیک‌های قیمت زیر یک میلی‌ثانیه و اجرای معامله.
-  **معماری سه‌لایه**: gRPC سطح‌پایین (`MT5Account`)، متدهای رپر typed (`MT5Service`) و راحتی سطح‌بالا (`MT5Sugar`).
-  **اتصال مقاوم**: اتصال مجدد خودکار، exponential backoff و ترمیم شفاف کانال.
-  **پوشش کامل**: کل API ترمینال MT5 — حساب، داده بازار، معامله و استریم بلادرنگ — در سه لایه.

---

## 📦 نصب و دانلودها

دو راه برای استفاده از PyMT5 — **پروژه آماده ما** را بردارید، یا **فقط استاب‌های protobuf** را بردارید و کلاینت خود را بسازید.

### 1 · پروژه ما را بردارید (توصیه‌شده)

چیز کاملی که ساختیم: سه لایه (`MT5Sugar` / `MT5Service` / `MT5Account`)، رپرهای typed و استاب‌های تولیدشده — همه به هم متصل. این SDK سه‌لایه **همراه با مخزن** ارائه می‌شود، پس آن را کلون کنید و کلاینت سطح‌پایین را از `package/` نصب کنید:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # نصب MetaRpcMT5 (MT5Account + استاب‌های protobuf)
python examples/read_account.py     # اولین اجرای فقط‌خواندنی
```

این به شما `MT5Account` (سطح‌پایین) را از پکیج نصب‌شده `MetaRpcMT5` می‌دهد، **به‌علاوه** `MT5Service` و `MT5Sugar` (لایه‌های میانی/بالا در `src/pymt5/`) و `examples/` قابل‌اجرا.

> 🎓 **تازه‌وارد هستید؟ با مخزن کامل شروع کنید (همان `git clone` بالا).** این بهترین راه ورود است: هر **سه لایه** را کنار هم دریافت می‌کنید (`MT5Account` → `MT5Service` → `MT5Sugar`) و **نمونه‌های آماده‌ای که روی هرکدام نوشته شده‌اند** که می‌توانید اجرا و مطالعه کنید. ابتدا SDK را این‌گونه بیاموزید — تنها زمانی که راحت شدید باید ساخت نسخه خودتان از protoهای خام را در نظر بگیرید (گزینه ۲ در زیر).

> هر دو شیوه import کار می‌کنند: `from MetaRpcMT5 import MT5Account` و `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · فقط protoها را بردارید و خودتان بسازید (gRPC خام)

**برای استفاده پیشرفته — پس از آنکه SDK را شناختید.** از لایه‌های ما صرف‌نظر کنید و مستقیماً از استاب‌های تولیدشده با gateway صحبت کنید. استاب‌ها در پوشه **`package/MetaRpcMT5/`** ارائه می‌شوند (`mt5_term_api_*_pb2.py`، `*_pb2_grpc.py` و کمک‌کننده‌ها).

**فقط پوشه `package/` را دانلود کنید** (نه کل مخزن) — برای مثال:

```bash
# A) سریع‌ترین — فقط زیرپوشه را بگیرید (بدون تاریخچه git)
npx degit MetaRPC/PyMT5/package package

# B) git خالص — sparse-checkout فقط package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

سپس runtime gRPC + protobuf را در کنار آن نصب کنید:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

منابع خام **`.proto`** (برای تولید مجدد استاب‌ها برای زبان یا نسخه دیگر) در **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos* قرار دارند.

> ⚠️ **استاب‌ها مستقل نیستند — کل پوشه `package/MetaRpcMT5/` را بردارید، نه فایل‌های تکی.** هر `*_pb2.py` خواهرها و زیرپوشه `helpers/` خود را cross-import می‌کند. این مسیر به شما **gRPC خام بدون SDK سه‌لایه** می‌دهد — [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) را ببینید.

---

## 🔑 کلید API و احراز هویت

اتصال به نقاط پایانی تولیدی MetaRPC (`mt5.mrpc.pro:443`) نیازمند یک کلید API است:

1. **ثبت‌نام**: یک حساب رایگان در [https://mrpc.pro/signup](https://mrpc.pro/signup) بسازید.
2. **تولید کلید API**: در داشبورد پورتال MetaRPC خود در [https://mrpc.pro/my](https://mrpc.pro/my)، به **API Keys** بروید تا توکن API شخصی خود را تولید و کپی کنید.
3. **پیکربندی اتصال**: کلید API / توکن خود را به همراه آدرس سرور (`mt5.mrpc.pro:443`) در تنظیمات اتصال خود ارسال کنید — یا به‌جای hard-code کردن آن، متغیر محیطی `MRPC_API_KEY` را تنظیم کنید.

> 💡 **`TRIAL` / بدون کلید.** هنوز حسابی ندارید؟ مقدار تحت‌اللفظی `TRIAL` را به‌عنوان کلید ارسال کنید تا برای نگاه اول متصل شوید. کلید خودتان — رایگان از ثبت‌نام — برای استفاده عادی است.

همچنین به یک حساب **demo** از MT5 نیاز دارید (login / password / server، مثلاً `MetaQuotes-Demo`) — برای ساخت یکی [MT5 برای مبتدیان](MT5_For_Beginners.md) را ببینید (یک کلیک به قیمت ۱ دلار، یا رایگان از طریق ترمینال MT5).

### 🆔 شناسه نشست خودکار است

شما هرگز `GetId` را فراخوانی نمی‌کنید یا هدر `id` تأمین نمی‌کنید. هنگام `Connect` / `ConnectEx` سرور یک GUID نشست ترمینال (`terminalInstanceGuid`) تولید می‌کند و SDK آن را — در کنار `APIKey` شما — به‌طور خودکار به هر درخواست و استریم بعدی پیوست می‌کند.

---

## 🔌 اتصال و خواندن حساب

کلاینت سطح‌پایین تنها چیزی است که برای اتصال و خواندن نیاز دارید:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"موجودی: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 اولین معامله (demo)

حساب را در **Sugar** بپیچید تا روی حساب demo خود معامله تک‌خطی انجام دهید:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # موقعیت دمو کوچک
print("باز شد #", ticket)
await sugar.close_position(ticket)
```

کمک‌کننده‌های معامله هنگام رد شدن از سوی کارگزار استثنا پرتاب می‌کنند — آن‌ها را در `try/except` بپیچید. [کدهای بازگشتی و مدل error](RETURN_CODES_REFERENCE.md) را ببینید.

---

## 🪜 رفتن به یک لایه پایین‌تر

Sugar روی Service را می‌پیچد و Service روی Account را — هرگاه به چیزی نیاز داشتید که لایه بالاتر در دسترس نمی‌گذارد، به یک لایه پایین‌تر دست ببرید:

```python
service = sugar.service          # MT5Service — اشیاء typed
account = service.get_account()  # MT5Account — protobuf خام

quote = await service.get_symbol_tick("EURUSD")   # تیک typed → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # protobuf خام *Data
```

---

## 🗺️ نقشه راه مستندات

برای بیشترین بهره‌برداری از PyMT5، این ترتیب مطالعه پیشنهادی را دنبال کنید:

1.  **[اولین پروژه شما](Your_First_Project.md)** - یک پروژه کارآمد را در ۱۰ دقیقه بسازید و اجرا کنید.
2.  **[نقشه پروژه](PROJECT_MAP.md)** - ۳ لایه معماری و جریان تعامل را درک کنید.
3.  **[واژه‌نامه](GLOSSARY.md)** - اصطلاحات ضروری MetaTrader 5 و معاملات الگوریتمی.
4.  **[MT5 برای مبتدیان](MT5_For_Beginners.md)** - راهنمای گام‌به‌گام راه‌اندازی ترمینال و حساب demo.
5.  **[استریم gRPC](GRPC_STREAM_MANAGEMENT.md)** - اشتراک در تیک‌ها، معاملات، DOM و به‌روزرسانی موقعیت‌ها.
6.  **[کدهای بازگشتی](RETURN_CODES_REFERENCE.md)** - مرجع کامل کدهای بازگشتی کارگزار و gateway.
7.  **[اکوسیستم SDK](SDK_Ecosystem.md)** - چگونه PyMT5 با **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) جفت می‌شود تا معاملات را در چندین حساب بازتاب دهد.
