# دریافت سطح مارجین (`get_margin_level`)

> **متد Sugar:** درصد سطح مارجین (Equity/Margin × 100) را در یک خط برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_margin_level()`
* **مقدار بازگشتی:** سطح مارجین به‌صورت `float` (درصد)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیحات |
|-------|------|-------------|
| *هیچ‌کدام* | - | به پارامتری نیاز نیست |

| خروجی | نوع | توضیحات |
|--------|------|-------------|
| `margin_level` | `float` | درصد سطح مارجین |

---

## 🏛️ ملزومات

* **چیست:** نسبت Equity به مارجین استفاده‌شده که به‌صورت درصد بیان می‌شود.
* **چرا به آن نیاز دارید:** پایش سلامت حساب و پرهیز از margin call.
* **فرمول:** سطح مارجین = (Equity / مارجین استفاده‌شده) × 100

---

## ⚡ پشت صحنه

```
MT5Sugar.get_margin_level()
    ↓ فراخوانی
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ فراخوانی
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** سرویس را با ثابت ACCOUNT_MARGIN_LEVEL فراخوانی می‌کند
2. **لایه Service:** property سطح مارجین را درخواست می‌کند
3. **لایه Account:** فراخوانی gRPC به ترمینال
4. **نتیجه:** سطح مارجین از پیش محاسبه‌شده از MT5

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## زمان استفاده

**پایش ریسک** - بررسی مداوم ایمنی حساب

**پیشگیری از Stop-out** - پرهیز از بسته شدن اجباری موقعیت

**مدیریت موقعیت** - تصمیم‌گیری درباره زمان بستن یا کاهش موقعیت‌ها

**محدودیت‌های معاملاتی** - تعیین آستانه‌های حداقل سطح مارجین

**سیستم‌های خودکار** - فعال کردن هشدارها یا اقدامات بر پایه سطح

---

## 🔗 نمونه‌های استفاده

### 1) بررسی پایه سطح مارجین

```python
margin_level = await sugar.get_margin_level()
print(f"سطح مارجین: {margin_level:.2f}%")

if margin_level < 200:
    print("هشدار: سطح مارجین پایین")
# خروجی: سطح مارجین: 450.00%
```

---

### 2) مدیریت موقعیت بر پایه ریسک

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("بحرانی: Stop-out قریب‌الوقوع است!")
    # بستن موقعیت‌های زیان‌ده
    await sugar.close_all_positions()
elif margin_level < 200:
    print("هشدار: میزان قرارگیری در معرض ریسک را کاهش دهید")
    # بستن 50% از موقعیت‌ها
elif margin_level > 500:
    print("معامله ایمن است")
```

---

### 3) داشبورد کامل مارجین

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("داشبورد سلامت مارجین")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"مارجین استفاده‌شده:   ${margin:>10,.2f}")
print(f"مارجین آزاد:   ${free_margin:>10,.2f}")
print(f"سطح مارجین:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"وضعیت: {status}")
```

---

## متدهای مرتبط

**متدهای تحلیل مارجین:**

* `get_equity()` - ارزش کل حساب
* `get_margin()` - مارجین استفاده‌شده
* `get_free_margin()` - مارجین در دسترس
* `get_balance()` - موجودی حساب
* `get_account_info()` - تمام داده‌های حساب به‌یکباره

**درک سطوح مارجین:**
```python
# محاسبه دستی
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# یا مستقیماً از MT5 بگیرید
margin_level = await sugar.get_margin_level()

# هر دو باید یکسان باشند
```

---

## اشتباهات رایج

### 1) درک نکردن آستانه‌های سطح مارجین

```python
# نادرست - ندانستن محدودیت‌های کارگزار
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("لازم است موقعیت‌ها بسته شوند")  # خیلی دیر است!

# درست - زودهنگام اقدام کنید
if margin_level < 200:
    print("همین حالا میزان قرارگیری در معرض ریسک را کاهش دهید")
elif margin_level < 100:
    print("بحرانی: موقعیت‌ها را فوراً ببندید")
```

### 2) نادیده گرفتن حالت مارجین صفر

```python
# نادرست - تقسیم بر صفر وقتی موقعیتی وجود ندارد
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # خطا اگر margin = 0!

# درست - از get_margin_level() استفاده کنید یا ابتدا بررسی کنید
margin_level = await sugar.get_margin_level()
# یا دستی همراه با بررسی:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## نکات حرفه‌ای

1. **آستانه‌های کارگزار** - سطوح معمول Stop-out: 20-50%، margin call: 80-100%

2. **پایش مداوم** - در معامله زنده، هر چند دقیقه یک‌بار بررسی کنید

3. **تنظیم هشدارها** - هشدارها را در 200%، 150%، 100% فعال کنید

4. **زودهنگام اقدام کنید** - منتظر margin call نمانید - در 200% موقعیت‌ها را کاهش دهید

5. **صفر = بدون موقعیت** - وقتی موقعیت بازی ندارید سطح مارجین 0 است

---

## 📚 همچنین ببینید

- [get_margin](get_margin.md) - دریافت مارجین استفاده‌شده
- [get_free_margin](get_free_margin.md) - دریافت مارجین در دسترس برای معامله
- [get_equity](get_equity.md) - دریافت Equity (موجودی + P/L شناور)
