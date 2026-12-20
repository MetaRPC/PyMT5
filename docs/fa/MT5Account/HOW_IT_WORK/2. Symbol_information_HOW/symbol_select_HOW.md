## symbol_select — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `symbol_select()` برای **مدیریت محتوای Market Watch** — افزودن و حذف نمادها — استفاده کنید.

این مثال یک کار عملی را پیاده‌سازی می‌کند: پاک‌سازی Market Watch از همه نمادها به‌جز یک فهرست از پیش تعریف‌شده.

---

## امضای متد

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `symbol` — نام نماد معاملاتی
* `select=True` نماد را به Market Watch می‌افزاید
* `select=False` نماد را از Market Watch حذف می‌کند
* این متد نتیجه عملیات را برمی‌گرداند

---

## 🧩 مثال کد — پاک‌سازی Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"حذف شد: {symbol}")

    print(f"{len(removed)} نماد از Market Watch حذف شد")
    return removed
```

این مثال استفاده عملی از `symbol_select()` برای مدیریت فهرست نمادهای نمایش‌داده‌شده را نشان می‌دهد.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ دریافت تعداد نمادهای انتخاب‌شده

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

در این مرحله:

* تعداد نمادهای موجود در Market Watch درخواست می‌شود
* این مقدار به‌عنوان مرز پیمایش استفاده می‌شود

---

### 2️⃣ پیمایش نمادها بر اساس ایندکس

```python
for i in range(total):
```

کد به‌صورت متوالی همه نمادهایی را که در حال حاضر به Market Watch افزوده شده‌اند پیمایش می‌کند.

---

### 3️⃣ دریافت نام نماد

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

در این مرحله:

* نام نماد بر اساس ایندکس به‌دست می‌آید
* نام برای تصمیم‌گیری درباره حذف استفاده می‌شود

---

### 4️⃣ حذف نماد از Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

اگر نماد در فهرست `keep_symbols` نباشد:

* `symbol_select()` با `select=False` فراخوانی می‌شود
* یک فرمان برای حذف نماد از Market Watch به ترمینال ارسال می‌شود

---

### 5️⃣ بررسی نتیجه عملیات

```python
if data.success:
```

این متد یک شیء با پرچم `success` برمی‌گرداند:

* `True` — عملیات با موفقیت کامل شد
* `False` — عملیات کامل نشد

کد کاربر تصمیم می‌گیرد نتیجه را چگونه تفسیر کند.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`symbol_select()`**:

* یک نماد را به Market Watch می‌افزاید یا از آن حذف می‌کند
* یک عملیات مشخص را انجام می‌دهد
* نتیجه عملیات را برمی‌گرداند

**`cleanup_market_watch()`**:

* تعیین می‌کند کدام نمادها حفظ شوند
* پیمایش فهرست را مدیریت می‌کند
* درباره حذف تصمیم می‌گیرد
* نتیجه را تجمیع می‌کند

---

## خلاصه

این مثال الگوی مدیریت وضعیت از طریق API سطح‌پایین را نشان می‌دهد:

> **دریافت وضعیت جاری → تصمیم‌گیری → تغییر وضعیت → بررسی نتیجه**

متد `symbol_select()` یک عملیات اتمیک افزودن یا حذف نماد را انجام می‌دهد، در حالی که تمام منطق مدیریت Market Watch در سمت کد کاربر پیاده‌سازی می‌شود.
