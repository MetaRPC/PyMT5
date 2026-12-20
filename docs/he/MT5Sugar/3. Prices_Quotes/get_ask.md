# קבלת מחיר ASK (`get_ask`)

> **מתודת Sugar:** מחזירה את מחיר ה-ASK הנוכחי לסמל.

**מידע על ה-API:**

* **מתודה:** `sugar.get_ask(symbol)`
* **מחזיר:** מחיר ASK כ-`float`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ קלט / פלט

| קלט | סוג | תיאור |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Trading symbol (e.g., "EURUSD"). Uses default_symbol if אין |

| פלט | סוג | תיאור |
|--------|------|-------------|
| `ask` | `float` | מחיר ASK נוכחי |

---

## 🏛️ עיקרי הדברים

* **מה זה:** מחיר ASK — המחיר שבו אפשר לקנות (לפתוח לונג / לסגור שורט).
* **למה זה צריך:** לפתיחת לונג, לסגירת שורטים ולבדיקת מחיר ביצוע.
* **זכרו:** ASK תמיד גבוה מ-BID (משלמים את הספרד)

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.get_ask(symbol)
    ↓ קריאה ל-
MT5Service.get_symbol_tick(symbol)
    ↓ קריאה ל-
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ מסוף MT5
```

---

## מתי להשתמש

**פתיחת לונג** — קנייה במחיר ASK

**סגירת שורטים** — מחיר יציאה לשורט

**חישוב עלות כניסה** — ASK + ספרד

**מעקב ספרד** — ASK פחות BID

**אימות הזמנה** — וידוא מחיר נוח

---

## 🔗 דוגמאות שימוש

### 1) Open long position at current ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Opening long at ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Position opens at ASK price
```

---

### 2) Calculate total entry cost with spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Cost:   ASK + spread = {ask:.5f}")
```

---

### 3) Wait for favorable ASK price

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Good price! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## מתודות קשורות

**Price מתודות:**

* `get_bid()` - BID price (sell price)
* `get_spread()` - Spread in points
* `get_price_info()` - Complete price data
* `wait_for_price()` — המתנה ל-for price update

**Price relationships:**
```python
# ASK = price you BUY at
ask = await sugar.get_ask("EURUSD")

# BID = price you SELL at
bid = await sugar.get_bid("EURUSD")

# Always true:
assert ask > bid
```

---

## מלכודות נפוצות

### 1) Using ASK when you need BID

```python
# שגוי - using ASK to close long
ask = await sugar.get_ask("EURUSD")
# Long positions close at BID, not ASK!

# נכון - close longs at BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Forgetting spread cost

```python
# שגוי - not accounting for spread
ask = await sugar.get_ask("EURUSD")
# To break even, price must move by spread amount!

# נכון - factor in spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Need {spread_pips:.1f} pips just to break even")
```

---

## טיפים למתקדמים

1. **ASK for opening longs** - You buy at ASK price

2. **ASK for closing shorts** - Short exit at ASK

3. **Always higher than BID** - ASK = BID + spread

4. **Spread is your cost** - Must overcome spread to profit

5. **השתמשו ב-get_price_info()** — קבלת BID and ASK together

---

## 📚 ראו גם

- [get_bid](get_bid.md) — קבלת BID price
- [get_spread](get_spread.md) — קבלת bid-ask spread
- [get_price_info](get_price_info.md) — קבלת BID, ASK, and spread together