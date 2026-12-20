# دریافت Spread (`get_spread`)

> **متد Sugar:** Spread فعلی (ASK - BID) را برحسب واحدهای قیمت بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_spread(symbol)`
* **مقدار بازگشتی:** Spread به‌صورت `float` (برحسب واحدهای قیمت، نه pips)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ورودی / خروجی

| ورودی | نوع | توضیحات |
|-------|------|-------------|
| `symbol` | `Optional[str]` | نماد معاملاتی (مثلاً "EURUSD"). اگر None باشد از default_symbol استفاده می‌کند |

| خروجی | نوع | توضیحات |
|--------|------|-------------|
| `spread` | `float` | Spread فعلی (ASK - BID) برحسب واحدهای قیمت |

---

## 🏛️ ملزومات

* **چیست:** Spread = ASK - BID، کارمزد کارگزار به‌ازای هر معامله.
* **چرا به آن نیاز دارید:** ارزیابی هزینه‌های معاملاتی، انتخاب زمان‌های کم‌اسپرد.
* **فرمول:** Spread (pips) = (ASK - BID) × 10000 (برای EURUSD)

---

## ⚡ پشت پرده

```
MT5Sugar.get_spread(symbol)
    ↓ فراخوانی می‌کند
MT5Service.get_symbol_tick(symbol)
    ↓ فراخوانی می‌کند
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ترمینال MT5
```

**محاسبه:** لایه Sugar مقدار `tick.ask - tick.bid` را محاسبه می‌کند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## چه زمانی استفاده کنیم

**تحلیل هزینه** - درک کارمزدهای معاملاتی

**زمان‌بندی معاملات** - انتخاب دوره‌های کم‌اسپرد

**مقایسه کارگزار** - مقایسه هزینه‌های اجرا

**اسکالپینگ** - حیاتی برای استراتژی‌های کوتاه‌مدت

**محاسبه ریسک** - لحاظ کردن Spread در P/L

---

## 🔗 نمونه‌های استفاده

### ۱) بررسی Spread فعلی

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # تبدیل به pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# خروجی: Spread (pips): 1.2
```

---

### ۲) انتظار برای Spread پایین پیش از معامله

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread خوب: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread خیلی بالا: {spread_pips:.1f} pips - در انتظار")
```

---

### ۳) محاسبه قیمت سر به سر

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# پس از خرید با ASK، قیمت باید به اندازه Spread بالا رود تا سر به سر شود
breakeven = ask + spread

print(f"ورود (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"سر به سر:   {breakeven:.5f}")
print(f"باید حرکت کند:    {spread * 10000:.1f} pips تا سودده شود")
```

---

## متدهای مرتبط

**متدهای قیمت:**

* `get_bid()` - قیمت BID
* `get_ask()` - قیمت ASK
* `get_price_info()` - داده کامل قیمت شامل spread
* `get_symbol_info()` - پارامترهای نماد شامل Spread معمول

**محاسبه دستی:**

```python
# متد این را به‌صورت خودکار بازمی‌گرداند:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# یا مستقیماً از get_spread() استفاده کنید:
spread = await sugar.get_spread("EURUSD")
```

---

## خطاهای رایج

### ۱) اشتباه گرفتن واحدهای قیمت با pips

```python
# اشتباه - spread برحسب واحدهای قیمت است، نه pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # اشتباه! 0.00012 را نشان می‌دهد، نه 1.2

# درست - تبدیل به pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### ۲) در نظر نگرفتن Spread در محاسبات سود

```python
# اشتباه - نادیده گرفتن Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Spread را لحاظ نمی‌کند!

# درست - Spread از پیش لحاظ شده است
# وقتی با ASK خرید و با BID فروش می‌کنید، Spread هزینه خودکار است
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # هزینه Spread را شامل می‌شود
```

---

## نکات حرفه‌ای

1. **بسته به زمان متفاوت است** - Spread در نقدینگی پایین افزایش می‌یابد (اخبار، باز/بسته شدن بازار)

2. **پایین‌تر بهتر است** - Spread معمول EURUSD: 0.5-2 pips

3. **هزینه پنهان** - Spread در هر معامله پرداخت می‌شود، هم در ورود و هم در خروج

4. **قاتل اسکالپینگ** - Spread بالا معاملات کوتاه‌مدت را بی‌سود می‌کند

5. **از get_price_info() استفاده کنید** - BID، ASK و spread را در یک فراخوانی بگیرید

---

## 📚 همچنین ببینید

- [get_bid](get_bid.md) - دریافت قیمت BID
- [get_ask](get_ask.md) - دریافت قیمت ASK
- [get_price_info](get_price_info.md) - دریافت BID، ASK و Spread با هم
