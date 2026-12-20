## symbols_total — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `symbols_total()` برای دریافت **تعداد نمادهای معاملاتی** استفاده کنید و بر اساس آن مصرف Market Watch را محاسبه کنید.

متد `symbols_total()` فقط یک مقدار عددی برمی‌گرداند — تعداد کل نمادها. تمام تحلیل‌ها و تفسیرها در سمت کد کاربر انجام می‌شوند.

---

## امضای متد

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `selected_only=True` — فقط نمادهای Market Watch شمارش می‌شوند
* `selected_only=False` — همه نمادهای در دسترس روی سرور شمارش می‌شوند
* این متد یک شیء با مقدار عددی `total` برمی‌گرداند

---

## 🧩 مثال کد — محاسبه مصرف Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"مصرف Market Watch:")
    print(f"  استفاده از {used} از {total} نماد ({usage_pct:.1f}%)")

    return result
```

در این مثال، متد دو بار با پارامترهای مختلف فراخوانی می‌شود تا تعداد کل نمادها و تعداد نمادهای افزوده‌شده به Market Watch مقایسه شوند.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ دریافت تعداد کل نمادها

```python
all_data = await account.symbols_total(selected_only=False)
```

در این مرحله:

* یک فراخوانی ناهمگام انجام می‌شود
* سرور تعداد همه نمادهای در دسترس روی پلتفرم را برمی‌گرداند
* مقدار در فیلد `all_data.total` در دسترس است

---

### 2️⃣ دریافت تعداد نمادهای Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

در اینجا متد دوباره استفاده می‌شود، اما برای یک برش داده متفاوت:

* فقط نمادهای افزوده‌شده به Market Watch شمارش می‌شوند
* نتیجه نیز در فیلد `mw_data.total` برگردانده می‌شود

---

### 3️⃣ استخراج مقادیر عددی

```python
total = all_data.total
used = mw_data.total
```

در این مرحله:

* دیگر از API استفاده نمی‌شود
* کار معمولی با اعداد در پایتون ادامه می‌یابد

---

### 4️⃣ محاسبه درصد مصرف

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

کد کاربر:

* در برابر تقسیم بر صفر محافظت می‌کند
* درصد نمادهای افزوده‌شده به Market Watch را محاسبه می‌کند

---

### 5️⃣ ساختن نتیجه

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

متد `symbols_total()` فقط یک عدد برمی‌گرداند، در حالی که ساختار نتیجه کاملاً در سمت کاربر ساخته می‌شود.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`symbols_total()`**:

* تعداد نمادها را برمی‌گرداند
* مقادیر را مقایسه نمی‌کند
* درصدها را محاسبه نمی‌کند
* نتیجه‌گیری نمی‌کند

**`calculate_mw_usage()`**:

* متد را با پارامترهای مختلف فراخوانی می‌کند
* نتایج را مقایسه می‌کند
* محاسبات را انجام می‌دهد
* آمار را می‌سازد

---

## خلاصه

این مثال یک الگوی ساده اما مهم کار با API سطح‌پایین را نشان می‌دهد:

> **دریافت مقادیر عددی → انجام محاسبه → تفسیر نتیجه**

متد `symbols_total()` داده پایه را فراهم می‌کند، در حالی که تمام تحلیل‌ها و نتیجه‌گیری‌ها در سمت کد کاربر باقی می‌مانند.
