# گرفتن موجودی حساب (`get_balance`)

> **متد Sugar:** موجودی جاری حساب را در یک خط بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_balance()`
* **مقدار بازگشتی:** موجودی جاری به صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_balance(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیح |
|-------|------|-------------|
| *هیچ‌کدام* | - | هیچ پارامتری لازم نیست |

| خروجی | نوع | توضیح |
|--------|------|-------------|
| `balance` | `float` | موجودی جاری حساب |

---

## 🏛️ ملزومات

* **چیست:** موجودی حساب شما را می‌گیرد - پولی که پیش از در نظر گرفتن موقعیت‌های باز دارید.
* **چرا به آن نیاز دارید:** بررسی وجوه در دسترس، محاسبه مقادیر ریسک، اعتبارسنجی پیش از معامله.
* **بررسی منطقی:** Balance <= Equity (equity شامل P/L شناور است).

---

## ⚡ پشت صحنه

این متد معماری سه‌لایه را در عمل نشان می‌دهد:

```
MT5Sugar.get_balance()
    ↓ فراخوانی می‌کند
MT5Service.get_account_summary()
    ↓ فراخوانی می‌کند
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** متد ناهمگام ساده بدون پارامتر
2. **لایه Service:** `account_summary()` را فراخوانی می‌کند و فیلد `balance` را از dataclass به نام AccountSummary استخراج می‌کند
3. **لایه Account:** فراخوانی gRPC به ترمینال MT5 انجام می‌دهد، شیء Data از نوع protobuf بازمی‌گرداند
4. **نتیجه:** مقدار float تمیز آماده استفاده

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## چه زمانی استفاده شود

**پیش از معامله** - بررسی اینکه آیا وجوه کافی دارید

**محاسبه ریسک** - محاسبه اندازه موقعیت بر اساس موجودی

**پایش** - ردیابی ارزش حساب

**گزارش‌گیری** - تولید گزارش‌های حساب

**اعتبارسنجی** - اطمینان از کفایت وجوه برای معامله

---

## 🔗 نمونه‌های استفاده

### ۱) استفاده پایه

```python
balance = await sugar.get_balance()
print(f"موجودی: ${balance:.2f}")
# Output: موجودی: $10000.00
```

---

### ۲) بررسی پیش از معامله

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("موجودی برای معامله ناکافی است")
    return

print("موجودی کافی است - ادامه معامله")
```

---

### ۳) محاسبه مقدار ریسک

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"موجودی:     ${balance:.2f}")
print(f"ریسک (2%):   ${risk_amount:.2f}")

# بهتر: از calculate_position_size() استفاده کنید
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"اندازه lot:    {lot_size:.2f}")
```

---

## متدهای مرتبط

**سایر متدهای موجودی:**

* `get_equity()` - موجودی + P/L شناور
* `get_margin()` - مارجین استفاده‌شده
* `get_free_margin()` - مارجین در دسترس برای معامله
* `get_floating_profit()` - سود/زیان شناور جاری
* `get_account_info()` - گرفتن تمام داده‌های حساب در یک فراخوانی

**الگوی توصیه‌شده:**

```python
# به جای فراخوانی جداگانه get_balance، get_equity و غیره:
account_info = await sugar.get_account_info()
# حالا اینها را دارید: balance، equity، margin، free_margin، profit و غیره
```

---

## اشتباهات رایج

### ۱) اشتباه گرفتن Balance با Equity

```python
# اشتباه - استفاده از Balance وقتی به Equity نیاز دارید
balance = await sugar.get_balance()  # شامل موقعیت‌های باز نمی‌شود!

# درست - برای ارزش کل حساب از Equity استفاده کنید
equity = await sugar.get_equity()  # شامل P/L شناور است
```

### ۲) استفاده نکردن از await

```python
# اشتباه - فراموش کردن await
balance = sugar.get_balance()  # یک coroutine بازمی‌گرداند، نه float!

# درست - همیشه متدهای ناهمگام را await کنید
balance = await sugar.get_balance()
```

---

## نکات حرفه‌ای

1. **از get_account_info() استفاده کنید** - کارآمدتر از فراخوانی چند متد

2. **موجودی برای محاسبه ریسک** - برای تعیین اندازه موقعیت از موجودی (نه equity) استفاده کنید

3. **بررسی پیش از معامله** - همیشه کفایت موجودی را تأیید کنید

4. **ردیابی تغییرات** - موجودی را برای سنجش عملکرد پایش کنید

5. **Equity واقعیت است** - موجودی تاریخی است، Equity جاری است

---

## 📚 همچنین ببینید

- [get_equity](get_equity.md) - گرفتن Equity (موجودی + P/L شناور)
- [get_account_info](get_account_info.md) - گرفتن تمام داده‌های حساب در یک فراخوانی
