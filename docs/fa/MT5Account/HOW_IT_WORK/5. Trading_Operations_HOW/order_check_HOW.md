## order_check — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد سطح‌پایین `order_check()` برای **بررسی قابلیت اجرای درخواست معامله** پیش از ارسال واقعی آن به سرور استفاده کنید.

این متد در مرحله *اعتبارسنجی پیش از معامله* استفاده می‌شود و به یک پرسش کلیدی پاسخ می‌دهد:

> «آیا سرور چنین معامله‌ای را هم‌اکنون تحت شرایط جاری می‌پذیرد؟»

مهم: `order_check()` **معامله باز نمی‌کند** و **وضعیت حساب را تغییر نمی‌دهد**. این متد صرفاً برای بررسی استفاده می‌شود.

---

## امضای متد

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

نکات کلیدی:

* این متد ناهمگام است
* یک درخواست معامله تقریباً کامل را می‌پذیرد
* اعتبارسنجی را در سمت سرور انجام می‌دهد
* سفارش ایجاد نمی‌کند و وجوه را رزرو نمی‌کند

---

## 🧩 مثال کد — بررسی چند حجم

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("بررسی حجم‌ها برای EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"مارجین: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"آزاد: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ پیمایش حجم‌های بالقوه

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

در اینجا کد کاربر:

* اندازه‌های ممکن موقعیت را تعریف می‌کند
* از پیش نمی‌داند کدام‌یک قابل قبول هستند
* از `order_check()` به‌عنوان ابزار بررسی استفاده می‌کند

---

### 2️⃣ ساختن درخواست معامله

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

مهم:

* ساختار درخواست با یک سفارش واقعی مطابقت دارد
* همه پارامترهای بحرانی تنظیم می‌شوند
* این یک معامله *برنامه‌ریزی‌شده* است، نه واقعی

---

### 3️⃣ اعتبارسنجی سفارش در سمت سرور

```python
result = await account.order_check(request)
```

در این مرحله سرور موارد زیر را بررسی می‌کند:

* صحت پارامترها
* کفایت وجوه
* محدودیت‌های معاملاتی کارگزار
* شرایط جاری بازار
* امکان اجرا (filling، deviation)

هیچ تغییری در وضعیت حساب رخ نمی‌دهد.

---

### 4️⃣ تحلیل نتیجه اعتبارسنجی

```python
result.mql_trade_check_result.returned_code
```

تفسیر:

* `0` — سفارش قابل اجرا است
* مقدار غیرصفر — سفارش رد خواهد شد

علاوه بر آن برگردانده می‌شود:

* مارجین محاسبه‌شده
* مارجین آزاد پس از معامله
* توضیح متنی درباره دلیل رد

---

### 5️⃣ شناسایی بازه حجم قابل قبول

با پیمایش حجم‌ها، کد کاربر:

* حداکثر حجم قابل قبول را می‌یابد
* می‌بیند رد شدن از کجا آغاز می‌شود
* دلیل دقیق محدودیت را به‌دست می‌آورد

این آخرین مرحله پیش از معامله واقعی است.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`order_check()`**:

* درخواست معامله را روی سرور اعتبارسنجی می‌کند
* نتیجه فنی اعتبارسنجی را برمی‌گرداند
* تصمیم معاملاتی نمی‌گیرد

**کد کاربر**:

* پارامترهای معامله را می‌سازد
* حجم‌ها را پیمایش می‌کند
* نتیجه را تفسیر می‌کند
* تصمیم می‌گیرد که آیا سفارش ارسال شود

---

## خلاصه

این مثال آخرین گام ایمن پیش از معامله را نشان می‌دهد:

> **بررسی قابلیت اجرا → تحلیل نتیجه → تصمیم‌گیری**

متد `order_check()` برای اعتبارسنجی سخت‌گیرانه پیش از معامله طراحی شده است و باید **پیش از `order_send()`** استفاده شود، به‌ویژه هنگام انتخاب پویای حجم و در معاملات خودکار.
