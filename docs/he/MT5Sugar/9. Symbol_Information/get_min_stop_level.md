# מרחק עצירה מינימלי (`get_min_stop_level`)

> **מתודת Sugar:** מחזירה את המרחק המינימלי המותר ל-Stop Loss ו-Take Profit בנקודות.

**מידע על ה-API:**

* **מתודה:** `sugar.get_min_stop_level(symbol)`
* **מחזירה:** רמת עצירה מינימלית בנקודות (int)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר (למשל `"EURUSD"`) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `int` | מרחק מינימלי בנקודות (0 = ללא מגבלה) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה מרחק מינימלי בין מחיר ל-SL/TP
- הערך בנקודות (לא pips)
- לאימות מיקום SL/TP
- מגבלת ברוקר

**התנהגויות עיקריות:**

- 0 אם אין מגבלה
- נקודה אחת ב-EURUSD = 0.00001
- אותו מינימום ל-SL ול-TP
- נמדד מהמחיר הנוכחי
- הפרה גורמת לדחיית פקודה

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_min_stop_level()
    ↓ קוראת ל-
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
```

---

## מתי להשתמש

**השתמשו ב-`get_min_stop_level()` כש:**

- מאמתים SL/TP לפני פקודה
- מחשבים מרחקים בטוחים
- לוגיקת אימות פקודות
- מניעת שגיאות באוטומציה

---

## 🔗 דוגמאות

### דוגמה 1: בדיקת מינימום

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: אין מגבלת מרחק מינימלי")
    else:
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point
        print(f"{symbol}: מינימום {min_level} נקודות = {min_distance:.{info.digits}f}")
```

### דוגמה 2: אימות לפני פקודה

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    if min_level > 0 and desired_sl_points < min_level:
        print("שגיאה: SL קרוב מדי למחיר")
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL מותאם: {adjusted_sl:.{info.digits}f}")
    else:
        ticket = await sugar.sell_market_with_sltp(symbol, volume=0.1, sl=desired_sl)
```

### דוגמה 3: מחשבון SL/TP בטוח

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    desired_pips = 50
    desired_points = desired_pips * 10
    actual_points = max(desired_points, min_level)

    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    ticket = await sugar.buy_market_with_sltp(
        symbol, volume=0.1, sl=sl_price, tp=tp_price
    )
```

---

## מלכודות נפוצות

**מלכודת 1: נקודות מול pips** — min_level כבר בנקודות.

**מלכודת 2: min_level = 0** — אין מגבלה.

**מלכודת 3: מחיר כניסה מול נוכחי** — המינימום מהמחיר הנוכחי.

---

## טיפים למקצוענים

**טיפ 1: מאמת מרחק SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL קרוב מדי: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP קרוב מדי: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True
```

**טיפ 2: התאמה אוטומטית למינימום**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"הותאם מ-{desired_points} ל-{actual_points} נקודות (מינימום ברוקר)")

    return actual_points
```

**טיפ 3: חישוב מחירי SL/TP**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }
```

---

## 📚 ראו גם

- [get_symbol_info](get_symbol_info.md) — כולל point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — פתיחה עם SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — שינוי SL/TP