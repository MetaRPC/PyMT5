## order_calc_margin — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد سطح‌پایین `order_calc_margin()` برای **تخمین اندازه مجاز موقعیت بر اساس ریسک مشخص** استفاده کنید.

مهم: در این مثال **هیچ عملیات معاملاتی انجام نمی‌شود**. متد صرفاً برای محاسبه استفاده می‌شود — مانند یک ماشین‌حساب، نه یک اقدام.

وظیفه اصلی مثال:

> درک اینکه چه حجم موقعیتی می‌تواند بدون فراتر رفتن از ریسک مشخص حساب باز شود.

---

## امضای متد

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

نکات کلیدی:

* این متد ناهمگام است
* معامله باز نمی‌کند
* وجوه را رزرو نمی‌کند
* وضعیت حساب را تغییر نمی‌دهد
* فقط مقدار مارجین محاسبه‌شده را برمی‌گرداند

---

## 🧩 مثال کد — تعیین حجم موقعیت بر اساس ریسک

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """محاسبه حجم موقعیت بر اساس درصد ریسک"""

    # دریافت اطلاعات خلاصه حساب
    summary = await account.account_summary()

    # حداکثر ریسک مجاز به پول
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"تعیین حجم موقعیت بر اساس ریسک برای {symbol}:")
    print(f"  موجودی حساب: ${summary.account_balance:,.2f}")
    print(f"  ریسک: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # بررسی چند حجم ممکن
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'حجم':<10} {'مارجین':<15} {'% موجودی':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # قیمت محاسبه‌شده
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ دریافت موجودی حساب

```python
summary = await account.account_summary()
```

در این مرحله:

* موجودی جاری حساب به‌دست می‌آید
* به‌عنوان مبنای محاسبه ریسک استفاده می‌شود

این داده منبع است و به معامله مرتبط نیست.

---

### 2️⃣ تبدیل ریسک از درصد به پول

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

مثال:

* موجودی = $10,000
* ریسک = 2%
* ریسک مجاز = $200

این **منطق تجاری خالص کاربر** است، نه بخشی از API.

---

### 3️⃣ ساختن معامله فرضی

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

درک این نکته مهم است:

* معامله **باز نمی‌شود**
* پارامترها فقط برای محاسبه استفاده می‌شوند
* `open_price` می‌تواند یک مقدار شرطی باشد

این request یک عملیات *برنامه‌ریزی‌شده* را توصیف می‌کند، نه یک عملیات واقعی.

---

### 4️⃣ محاسبه مارجین موردنیاز

```python
result = await account.order_calc_margin(request)
```

در این مرحله:

* سرور مارجین را محاسبه می‌کند
* تنظیمات حساب، نماد و نوع سفارش در نظر گرفته می‌شوند
* یک عدد واحد برگردانده می‌شود — `result.margin`

در این فرایند هیچ وضعیت حسابی تغییر نمی‌کند.

---

### 5️⃣ مقایسه با ریسک مجاز

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

در اینجا کد کاربر:

* مارجین محاسبه‌شده را با ریسک مجاز مقایسه می‌کند
* تصمیم می‌گیرد که آیا این حجم قابل قبول است

API در این مرحله مشارکت ندارد.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`order_calc_margin()`**:

* محاسبه مارجین را در سمت سرور انجام می‌دهد
* چیزی باز نمی‌کند
* بر حساب اثر نمی‌گذارد

**کد کاربر**:

* ریسک را تعریف می‌کند
* حجم‌ها را انتخاب می‌کند
* نتیجه را تفسیر می‌کند
* تصمیم‌های معاملاتی می‌گیرد

---

## خلاصه

این مثال یک الگوی ایمن و صحیح را نشان می‌دهد:

> **برنامه‌ریزی معامله → محاسبه مارجین → ارزیابی ریسک → تصمیم‌گیری**

متد `order_calc_margin()` دقیقاً برای مرحله برنامه‌ریزی در نظر گرفته شده است و باید **پیش از باز کردن معامله** استفاده شود، نه پس از آن.

این امکان اتخاذ تصمیم‌های آگاهانه را بدون به‌خطر انداختن وضعیت حساب فراهم می‌کند.
