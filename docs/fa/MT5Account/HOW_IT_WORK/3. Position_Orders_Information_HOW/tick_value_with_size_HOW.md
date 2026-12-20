## tick_value_with_size — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `tick_value_with_size()` برای دریافت **ارزش tick و اندازه tick یک ابزار معاملاتی** استفاده کنید و از این داده برای **محاسبه فاصله مجاز Stop Loss** برای یک زیان بیشینه مشخص بهره ببرید.

این متد به‌عنوان منبع پارامترهای بازار ابزار معاملاتی استفاده می‌شود، در حالی که تمام محاسبات ریسک در سمت کد کاربر انجام می‌شوند.

---

## امضای متد

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* یک فهرست از نمادها را می‌پذیرد (حتی اگر فقط یکی لازم باشد)
* پارامترهای ارزش tick و اندازه tick را برمی‌گرداند
* هیچ محاسبه ریسک یا SL انجام نمی‌دهد

---

## 🧩 مثال کد — محاسبه فاصله Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """محاسبه حداکثر فاصله SL برای زیان بیشینه مشخص"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} یافت نشد")

    info = data.symbol_tick_size_infos[0]

    # محاسبه pipهای مجاز
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nمحاسبه Stop Loss برای {symbol}:")
    print(f"  حجم: {lots} lots")
    print(f"  حداکثر زیان: ${max_loss:.2f}")
    print(f"  سود به ازای هر pip: ${profit_per_pip:.2f}")
    print(f"  حداکثر فاصله SL: {max_pips:.1f} pips")

    return max_pips
```

این مثال یک محاسبه کامل پارامتر Stop Loss در سطح کاربر را بر اساس داده‌های بازار نشان می‌دهد.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ دریافت پارامترهای tick ابزار معاملاتی

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

در این مرحله:

* یک درخواست ناهمگام انجام می‌شود
* سرور پارامترهای ابزار معاملاتی را برمی‌گرداند
* داده به‌صورت یک فهرست `symbol_tick_size_infos` می‌رسد

این متد نمی‌داند این مقادیر چگونه استفاده خواهند شد.

---

### 2️⃣ بررسی در دسترس بودن داده نماد

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"نماد {symbol} یافت نشد")
```

این یک محافظت در سطح کاربر است:

* بررسی می‌کند که آیا سرور داده برگردانده است
* اگر داده موجود نباشد محاسبه را متوقف می‌کند

---

### 3️⃣ استخراج داده نماد

```python
info = data.symbol_tick_size_infos[0]
```

هر عنصر شامل موارد زیر است:

* `TradeTickValue` — ارزش یک tick
* اندازه tick و پارامترهای قرارداد

کاربر انتخاب می‌کند کدام فیلدها استفاده شوند.

---

### 4️⃣ محاسبه ارزش pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

منطق تجاری از اینجا آغاز می‌شود:

* ارزش tick مقیاس‌دهی می‌شود
* حجم موقعیت بر حسب lots در نظر گرفته می‌شود
* یک فرض درباره اندازه pip استفاده می‌شود

API این محاسبه را انجام نمی‌دهد.

---

### 5️⃣ محاسبه فاصله مجاز Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

در این مرحله:

* زیان بیشینه مجاز به pips تبدیل می‌شود
* محافظت در برابر تقسیم بر صفر افزوده می‌شود

این کاملاً یک تصمیم در سطح کاربر است.

---

### 6️⃣ خروجی و بازگرداندن نتیجه

```python
return max_pips
```

تابع یک مقدار از پیش تفسیرشده برمی‌گرداند که برای استفاده در تصمیم‌های معاملاتی آماده است.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`tick_value_with_size()`**:

* پارامترهای ارزش و اندازه tick را برمی‌گرداند
* حجم موقعیت را نمی‌داند
* ریسک مجاز را نمی‌داند
* Stop Loss را محاسبه نمی‌کند

**کد کاربر**:

* حجم و ریسک را تعیین می‌کند
* تمام محاسبات را انجام می‌دهد
* تصمیم‌های معاملاتی می‌گیرد

---

## خلاصه

این مثال یک الگوی پایه ریسک را نشان می‌دهد:

> **دریافت پارامترهای بازار → محاسبه ریسک → تعیین سطوح معاملاتی**

متد `tick_value_with_size()` داده منبع را فراهم می‌کند، در حالی که تمام منطق مدیریت ریسک در سمت کاربر پیاده‌سازی می‌شود.
