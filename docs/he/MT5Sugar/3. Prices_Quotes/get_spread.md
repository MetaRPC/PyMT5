# קבלת הספרד (`get_spread`)

> **מתודת Sugar:** מחזירה את הספרד הנוכחי (ASK - BID) ביחידות מחיר.

**מידע על ה-API:**

* **מתודה:** `sugar.get_spread(symbol)`
* **מחזיר:** Spread as `float` (in price units, not pips)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ קלט / פלט

| קלט | סוג | תיאור |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Trading symbol (e.g., "EURUSD"). Uses default_symbol if אין |

| פלט | סוג | תיאור |
|--------|------|-------------|
| `spread` | `float` | Current spread (ASK - BID) in price units |

---

## 🏛️ עיקרי הדברים

* **מה זה:** ספרד = ASK פחות BID, עמלת הברוקר לעסקה.
* **למה זה צריך:** להעריך עלויות מסחר ולבחור זמנים עם ספרד נמוך.
* **נוסחה:** Spread (pips) = (ASK - BID) × 10000 (for EURUSD)

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.get_spread(symbol)
    ↓ קריאה ל-
MT5Service.get_symbol_tick(symbol)
    ↓ קריאה ל-
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ מסוף MT5
```

**Calculation:** Sugar layer calculates `tick.ask - tick.bid`

---

## מתי להשתמש

**Cost analysis** - Understand trading fees

**Timing trades** - Choose low-spread periods

**Broker comparison** - Compare execution costs

**Scalping** - Critical for short-term strategies

**Risk calculation** - Factor spread into P/L

---

## 🔗 דוגמאות שימוש

### 1) Check current spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# פלט: Spread (pips): 1.2
```

---

### 2) Wait for low spread before trading

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Good spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread too high: {spread_pips:.1f} pips - waiting")
```

---

### 3) Calculate break-even price

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# After buying at ASK, price must rise by spread to break even
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Must move:    {spread * 10000:.1f} pips to profit")
```

---

## מתודות קשורות

**Price מתודות:**

* `get_bid()` - BID price
* `get_ask()` - ASK price
* `get_price_info()` - Complete price data including spread
* `get_symbol_info()` - Symbol parameters including typical spread

**Manual calculation:**

```python
# Method returns this automatically:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Or use get_spread() directly:
spread = await sugar.get_spread("EURUSD")
```

---

## מלכודות נפוצות

### 1) Confusing price units with pips

```python
# שגוי - spread is in price units, not pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Wrong! Shows 0.00012, not 1.2

# נכון - convert to pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Not accounting for spread in profit calculations

```python
# שגוי - ignoring spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Doesn't account for spread!

# נכון - spread already factored in
# When you buy at ASK and sell at BID, spread is automatic cost
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Includes spread cost
```

---

## טיפים למתקדמים

1. **Varies by time** - Spread increases during low liquidity (news, market open/close)

2. **Lower is better** - Typical EURUSD spread: 0.5-2 pips

3. **Hidden cost** - Spread is paid on every trade, both entry and exit

4. **Scalping killer** - High spread makes short-term trading unprofitable

5. **השתמשו ב-get_price_info()** — קבלת BID, ASK, and spread in one call

---

## 📚 ראו גם

- [get_bid](get_bid.md) — קבלת BID price
- [get_ask](get_ask.md) — קבלת ASK price
- [get_price_info](get_price_info.md) — קבלת BID, ASK, and spread together