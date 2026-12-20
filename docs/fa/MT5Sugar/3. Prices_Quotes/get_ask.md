# دریافت قیمت ASK (`get_ask`)

> **متد Sugar:** قیمت فعلی ASK را برای یک نماد بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_ask(symbol)`
* **مقدار بازگشتی:** قیمت ASK به‌صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیحات |
|-------|------|-------------|
| `symbol` | `Optional[str]` | نماد معاملاتی (مثلاً "EURUSD"). اگر None باشد از default_symbol استفاده می‌کند |

| خروجی | نوع | توضیحات |
|--------|------|-------------|
| `ask` | `float` | قیمت فعلی ASK |

---

## 🏛️ ملزومات

* **چیست:** قیمت ASK - قیمتی که می‌توانید با آن خرید (BUY) کنید (باز کردن long / بستن short).
* **چرا به آن نیاز دارید:** باز کردن موقعیت‌های long، بستن موقعیت‌های short، بررسی قیمت اجرا.
* **به یاد داشته باشید:** همیشه ASK > BID است (شما Spread را می‌پردازید)

---

## ⚡ پشت پرده

```
MT5Sugar.get_ask(symbol)
    ↓ فراخوانی می‌کند
MT5Service.get_symbol_tick(symbol)
    ↓ فراخوانی می‌کند
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ترمینال MT5
```

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## چه زمانی استفاده کنیم

**باز کردن موقعیت‌های long** - خرید با قیمت ASK

**بستن موقعیت‌های short** - قیمت خروج برای short‌ها

**محاسبه هزینه ورود** - ASK + Spread

**پایش Spread** - ASK - BID

**اعتبارسنجی سفارش** - تأیید قیمت مطلوب

---

## 🔗 نمونه‌های استفاده

### ۱) باز کردن موقعیت long با ASK فعلی

```python
ask = await sugar.get_ask("EURUSD")
print(f"باز کردن long با ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# موقعیت با قیمت ASK باز می‌شود
```

---

### ۲) محاسبه کل هزینه ورود با Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"هزینه:   ASK + spread = {ask:.5f}")
```

---

### ۳) انتظار برای قیمت ASK مطلوب

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"قیمت خوب! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## متدهای مرتبط

**متدهای قیمت:**

* `get_bid()` - قیمت BID (قیمت فروش)
* `get_spread()` - Spread برحسب points
* `get_price_info()` - داده کامل قیمت
* `wait_for_price()` - انتظار برای به‌روزرسانی قیمت

**روابط قیمت:**
```python
# ASK = قیمتی که با آن خرید (BUY) می‌کنید
ask = await sugar.get_ask("EURUSD")

# BID = قیمتی که با آن فروش (SELL) می‌کنید
bid = await sugar.get_bid("EURUSD")

# همیشه درست است:
assert ask > bid
```

---

## خطاهای رایج

### ۱) استفاده از ASK وقتی به BID نیاز دارید

```python
# اشتباه - استفاده از ASK برای بستن long
ask = await sugar.get_ask("EURUSD")
# موقعیت‌های long با BID بسته می‌شوند، نه ASK!

# درست - بستن long‌ها با BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### ۲) فراموش کردن هزینه Spread

```python
# اشتباه - در نظر نگرفتن Spread
ask = await sugar.get_ask("EURUSD")
# برای سر به سر شدن، قیمت باید به اندازه Spread حرکت کند!

# درست - لحاظ کردن Spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"برای سر به سر شدن به {spread_pips:.1f} pips نیاز است")
```

---

## نکات حرفه‌ای

1. **ASK برای باز کردن long‌ها** - با قیمت ASK خرید می‌کنید

2. **ASK برای بستن short‌ها** - خروج short با ASK

3. **همیشه بالاتر از BID** - ASK = BID + Spread

4. **Spread هزینه شماست** - برای سود باید بر Spread غلبه کنید

5. **از get_price_info() استفاده کنید** - BID و ASK را با هم بگیرید

---

## 📚 همچنین ببینید

- [get_bid](get_bid.md) - دریافت قیمت BID
- [get_spread](get_spread.md) - دریافت Spread بین bid و ask
- [get_price_info](get_price_info.md) - دریافت BID، ASK و Spread با هم
