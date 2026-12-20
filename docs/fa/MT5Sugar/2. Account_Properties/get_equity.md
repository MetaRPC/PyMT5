# گرفتن Equity حساب (`get_equity`)

> **متد Sugar:** Equity جاری (موجودی + P/L شناور) را در یک خط بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_equity()`
* **مقدار بازگشتی:** Equity جاری به صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_equity(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیح |
|-------|------|-------------|
| *هیچ‌کدام* | - | هیچ پارامتری لازم نیست |

| خروجی | نوع | توضیح |
|--------|------|-------------|
| `equity` | `float` | Equity جاری (موجودی + سود شناور) |

---

## 🏛️ ملزومات

* **چیست:** ارزش جاری حساب شامل سود/زیان شناور موقعیت‌های باز.
* **چرا به آن نیاز دارید:** ارزش بلادرنگ حساب، محاسبه سطح مارجین، مدیریت ریسک.
* **فرمول:** Equity = Balance + Floating Profit - Floating Loss

---

## ⚡ پشت صحنه

```
MT5Sugar.get_equity()
    ↓ فراخوانی می‌کند
MT5Service.get_account_summary()
    ↓ فراخوانی می‌کند
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** متد ناهمگام ساده فیلد equity را استخراج می‌کند
2. **لایه Service:** dataclass به نام AccountSummary بازمی‌گرداند
3. **لایه Account:** فراخوانی gRPC به ترمینال
4. **نتیجه:** موجودی + P/L تمام موقعیت‌های باز

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## چه زمانی استفاده شود

**مدیریت ریسک** - محاسبه سطح مارجین و وجوه در دسترس

**پایش موقعیت** - ردیابی بلادرنگ ارزش حساب

**جلوگیری از stop-out** - پایش Equity برای اجتناب از margin call

**ردیابی عملکرد** - مشاهده ارزش کل حساب شامل معاملات باز

**پیش از معامله** - تأیید کفایت Equity برای موقعیت‌های جدید

---

## 🔗 نمونه‌های استفاده

### ۱) استفاده پایه

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# خروجی: Equity: $10250.50
```

---

### ۲) مقایسه موجودی در برابر Equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"موجودی:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"P/L شناور: ${floating_pl:+.2f}")

# خروجی:
# موجودی:      $10000.00
# Equity:       $10250.50
# P/L شناور: +$250.50
```

---

### ۳) پایش سطح مارجین

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"مارجین:        ${margin:.2f}")
    print(f"سطح مارجین:  {margin_level:.2f}%")

    if margin_level < 100:
        print("هشدار: سطح مارجین پایین است!")
```

---

## متدهای مرتبط

**متدهای ارزش حساب:**

* `get_balance()` - موجودی بدون موقعیت‌های باز
* `get_floating_profit()` - فقط P/L از موقعیت‌های باز
* `get_margin()` - مارجین استفاده‌شده
* `get_margin_level()` - درصد سطح مارجین
* `get_account_info()` - تمام داده‌های حساب در یک فراخوانی

**تفاوت کلیدی:**
```python
# Balance: آنچه با آن شروع کردید + معاملات بسته‌شده
balance = await sugar.get_balance()

# Equity: موجودی + P/L شناور (بررسی واقعیت)
equity = await sugar.get_equity()

# تفاوت، P/L موقعیت‌های باز شماست
floating = equity - balance
```

---

## اشتباهات رایج

### ۱) استفاده از موجودی به جای equity برای بررسی مارجین

```python
# اشتباه - موجودی موقعیت‌های باز را منعکس نمی‌کند
balance = await sugar.get_balance()
if balance < 1000:
    print("وجوه کم")  # ممکن است اشتباه باشد!

# درست - equity ارزش واقعی حساب را نشان می‌دهد
equity = await sugar.get_equity()
if equity < 1000:
    print("وجوه کم")  # بررسی دقیق
```

### ۲) در نظر نگرفتن زیان‌های شناور

```python
# اشتباه - فقط بررسی موجودی
balance = await sugar.get_balance()
print(f"من ${balance:.2f} دارم")  # گمراه‌کننده اگر موقعیت‌ها در زیان باشند

# درست - برای واقعیت equity را بررسی کنید
equity = await sugar.get_equity()
print(f"ارزش واقعی: ${equity:.2f}")  # وضعیت واقعی را نشان می‌دهد
```

---

## نکات حرفه‌ای

1. **Equity واقعیت است** - همیشه برای ارزش جاری حساب از equity استفاده کنید

2. **فرمول سطح مارجین** - (Equity / Margin) * 100

3. **مراقب stop-out** - کارگزاران وقتی سطح مارجین زیر آستانه (معمولاً ۲۰-۵۰٪) بیفتد موقعیت‌ها را می‌بندند

4. **از get_account_info() استفاده کنید** - گرفتن equity، موجودی و مارجین در یک فراخوانی

5. **ردیابی تغییرات equity** - equity را در طول زمان برای سنجش عملکرد پایش کنید

---

## 📚 همچنین ببینید

- [get_balance](get_balance.md) - گرفتن موجودی جاری حساب
- [get_floating_profit](get_floating_profit.md) - گرفتن سود/زیان شناور جاری
- [get_margin_level](get_margin_level.md) - گرفتن درصد سطح مارجین
