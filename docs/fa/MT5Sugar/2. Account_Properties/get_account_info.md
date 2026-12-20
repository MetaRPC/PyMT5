# گرفتن اطلاعات حساب (`get_account_info`)

> **متد Sugar:** اطلاعات کامل حساب را به صورت dataclass ساختارمند بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_account_info()`
* **مقدار بازگشتی:** dataclass به نام `AccountInfo` با ۱۰ فیلد
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیح |
|-------|------|-------------|
| *هیچ‌کدام* | - | هیچ پارامتری لازم نیست |

| خروجی | نوع | توضیح |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | اطلاعات کامل حساب |

**فیلدهای AccountInfo:**

- `login` (int) - شماره حساب
- `balance` (float) - موجودی حساب
- `equity` (float) - Equity جاری
- `profit` (float) - P/L شناور
- `margin` (float) - مارجین استفاده‌شده
- `free_margin` (float) - مارجین آزاد
- `margin_level` (float) - سطح مارجین ٪
- `leverage` (int) - اهرم حساب
- `currency` (str) - ارز حساب
- `company` (str) - نام کارگزار

---

## 🏛️ ملزومات

* **چیست:** یک متد واحد برای گرفتن تمام داده‌های حساب در یک فراخوانی.
* **چرا به آن نیاز دارید:** کارآمدتر از فراخوانی بیش از ۱۰ متد جداگانه.
* **مزیت:** یک فراخوانی API به جای چندین درخواست.

---

## ⚡ پشت صحنه

```
MT5Sugar.get_account_info()
    ↓ فراخوانی می‌کند
MT5Service.get_account_summary()
    ↓ چند مورد را فراخوانی می‌کند
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (۵ فراخوانی داخلی)
AccountHelperService + AccountInformationService
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** سرویس را فراخوانی می‌کند، نتیجه را در dataclass به نام AccountInfo می‌پیچد
2. **لایه Service:** ۵ فراخوانی gRPC داخلی انجام می‌دهد، AccountSummary بازمی‌گرداند
3. **لایه Account:** فراخوانی account_summary() را با ۴ فراخوانی account_info_double() ترکیب می‌کند
4. **نتیجه:** یک عکس فوری کامل از حساب در یک dataclass

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## چه زمانی استفاده شود

**داشبورد حساب** - نمایش تمام متریک‌های حساب

**بررسی‌های ریسک** - تأیید چند پارامتر در یک فراخوانی

**ثبت لاگ** - ثبت وضعیت کامل حساب

**تصمیم‌گیری** - دسترسی به تمام داده‌ها برای منطق معاملاتی

**کارایی** - جایگزینی چند فراخوانی جداگانه

---

## 🔗 نمونه‌های استفاده

### ۱) گرفتن تمام داده‌های حساب در یک فراخوانی

```python
info = await sugar.get_account_info()

print(f"حساب:      {info.login}")
print(f"موجودی:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"سود:       ${info.profit:+.2f}")
print(f"مارجین آزاد:  ${info.free_margin:.2f}")
print(f"سطح مارجین: {info.margin_level:.2f}%")
print(f"اهرم:     1:{info.leverage}")
print(f"ارز:     {info.currency}")
```

---

### ۲) رویکرد کارآمد در برابر ناکارآمد

```python
# ناکارآمد - ۶ فراخوانی جداگانه
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# کارآمد - ۱ فراخوانی همه چیز را می‌گیرد
info = await sugar.get_account_info()
# دسترسی: info.balance، info.equity، info.margin و غیره
```

---

### ۳) بررسی کامل سلامت حساب

```python
info = await sugar.get_account_info()

print("=" * 50)
print("گزارش سلامت حساب")
print("=" * 50)
print(f"کارگزار:        {info.company}")
print(f"حساب:       {info.login}")
print(f"ارز:      {info.currency}")
print(f"اهرم:      1:{info.leverage}")
print("-" * 50)
print(f"موجودی:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"سود/زیان:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"مارجین استفاده‌شده:   ${info.margin:>12,.2f}")
print(f"مارجین آزاد:   ${info.free_margin:>12,.2f}")
print(f"سطح مارجین:  {info.margin_level:>11.2f}%")
print("=" * 50)

# ارزیابی سلامت
if info.margin_level < 100:
    status = "بحرانی"
elif info.margin_level < 200:
    status = "هشدار"
elif info.free_margin < 100:
    status = "مارجین کم"
else:
    status = "سالم"

print(f"وضعیت: {status}")
```

---

## متدهای مرتبط

**گیرنده‌های منفرد (کمتر کارآمد):**

* `get_balance()` - فقط موجودی
* `get_equity()` - فقط Equity
* `get_margin()` - فقط مارجین
* `get_free_margin()` - فقط مارجین آزاد
* `get_margin_level()` - فقط سطح مارجین
* `get_floating_profit()` - فقط P/L شناور

**بهترین رویه:**

```python
# اگر به ۱-۲ مقدار نیاز دارید:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# اگر به ۳ مقدار یا بیشتر نیاز دارید:
info = await sugar.get_account_info()
# از info.balance، info.equity، info.margin و غیره استفاده کنید
```

---

## اشتباهات رایج

### ۱) انجام چند فراخوانی وقتی یکی کافی است

```python
# اشتباه - اتلاف منابع
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# ۴ رفت‌وبرگشت gRPC جداگانه!

# درست - کارآمد
info = await sugar.get_account_info()
# ۱ فراخوانی، دسترسی به تمام فیلدها
```

### ۲) استفاده نادرست از dataclass

```python
# اشتباه - بازسازی چیزی که از قبل موجود است
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# فقط مستقیماً از info استفاده کنید!

# درست - از dataclass همان‌طور که هست استفاده کنید
info = await sugar.get_account_info()
print(f"موجودی: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## نکات حرفه‌ای

1. **برای داشبوردها استفاده کنید** - مناسب برای نمایش وضعیت کامل حساب

2. **برای کارایی کش کنید** - اگر به چند فیلد نیاز دارید، یک بار فراخوانی و مجدداً استفاده کنید

3. **مزایای dataclass** - راهنمای نوع (type hints)، تکمیل خودکار در IDE

4. **بررسی سلامت مارجین** - از `margin_level` و `free_margin` برای پایش ریسک استفاده کنید

5. **مزیت تک‌فراخوانی** - کارآمدتر از چند فراخوانی متد منفرد

---

## 📚 همچنین ببینید

- [get_balance](get_balance.md) - گرفتن موجودی جاری حساب
- [get_equity](get_equity.md) - گرفتن Equity (موجودی + P/L شناور)
- [get_margin](get_margin.md) - گرفتن مارجین استفاده‌شده
