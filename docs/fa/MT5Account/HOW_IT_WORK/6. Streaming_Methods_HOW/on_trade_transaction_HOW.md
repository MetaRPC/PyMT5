## on_trade_transaction — چطور کار می‌کند

---

## 📌 مرور کلی

`on_trade_transaction()` یک متد استریم سطح‌پایین برای دریافت **تراکنش‌های معاملاتی اتمیک** به‌صورت بلادرنگ است.

هر تراکنش **یک اقدام معاملاتی مشخص یا گذار وضعیت** را بازتاب می‌دهد، برای مثال:

* ظاهر شدن سفارش
* تغییر وضعیت سفارش
* اجرا
* بستن

برخلاف استریم‌های معاملاتی تجمیع‌شده، این متد برای **حسابرسی، اشکال‌زدایی و بازسازی تاریخچه کامل رویدادها** طراحی شده است.

در این مثال، `on_trade_transaction()` برای **ردیابی چرخه حیات سفارش** استفاده می‌شود و همه وضعیت‌های آن‌ها را بر اساس `order_ticket` ثبت می‌کند.

---

## امضای متد

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

ویژگی‌های کلیدی:

* استریم ناهمگام (`async for`)
* تراکنش‌های معاملاتی اتمیک را برمی‌گرداند
* رویدادها را تجمیع نمی‌کند
* تاریخچه را ذخیره نمی‌کند
* برای تحلیل تفصیلی فرایندهای معاملاتی طراحی شده است

---

## 🧩 مثال کد — ردیاب چرخه حیات سفارش

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> فهرست وضعیت‌ها

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] سفارش #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. وضعیت: {state['state']}, "
                          f"نوع: {state['type']}, "
                          f"قیمت: {state['price']}")

    except KeyboardInterrupt:
        print("\nتوقف ردیاب چرخه حیات...")
        print(f"\n{len(order_states)} سفارش ردیابی شد")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ اشتراک در استریم تراکنش معامله

```python
async for tx_data in account.on_trade_transaction():
```

یک اشتراک در استریم معاملاتی سطح‌پایین ایجاد می‌شود:

* سرور هر تراکنش معاملاتی را ارسال می‌کند
* رویدادها به‌محض وقوع می‌رسند
* استریم داده را تجمیع یا فیلتر نمی‌کند

هر تکرار حلقه **یک رویداد اتمیک** است.

---

### 2️⃣ استخراج تراکنش

```python
tx = tx_data.trade_transaction
```

`trade_transaction` یک اقدام معاملاتی واحد را توصیف می‌کند و شامل موارد زیر است:

* شناسه سفارش (`order_ticket`)
* وضعیت جاری سفارش (`order_state`)
* نوع عملیات
* قیمت و حجم

این کوچک‌ترین واحد تاریخچه معاملاتی است.

---

### 3️⃣ فیلتر تراکنش‌های سفارش

```python
if tx.order_ticket > 0:
```

هر تراکنش معاملاتی به سفارش‌ها مربوط نمی‌شود.

فیلتر امکان موارد زیر را فراهم می‌کند:

* کنار گذاشتن رویدادهای سرویسی و نامرتبط
* تمرکز بر چرخه حیات سفارش
* مخلوط نکردن انواع مختلف موجودیت‌های معاملاتی

---

### 4️⃣ مقداردهی اولیه تاریخچه سفارش

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

در اولین ظاهر شدن `order_ticket`:

* یک رکورد جدید ایجاد می‌شود
* جمع‌آوری تاریخچه وضعیت آغاز می‌شود
* رویدادهای بعدی به‌ترتیب افزوده می‌شوند

---

### 5️⃣ ثبت وضعیت سفارش

```python
order_states[tx.order_ticket].append({...})
```

هر تراکنش به‌عنوان یک گام چرخه حیات ذخیره می‌شود:

* وضعیت سفارش
* نوع عملیات
* پارامترهای معامله

متد `on_trade_transaction()` تاریخچه را ذخیره نمی‌کند — این مسئولیت کاربر است.

---

### 6️⃣ بازسازی چرخه حیات

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

تاریخچه سفارش در هر رویداد جدید به‌طور کامل نمایش داده می‌شود:

* توالی گذارها قابل مشاهده است
* برای تحلیل رفتار سفارش مناسب است
* برای عیب‌یابی و حسابرسی مفید است

این یک تکنیک تشخیصی است، نه یک الگوی اجباری.

---

### 7️⃣ خاتمه استریم

در این مثال، استریم به‌صورت نامحدود اجرا می‌شود:

* خاتمه دستی است (`Ctrl+C`)
* `KeyboardInterrupt` گرفته می‌شود
* اتصال به‌درستی بسته می‌شود

---

## مدل نهایی مسئولیت

**`on_trade_transaction()`**:

* تراکنش‌های معاملاتی اتمیک را تحویل می‌دهد
* هر گام فرایند معاملاتی را بازتاب می‌دهد
* رویدادها را تجمیع یا تفسیر نمی‌کند
* تاریخچه را ذخیره نمی‌کند

**کد کاربر**:

* تراکنش‌ها را گروه‌بندی می‌کند
* چرخه‌های حیات را بازسازی می‌کند
* حسابرسی و تحلیل انجام می‌دهد
* ابزارهای تشخیصی می‌سازد

---

## خلاصه

این مثال الگوی event sourcing در سطح تراکنش را نشان می‌دهد:

**اشتراک → دریافت رویدادهای اتمیک → گروه‌بندی بر اساس موجودیت → بازسازی چرخه حیات**

نکات کلیدی:

* `on_trade_transaction()` رویدادهای معامله اتمیک را تحویل می‌دهد، نه وضعیت تجمیع‌شده
* هر رویداد یک گام واحد در فرایند معاملاتی را نشان می‌دهد
* کد کاربر مسئول موارد زیر است:
  * گروه‌بندی رویدادها (بر اساس `order_ticket`)
  * حفظ ترتیب آن‌ها
  * بازسازی معنای سطح‌بالاتر (چرخه حیات سفارش)

API صرفاً به‌عنوان منبع واقعیت‌ها عمل می‌کند، در حالی که تمام تفسیر، ساختن تاریخچه و تحلیل کاملاً در سمت کاربر باقی می‌ماند.
