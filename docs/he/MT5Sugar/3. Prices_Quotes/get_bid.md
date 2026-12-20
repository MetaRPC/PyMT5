# קבלת מחיר BID (`get_bid`)

> **מתודת Sugar:** מחזירה את מחיר ה-BID הנוכחי לסמל.

**מידע על ה-API:**

* **מתודה:** `sugar.get_bid(symbol)`
* **מחזיר:** מחיר BID כ-`float`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ קלט / פלט

| קלט | סוג | תיאור |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Trading symbol (e.g., "EURUSD"). Uses default_symbol if אין |

| פלט | סוג | תיאור |
|--------|------|-------------|
| `bid` | `float` | מחיר BID נוכחי |

---

## 🏛️ עיקרי הדברים

* **מה זה:** מחיר BID — המחיר שבו אפשר למכור (לסגור לונג / לפתוח שורט).
* **למה זה צריך:** לבדיקת מחיר שוק נוכחי ולחישוב נקודות כניסה/יציאה.
* **זכרו:** BID < ASK always (spread = ASK - BID)

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.get_bid(symbol)
    ↓ קריאה ל-
MT5Service.get_symbol_tick(symbol)
    ↓ קריאה ל-
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ מסוף MT5
```

**מה קורה מאחורי הקלעים:**

1. **Sugar Layer:** Validates symbol, extracts bid field from tick
2. **Service Layer:** Returns SymbolTick dataclass
3. **Account Layer:** gRPC call to get last tick
4. **תוצאה:** מחיר BID נוכחי

---

## מתי להשתמש

**Close long positions** - Sell at BID price

**Open short positions** - Entry price for shorts

**Price monitoring** - Track current market price

**Spread calculation** - Compare BID vs ASK

**Order validation** — בדיקת if price is favorable

---

## 🔗 דוגמאות שימוש

### 1) Get current BID price

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# פלט: EURUSD BID: 1.08530
```

---

### 2) Check if price is favorable before closing long

```python
# You have a long position at 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Target reached! Profit: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Waiting... Current profit: {profit_pips:.1f} pips")
```

---

### 3) Calculate spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## מתודות קשורות

**Price מתודות:**

* `get_ask()` - ASK price (buy price)
* `get_spread()` - Spread in points
* `get_price_info()` - Complete price data (BID, ASK, spread, time)
* `wait_for_price()` — המתנה ל-for price update

**BID vs ASK:**

```python
# BID = price you SELL at (close long, open short)
bid = await sugar.get_bid("EURUSD")

# ASK = price you BUY at (open long, close short)
ask = await sugar.get_ask("EURUSD")

# Spread = broker's commission
spread = ask - bid
```

---

## מלכודות נפוצות

### 1) Using BID when you need ASK

```python
# שגוי - using BID to open long position
bid = await sugar.get_bid("EURUSD")
# Long positions open at ASK, not BID!

# נכון - use ASK for opening longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Not specifying symbol

```python
# שגוי - no default symbol set
sugar = MT5Sugar(service)  # No default_symbol
bid = await sugar.get_bid()  # ValueError!

# נכון - specify symbol or set default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# OR
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## טיפים למתקדמים

1. **BID for closing longs** - You sell at BID price

2. **BID for opening shorts** - Short entry at BID

3. **Always lower than ASK** - BID + spread = ASK

4. **השתמשו ב-get_price_info()** — קבלת BID, ASK, spread at once

5. **Updates in real-time** - Price changes every tick

---

## 📚 ראו גם

- [get_ask](get_ask.md) — קבלת ASK price
- [get_spread](get_spread.md) — קבלת bid-ask spread
- [get_price_info](get_price_info.md) — קבלת BID, ASK, and spread together