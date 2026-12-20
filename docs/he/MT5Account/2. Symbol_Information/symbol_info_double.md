# קבלת מאפיין מספרי (double) לסמל

> **בקשה:** שליפת ערך מאפיין מסוג double עבור סמל.

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_info_double(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolInfoDouble` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** שליפת ערך מאפיין מסוג double אחד לסמל (BID, ASK, VOLUME וכו').
* **למה זה צריך.** מאפיין מספרי ספציפי בלי לשלוף את כל נתוני הסמל.
* **מתי להשתמש.** למספר מאפיינים — `symbol_params_many()`. לשאילתה של מאפיין בודד — מתודה זו.

---

## 🎯 מטרה

השתמשו במתודה כדי לשאול מאפייני double:

* מחירי BID/ASK נוכחיים
* נפחי מסחר
* דרישות מרווח
* שיעורי swap
* ערכי tick וגודל חוזה
* מחירי מושב ומגבלות

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_info_double — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**הודעת בקשה:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**הודעת תשובה:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                               | תיאור                                    |
| ------------- | --------------------------------- | ---------------------------------------- |
| `symbol`      | `str` (חובה)                      | שם הסמל                                  |
| `property`    | `SymbolInfoDoubleProperty` (enum) | המאפיין לשליפה (BID, ASK וכו')           |
| `deadline`    | `datetime` (אופציונלי)            | מועד אחרון לקריאת gRPC (datetime ב-UTC)  |
| `cancellation_event` | `asyncio.Event` (אופציונלי) | אירוע לביטול הפעולה                      |

---

## ⬆️ פלט — `SymbolInfoDoubleData`

| שדה     | סוג      | סוג Python | תיאור                    |
| ------- | -------- | ---------- | ------------------------ |
| `value` | `double` | `float`    | ערך המאפיין המבוקש       |

**ערך מוחזר:** המתודה מחזירה אובייקט `SymbolInfoDoubleData`. גשו לערך המספרי דרך `.value`.

## 🧱 מנויים קשורים (מ-proto)

> **הערה:** בקוד Python השתמשו בנתיב enum המלא ממודול `market_info`.

### `SymbolInfoDoubleProperty`

מוגדר ב-`mt5-term-api-market-info.proto`.

### מאפייני מחיר

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | מחיר Bid נוכחי |
| `SYMBOL_BIDHIGH` | 1 | Bid מקסימלי ליום |
| `SYMBOL_BIDLOW` | 2 | Bid מינימלי ליום |
| `SYMBOL_ASK` | 3 | מחיר Ask נוכחי |
| `SYMBOL_ASKHIGH` | 4 | Ask מקסימלי ליום |
| `SYMBOL_ASKLOW` | 5 | Ask מינימלי ליום |
| `SYMBOL_LAST` | 6 | מחיר עסקה אחרונה |
| `SYMBOL_LASTHIGH` | 7 | Last מקסימלי ליום |
| `SYMBOL_LASTLOW` | 8 | Last מינימלי ליום |

### מאפייני נפח

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | נפח אמיתי ליום |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | נפח אמיתי מקסימלי ליום |
| `SYMBOL_VOLUMELOW_REAL` | 11 | נפח אמיתי מינימלי ליום |
| `SYMBOL_VOLUME_MIN` | 22 | נפח מינימלי לעסקה |
| `SYMBOL_VOLUME_MAX` | 23 | נפח מקסימלי לעסקה |
| `SYMBOL_VOLUME_STEP` | 24 | צעד שינוי נפח מינימלי |
| `SYMBOL_VOLUME_LIMIT` | 25 | נפח מצטבר מקסימלי מותר |

### מאפייני מסחר

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | ערך point של הסמל |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | מחיר tick מחושב לפוזיציה |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | מחיר tick מחושב לרווח |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | מחיר tick מחושב להפסד |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | שינוי מחיר מינימלי |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | גודל חוזה מסחר |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | ריבית שנצברה |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | ערך נקוב |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | שיעור נזילות |

### שיעורי swap

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | ערך swap ל-long |
| `SYMBOL_SWAP_SHORT` | 27 | ערך swap ל-short |
| `SYMBOL_SWAP_SUNDAY` | 28 | swap ליום ראשון |
| `SYMBOL_SWAP_MONDAY` | 29 | swap ליום שני |
| `SYMBOL_SWAP_TUESDAY` | 30 | swap ליום שלישי |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | swap ליום רביעי |
| `SYMBOL_SWAP_THURSDAY` | 32 | swap ליום חמישי |
| `SYMBOL_SWAP_FRIDAY` | 33 | swap ליום שישי |
| `SYMBOL_SWAP_SATURDAY` | 34 | swap ליום שבת |

### דרישות מרווח

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | מרווח ראשוני |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | מרווח תחזוקה |
| `SYMBOL_MARGIN_HEDGED` | 48 | מרווח מגודר |

### מאפייני מושב

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | נפח מצטבר של המושב הנוכחי |
| `SYMBOL_SESSION_TURNOVER` | 38 | מחזור מצטבר של המושב הנוכחי |
| `SYMBOL_SESSION_INTEREST` | 39 | open interest מצטבר |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | נפח הוראות קנייה נוכחי |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | נפח הוראות מכירה נוכחי |
| `SYMBOL_SESSION_OPEN` | 42 | מחיר פתיחה של המושב הנוכחי |
| `SYMBOL_SESSION_CLOSE` | 43 | מחיר סגירה של המושב הנוכחי |
| `SYMBOL_SESSION_AW` | 44 | מחיר משוקלל ממוצע |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | מחיר settlement של המושב הנוכחי |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | מחיר מינימלי של המושב הנוכחי |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | מחיר מקסימלי של המושב הנוכחי |

### אנליטיקת מחיר ואופציות

| קבוע | ערך | תיאור |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | מחיר strike לאופציה |
| `SYMBOL_PRICE_CHANGE` | 49 | שינוי מחיר ב-% |
| `SYMBOL_PRICE_VOLATILITY` | 50 | תנודתיות מחיר ב-% |
| `SYMBOL_PRICE_THEORETICAL` | 51 | מחיר תיאורטי לאופציה |
| `SYMBOL_PRICE_DELTA` | 52 | דלתא אופציה/warrant |
| `SYMBOL_PRICE_THETA` | 53 | תטא אופציה/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | גמא אופציה/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | וגה אופציה/warrant |
| `SYMBOL_PRICE_RHO` | 56 | רו אופציה/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | אומגה אופציה/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | רגישות אופציה/warrant |
| `SYMBOL_COUNT` | 59 | סך כל המאפיינים |

**שימוש ב-Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 הערות וטיפים

* **חיבור מחדש אוטומטי:** הגנה מובנית מפני שגיאות gRPC זמניות, עם חיבור מחדש אוטומטי דרך `execute_with_reconnect`.
* **ברירת מחדל ל-timeout:** אם `deadline` הוא `None`, המתודה תמתין ללא הגבלה (או עד timeout בצד השרת).
* **זמינות מאפיינים:** לא כל המאפיינים זמינים לכל הסמלים — בדקו אצל הברוקר.
* **ערכי tick:** השתמשו ב-SYMBOL_TRADE_TICK_VALUE לחישובי רווח/הפסד מדויקים.
* **מגבלות נפח:** לפני שליחת הוראות בדקו SYMBOL_VOLUME_MIN, SYMBOL_VOLUME_MAX ו-SYMBOL_VOLUME_STEP.

---

## 🔗 דוגמאות שימוש

### 1) מחירי BID ו-ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) מגבלות נפח למסחר

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """מגבלות נפח לסמל"""

    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"מגבלות נפח ל-{symbol}:")
    print(f"  מינ': {min_vol_data.value:.2f} lots")
    print(f"  מקס': {max_vol_data.value:.2f} lots")
    print(f"  צעד: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

limits = await get_volume_limits(account, "EURUSD")
```

### 3) שיעורי swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """שיעורי swap ל-long ול-short"""

    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap ל-{symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

swaps = await get_swap_info(account, "GBPUSD")
```

### 4) גודל tick וגודל חוזה

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """גודל tick וגודל חוזה לחישובים מדויקים"""

    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"מפרט מסחר ל-{symbol}:")
    print(f"  גודל tick: {tick_size_data.value}")
    print(f"  גודל חוזה: {contract_size_data.value}")
    print(f"  ערך point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

specs = await get_trading_specs(account, "EURUSD")
```

### 5) בדיקה שהמחיר בתוך מגבלות המושב

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """בדיקה שהמחיר בתוך מגבלות המושב הנוכחי"""

    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] המחיר {price} בתוך [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] המחיר {price} מחוץ ל-[{min_price}, {max_price}]")
        return False

is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## דפוסים נפוצים

### אימות נפח לפני הוראה

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """אימות שהנפח עומד בדרישות הסמל"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] נפח {volume} מחוץ לטווח [{min_vol}, {max_vol}]")
        return False

    if (volume - min_vol) % step != 0:
        print(f"[ERROR] נפח {volume} לא מתאים לצעד {step}")
        return False

    return True
```

### מחיר שוק נוכחי

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """מחיר שוק נוכחי לקנייה או מכירה"""

    if side.upper() == "BUY":
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 ראו גם

* [symbol_info_integer](./symbol_info_integer.md) — מאפייני integer
* [symbol_info_string](./symbol_info_string.md) — מאפייני מחרוזת
* [symbol_params_many](./symbol_params_many.md) — כל פרמטרי הסמל בקריאה אחת