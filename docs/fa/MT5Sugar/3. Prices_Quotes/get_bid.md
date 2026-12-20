# دریافت قیمت BID (`get_bid`)

> **متد Sugar:** قیمت فعلی BID را برای یک نماد بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_bid(symbol)`
* **مقدار بازگشتی:** قیمت BID به‌صورت `float`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیحات |
|-------|------|-------------|
| `symbol` | `Optional[str]` | نماد معاملاتی (مثلاً "EURUSD"). اگر None باشد از default_symbol استفاده می‌کند |

| خروجی | نوع | توضیحات |
|--------|------|-------------|
| `bid` | `float` | قیمت فعلی BID |

---

## 🏛️ ملزومات

* **چیست:** قیمت BID - قیمتی که می‌توانید با آن فروش (SELL) کنید (بستن long / باز کردن short).
* **چرا به آن نیاز دارید:** بررسی قیمت فعلی بازار، محاسبه نقاط ورود/خروج.
* **به یاد داشته باشید:** همیشه BID < ASK است (spread = ASK - BID)

---

## ⚡ پشت پرده

```
MT5Sugar.get_bid(symbol)
    ↓ فراخوانی می‌کند
MT5Service.get_symbol_tick(symbol)
    ↓ فراخوانی می‌کند
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ترمینال MT5
```

**چه اتفاقی می‌افتد:**

1. **لایه Sugar:** نماد را اعتبارسنجی می‌کند، فیلد bid را از tick استخراج می‌کند
2. **لایه Service:** دیتاکلاس SymbolTick را بازمی‌گرداند
3. **لایه Account:** فراخوانی gRPC برای دریافت آخرین tick
4. **نتیجه:** قیمت فعلی BID

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## چه زمانی استفاده کنیم

**بستن موقعیت‌های long** - فروش با قیمت BID

**باز کردن موقعیت‌های short** - قیمت ورود برای short‌ها

**پایش قیمت** - ردیابی قیمت فعلی بازار

**محاسبه Spread** - مقایسه BID با ASK

**اعتبارسنجی سفارش** - بررسی مطلوب بودن قیمت

---

## 🔗 نمونه‌های استفاده

### ۱) دریافت قیمت فعلی BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# خروجی: EURUSD BID: 1.08530
```

---

### ۲) بررسی مطلوب بودن قیمت پیش از بستن long

```python
# شما یک موقعیت long با قیمت 1.08000 دارید
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"هدف محقق شد! سود: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"در انتظار... سود فعلی: {profit_pips:.1f} pips")
```

---

### ۳) محاسبه Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # تبدیل به pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## متدهای مرتبط

**متدهای قیمت:**

* `get_ask()` - قیمت ASK (قیمت خرید)
* `get_spread()` - Spread برحسب points
* `get_price_info()` - داده کامل قیمت (BID، ASK، spread، زمان)
* `wait_for_price()` - انتظار برای به‌روزرسانی قیمت

**BID در برابر ASK:**

```python
# BID = قیمتی که با آن فروش (SELL) می‌کنید (بستن long، باز کردن short)
bid = await sugar.get_bid("EURUSD")

# ASK = قیمتی که با آن خرید (BUY) می‌کنید (باز کردن long، بستن short)
ask = await sugar.get_ask("EURUSD")

# Spread = کارمزد کارگزار
spread = ask - bid
```

---

## خطاهای رایج

### ۱) استفاده از BID وقتی به ASK نیاز دارید

```python
# اشتباه - استفاده از BID برای باز کردن موقعیت long
bid = await sugar.get_bid("EURUSD")
# موقعیت‌های long با ASK باز می‌شوند، نه BID!

# درست - استفاده از ASK برای باز کردن long‌ها
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### ۲) مشخص نکردن نماد

```python
# اشتباه - هیچ نماد پیش‌فرضی تنظیم نشده
sugar = MT5Sugar(service)  # بدون default_symbol
bid = await sugar.get_bid()  # ValueError!

# درست - نماد را مشخص کنید یا پیش‌فرض را تنظیم کنید
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # کار می‌کند
# یا
bid = await sugar.get_bid("EURUSD")  # همیشه کار می‌کند
```

---

## نکات حرفه‌ای

1. **BID برای بستن long‌ها** - با قیمت BID فروش می‌کنید

2. **BID برای باز کردن short‌ها** - ورود short با BID

3. **همیشه پایین‌تر از ASK** - BID + Spread = ASK

4. **از get_price_info() استفاده کنید** - BID، ASK و spread را یکجا بگیرید

5. **به‌روزرسانی بی‌درنگ** - قیمت در هر tick تغییر می‌کند

---

## 📚 همچنین ببینید

- [get_ask](get_ask.md) - دریافت قیمت ASK
- [get_spread](get_spread.md) - دریافت Spread بین bid و ask
- [get_price_info](get_price_info.md) - دریافت BID، ASK و Spread با هم
