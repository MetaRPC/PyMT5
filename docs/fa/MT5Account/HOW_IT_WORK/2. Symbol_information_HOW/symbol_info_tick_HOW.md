## symbol_info_tick — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `symbol_info_tick()` برای دریافت tick جاری یک نماد و انجام **اعتبارسنجی سفارشی داده‌های بازار پیش از معامله** استفاده کنید.

یک tick جدیدترین اطلاعات بازار موجود است (Bid، Ask، زمان و غیره). این داده به‌خودی‌خود تضمین نمی‌کند که برای معامله مناسب است، بنابراین مثال بلافاصله نشان می‌دهد چگونه این داده در سمت کاربر اعتبارسنجی می‌شود.

---

## امضای متد

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `symbol` — نام نماد معاملاتی
* این متد یک شیء با آخرین tick شناخته‌شده برمی‌گرداند
* این متد بررسی صحت داده را انجام نمی‌دهد

---

## 🧩 مثال کد — اعتبارسنجی tick پیش از معامله

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"قیمت‌های نامعتبر: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread نامعتبر: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick بیش از حد قدیمی: {age} ثانیه")
                return False

        print("اعتبارسنجی tick قبول شد")
        return True

    except Exception as e:
        print(f"خطای اعتبارسنجی: {e}")
        return False
```

این مثال یک بررسی ایمنی معمول را نشان می‌دهد که **پیش از ارسال عملیات معاملاتی** انجام می‌شود.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ دریافت آخرین tick

```python
tick = await account.symbol_info_tick(symbol)
```

در این مرحله:

* یک فراخوانی ناهمگام انجام می‌شود
* ترمینال آخرین tick شناخته‌شده برای نماد را برمی‌گرداند
* شیء `tick` شامل قیمت‌ها و زمان است

متد داده را «همان‌طور که هست» بدون تفسیر برمی‌گرداند.

---

### 2️⃣ بررسی قیمت‌های Bid و Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

وجود قیمت‌های معتبر بررسی می‌شود:

* مقادیر `<= 0` نشان‌دهنده نبود نرخ معتبر هستند
* چنین داده‌ای برای معامله قابل استفاده نیست

---

### 3️⃣ بررسی Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

در اینجا، صحت منطقی قیمت‌ها بررسی می‌شود:

* Ask باید بزرگ‌تر از Bid باشد
* spread باید مثبت باشد

---

### 4️⃣ بررسی تازگی tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

زمان tick با زمان جاری مقایسه می‌شود:

* `tick.time_utc` — زمان‌مُهر یونیکس
* سن tick بر حسب ثانیه محاسبه می‌شود

---

```python
if age > 10:
```

این مثال از یک قاعده سفارشی استفاده می‌کند:

* یک tick قدیمی‌تر از 10 ثانیه برای معامله نامناسب تلقی می‌شود

این یک قاعده API نیست، بلکه تصمیم کد برنامه است.

---

### 5️⃣ اعتبارسنجی موفق

```python
print("اعتبارسنجی tick قبول شد")
return True
```

اگر همه بررسی‌ها قبول شوند، tick معتبر تلقی می‌شود.

---

### 6️⃣ مدیریت خطا

```python
except Exception:
    return False
```

هر خطا هنگام دریافت یا بررسی tick به ممنوعیت معامله منجر می‌شود.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`symbol_info_tick()`**:

* آخرین tick را برمی‌گرداند
* صحت آن را بررسی نمی‌کند
* تازگی داده را ارزیابی نمی‌کند

**`validate_tick()`**:

* قیمت‌ها را بررسی می‌کند
* spread را بررسی می‌کند
* سن tick را بررسی می‌کند
* تصمیم می‌گیرد که آیا معامله مجاز است

---

## خلاصه

این مثال الگوی پایه کار با API سطح‌پایین را نشان می‌دهد:

> **داده سطح‌پایین → اعتبارسنجی سفارشی → تصمیم معاملاتی**

متد `symbol_info_tick()` داده خام بازار را فراهم می‌کند، در حالی که تمام منطق تفسیر و اعتبارسنجی آن در سمت کاربر باقی می‌ماند.
