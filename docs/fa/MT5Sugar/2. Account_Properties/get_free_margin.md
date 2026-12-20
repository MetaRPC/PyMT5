# گرفتن مارجین آزاد (`get_free_margin`)

> **متد Sugar:** مارجین در دسترس برای موقعیت‌های جدید را در یک خط بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_free_margin()`
* **مقدار بازگشتی:** مارجین آزاد به صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیح |
|-------|------|-------------|
| *هیچ‌کدام* | - | هیچ پارامتری لازم نیست |

| خروجی | نوع | توضیح |
|--------|------|-------------|
| `free_margin` | `float` | مارجین در دسترس برای معامله |

---

## 🏛️ ملزومات

* **چیست:** Equity منهای مارجین استفاده‌شده - وجوه در دسترس برای باز کردن موقعیت‌های جدید.
* **چرا به آن نیاز دارید:** تأیید اینکه مارجین کافی پیش از باز کردن معاملات دارید.
* **فرمول:** Free Margin = Equity - Used Margin

---

## ⚡ پشت صحنه

```
MT5Sugar.get_free_margin()
    ↓ فراخوانی می‌کند
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ فراخوانی می‌کند
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** سرویس را با ثابت ACCOUNT_MARGIN_FREE فراخوانی می‌کند
2. **لایه Service:** پراپرتی مشخص را از حساب درخواست می‌کند
3. **لایه Account:** فراخوانی gRPC با enum پراپرتی
4. **نتیجه:** مارجین در دسترس محاسبه‌شده توسط MT5

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## چه زمانی استفاده شود

**پیش از معامله** - همیشه پیش از باز کردن موقعیت‌های جدید بررسی کنید

**تعیین اندازه موقعیت** - محاسبه حداکثر حجم ایمن

**مدیریت ریسک** - اطمینان از بافر کافی مارجین

**چند سفارش** - تأیید مارجین برای معاملات برنامه‌ریزی‌شده

**جلوگیری از شکست** - اجتناب از خطاهای «پول کافی نیست»

---

## 🔗 نمونه‌های استفاده

### ۱) بررسی پیش از باز کردن موقعیت

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("مارجین برای معامله ناکافی است")
    return

# ادامه ایمن است
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### ۲) محاسبه حداکثر اندازه موقعیت

```python
free_margin = await sugar.get_free_margin()
# فرض کنید ۱ lot به حدود ۱۰۰۰ مارجین نیاز دارد
max_lots = free_margin / 1000

print(f"مارجین آزاد:  ${free_margin:.2f}")
print(f"حداکثر lots:     {max_lots:.2f}")

# بهتر: از calculate_position_size() استفاده کنید
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### ۳) پایش سلامت مارجین

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"مارجین استفاده‌شده:  ${margin:.2f}")
print(f"مارجین آزاد:  ${free_margin:.2f}")
print(f"سطح مارجین: {margin_level:.0f}%")

if free_margin < 500:
    print("هشدار: مارجین آزاد کم است!")
```

---

## متدهای مرتبط

**متدهای مرتبط با مارجین:**

* `get_margin()` - مارجین اکنون استفاده‌شده
* `get_equity()` - ارزش کل حساب
* `get_margin_level()` - درصد سطح مارجین
* `calculate_required_margin()` - محاسبه مارجین برای معامله برنامه‌ریزی‌شده
* `can_open_position()` - اعتبارسنجی اینکه آیا معامله ممکن است

**الگوی بررسی مارجین:**
```python
# بررسی دستی
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # معامله ایمن است
    pass

# یا از هلپر استفاده کنید
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## اشتباهات رایج

### ۱) بررسی نکردن مارجین پیش از معامله

```python
# اشتباه - معامله بدون بررسی مارجین
ticket = await sugar.buy_market("EURUSD", 1.0)  # ممکن است شکست بخورد!

# درست - ابتدا مارجین آزاد را تأیید کنید
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # تخمین تقریبی
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### ۲) استفاده از مقدار قدیمی مارجین

```python
# اشتباه - یک بار بررسی و استفاده مجدد
free_margin = await sugar.get_free_margin()
# ... بعداً ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # مارجین ممکن است تغییر کرده باشد!

# درست - پیش از هر معامله بررسی کنید
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## نکات حرفه‌ای

1. **همیشه بررسی کنید** - هرگز بدون تأیید مارجین آزاد معامله نکنید

2. **از calculate_required_margin() استفاده کنید** - دقیق‌تر از تخمین‌های تقریبی

3. **بافر نگه دارید** - از ۱۰۰٪ مارجین آزاد استفاده نکنید (۲۰-۳۰٪ ایمنی نگه دارید)

4. **تغییرات مارجین** - مارجین آزاد با هر tick قیمت به‌روزرسانی می‌شود

5. **از can_open_position() استفاده کنید** - بررسی مارجین را با سایر اعتبارسنجی‌ها ترکیب می‌کند

---

## 📚 همچنین ببینید

- [get_margin](get_margin.md) - گرفتن مارجین استفاده‌شده
- [get_margin_level](get_margin_level.md) - گرفتن درصد سطح مارجین
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - محاسبه مارجین لازم برای یک معامله
