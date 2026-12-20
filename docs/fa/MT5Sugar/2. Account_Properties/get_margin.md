# دریافت مارجین استفاده‌شده (`get_margin`)

> **متد Sugar:** مارجین استفاده‌شده فعلی (وجوه قفل‌شده) را در یک خط برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_margin()`
* **مقدار بازگشتی:** مارجین استفاده‌شده به‌صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_margin(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیحات |
|-------|------|-------------|
| *هیچ‌کدام* | - | به پارامتری نیاز نیست |

| خروجی | نوع | توضیحات |
|--------|------|-------------|
| `margin` | `float` | مارجین استفاده‌شده فعلی |

---

## 🏛️ ملزومات

* **چیست:** مجموع مارجین قفل‌شده توسط تمام موقعیت‌های باز شما.
* **چرا به آن نیاز دارید:** بررسی مارجین در دسترس پیش از باز کردن معاملات جدید، محاسبه سطح مارجین.
* **فرمول:** مجموع مارجین موردنیاز برای حفظ موقعیت‌های باز فعلی.

---

## ⚡ پشت صحنه

```
MT5Sugar.get_margin()
    ↓ فراخوانی
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ فراخوانی
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** سرویس را با ثابت ACCOUNT_MARGIN فراخوانی می‌کند
2. **لایه Service:** حساب را با property_id برای مارجین فراخوانی می‌کند
3. **لایه Account:** فراخوانی gRPC با enum مشخص property
4. **نتیجه:** مارجین استفاده‌شده به‌صورت float

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## زمان استفاده

**پیش از معامله** - بررسی اینکه آیا مارجین آزاد برای موقعیت‌های جدید دارید

**مدیریت ریسک** - پایش مصرف مارجین در برابر اندازه حساب

**محاسبه سطح مارجین** - محاسبه (Equity / Margin) * 100

**تعیین اندازه موقعیت** - اطمینان از اینکه از محدودیت‌های مارجین فراتر نمی‌روید

**موقعیت‌های متعدد** - ردیابی مجموع تعهد مارجین

---

## 🔗 نمونه‌های استفاده

### 1) استفاده پایه

```python
margin = await sugar.get_margin()
print(f"مارجین استفاده‌شده: ${margin:.2f}")
# خروجی: مارجین استفاده‌شده: $500.00
```

---

### 2) بررسی مارجین در دسترس پیش از معامله

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"مارجین استفاده‌شده:   ${margin:.2f}")
print(f"مارجین آزاد:   ${free_margin:.2f}")

if free_margin < 100:
    print("مارجین آزاد برای معامله کافی نیست")
```

---

### 3) محاسبه سطح مارجین

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"سطح مارجین: {margin_level:.2f}%")

    if margin_level < 200:
        print("هشدار: سطح مارجین پایین")
    elif margin_level < 100:
        print("خطر: ریسک Stop-out!")
else:
    print("هیچ موقعیت بازی وجود ندارد")
```

---

## متدهای مرتبط

**متدهای مرتبط با مارجین:**

* `get_free_margin()` - مارجین در دسترس برای معامله
* `get_margin_level()` - درصد سطح مارجین
* `get_equity()` - ارزش فعلی حساب
* `calculate_required_margin()` - محاسبه مارجین برای معامله برنامه‌ریزی‌شده
* `get_account_info()` - تمام داده‌های حساب شامل مارجین

**محاسبه مارجین:**

```python
# محاسبه دستی
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# یا از متدهای اختصاصی استفاده کنید
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## اشتباهات رایج

### 1) اشتباه گرفتن مارجین با موجودی

```python
# نادرست - مارجین موجودی نیست
margin = await sugar.get_margin()
print(f"من ${margin:.2f} دارم")  # این قفل شده است، نه در دسترس!

# درست - از موجودی یا Equity استفاده کنید
balance = await sugar.get_balance()
print(f"موجودی: ${balance:.2f}")
```

### 2) بررسی نکردن مارجین پیش از معامله

```python
# نادرست - باز کردن معامله بدون بررسی مارجین
ticket = await sugar.buy_market("EURUSD", 1.0)  # ممکن است شکست بخورد!

# درست - ابتدا مارجین آزاد را بررسی کنید
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("مارجین ناکافی")
```

---

## نکات حرفه‌ای

1. **مارجین صفر = بدون موقعیت** - وقتی موقعیت بازی ندارید مارجین 0 است

2. **مارجین با اهرم افزایش می‌یابد** - اهرم کمتر = مارجین موردنیاز بیشتر

3. **مراقب سطح مارجین باشید** - برای ایمنی سطح مارجین را بالای 200% نگه دارید

4. **از get_free_margin() استفاده کنید** - ساده‌تر از محاسبه equity - margin

5. **پیش از معامله محاسبه کنید** - برای برنامه‌ریزی معاملات از `calculate_required_margin()` استفاده کنید

---

## 📚 همچنین ببینید

- [get_free_margin](get_free_margin.md) - دریافت مارجین در دسترس برای معامله
- [get_margin_level](get_margin_level.md) - دریافت درصد سطح مارجین
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - محاسبه مارجین موردنیاز برای یک معامله
