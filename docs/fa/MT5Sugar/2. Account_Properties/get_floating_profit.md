# گرفتن سود شناور (`get_floating_profit`)

> **متد Sugar:** کل P/L تحقق‌نیافته از تمام موقعیت‌های باز را بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_floating_profit()`
* **مقدار بازگشتی:** سود/زیان شناور به صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیح |
|-------|------|-------------|
| *هیچ‌کدام* | - | هیچ پارامتری لازم نیست |

| خروجی | نوع | توضیح |
|--------|------|-------------|
| `profit` | `float` | کل سود شناور (مثبت) یا زیان (منفی) |

---

## 🏛️ ملزومات

* **چیست:** مجموع سود/زیان تحقق‌نیافته از تمام موقعیت‌های باز.
* **چرا به آن نیاز دارید:** ردیابی عملکرد بلادرنگ بدون بستن موقعیت‌ها.
* **فرمول:** Floating P/L = Equity - Balance

---

## ⚡ پشت صحنه

```
MT5Sugar.get_floating_profit()
    ↓ فراخوانی می‌کند
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ فراخوانی می‌کند
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** سرویس را با ثابت ACCOUNT_PROFIT فراخوانی می‌کند
2. **لایه Service:** پراپرتی profit را از حساب درخواست می‌کند
3. **لایه Account:** فراخوانی gRPC به ترمینال
4. **نتیجه:** مجموع P/L تمام موقعیت‌های باز، با هر tick به‌روزرسانی می‌شود

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## چه زمانی استفاده شود

**ردیابی عملکرد** - پایش سودها بدون بستن

**مدیریت ریسک** - بررسی اینکه آیا زیان‌ها از حدود فراتر می‌روند

**تصمیمات take profit** - تصمیم‌گیری درباره زمان بستن موقعیت‌های سودده

**پایش stop loss** - ردیابی اینکه آیا زیان‌ها قابل‌قبول هستند

**نمایش داشبورد** - نمایش P/L بلادرنگ حساب

---

## 🔗 نمونه‌های استفاده

### ۱) بررسی پایه P/L شناور

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"سود: +${profit:.2f}")
else:
    print(f"زیان: ${profit:.2f}")

# خروجی: سود: +$125.50
```

---

### ۲) ردیابی عملکرد در برابر موجودی

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# تأیید: equity باید برابر balance + floating_pl باشد
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"موجودی اولیه: ${balance:.2f}")
print(f"P/L شناور:     ${floating_pl:+.2f}")
print(f"Equity جاری:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"بازده:           {profit_percent:+.2f}%")
```

---

### ۳) مدیریت ریسک - بستن در صورت فراتر رفتن از حد زیان

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"موجودی:      ${balance:.2f}")
print(f"P/L شناور: ${floating_pl:+.2f}")
print(f"حداکثر زیان:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("حد زیان رد شد - بستن تمام موقعیت‌ها")
    await sugar.close_all_positions()
```

---

## متدهای مرتبط

**متدهای ردیابی P/L:**

* `get_balance()` - سرمایه اولیه + معاملات بسته‌شده
* `get_equity()` - موجودی + P/L شناور
* `get_total_profit()` - نام مستعار برای get_floating_profit()
* `get_profit_by_symbol()` - P/L برای نماد مشخص
* `get_profit()` - سود تاریخی برای یک دوره

**روابط P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# اینها معادل هستند:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## اشتباهات رایج

### ۱) اشتباه گرفتن سود شناور با سود تحقق‌یافته

```python
# اشتباه - سود شناور تحقق‌یافته نیست
floating_pl = await sugar.get_floating_profit()
print(f"من ${floating_pl:.2f} به دست آوردم")  # هنوز نه!

# درست - فقط وقتی موقعیت‌ها بسته شوند
balance_before = await sugar.get_balance()
# ... بستن موقعیت‌ها ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"سود تحقق‌یافته: ${realized_profit:.2f}")
```

### ۲) عدم مدیریت مقادیر منفی

```python
# اشتباه - فرض اینکه سود همیشه مثبت است
profit = await sugar.get_floating_profit()
print(f"سود: ${profit:.2f}")  # گمراه‌کننده اگر منفی باشد!

# درست - علامت را به صراحت نشان دهید
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"سود: +${profit:.2f}")
else:
    print(f"زیان: ${profit:.2f}")
```

---

## نکات حرفه‌ای

1. **به‌روزرسانی بلادرنگ** - P/L شناور با هر tick قیمت تغییر می‌کند

2. **تا بسته‌نشدن تحقق‌نیافته** - سود شناور می‌تواند پیش از بستن ناپدید شود

3. **برای پایش استفاده کنید** - ردیابی کنید اما برای تصمیم‌ها به آن متکی نباشید

4. **فرمول Equity** - Equity = Balance + Floating P/L (همیشه)

5. **ردیابی خاص نماد** - برای نمادهای منفرد از `get_profit_by_symbol()` استفاده کنید

---

## 📚 همچنین ببینید

- [get_equity](get_equity.md) - گرفتن Equity (موجودی + P/L شناور)
- [get_balance](get_balance.md) - گرفتن موجودی جاری حساب
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - گرفتن سود برای نماد مشخص
