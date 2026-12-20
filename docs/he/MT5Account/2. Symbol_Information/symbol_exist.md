# בדיקה אם סמל קיים

> **בקשה:** check if a symbol with specified name exists on the trading platform.

**מידע על ה-API:**

* **API ברמה נמוכה:** `MT5Account.symbol_exist(...)` 
* **שירות gRPC:** `mt5_term_api.MarketInfo`
* **הגדרת proto:** `SymbolExist` (ב-`mt5-term-api-market-info.proto`)

### RPC

* **שירות:** `mt5_term_api.MarketInfo`
* **מתודה:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **לקוח ברמה נמוכה (נוצר אוטומטית):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 בקצרה

* **מה זה.** Check if a symbol exists and whether it's standard or custom.
* **למה זה צריך.** Validate symbol names before trading or querying data.
* **מתי להשתמש.** Use this before trading or subscribing to symbol data.

---

## 🎯 מטרה

Use it to validate symbols:

* Check if symbol exists on platform
* Identify standard vs custom symbols
* Validate user input
* Prevent errors when querying non-existent symbols
* Pre-trade validation

---

## 📚 מדריך

להסבר מפורט שורה-אחר-שורה עם דוגמאות, ראו:
**-> [symbol_exist — איך זה עובד](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## חתימת המתודה

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**הודעת בקשה:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**הודעת תשובה:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 קלט

| פרמטר         | סוג                     | תיאור                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (חובה)        | Symbol name to check                                    |
| `deadline`    | `datetime` (אופציונלי)   | מועד אחרון לקריאת gRPC (datetime ב-UTC)              |
| `cancellation_event` | `asyncio.Event` (אופציונלי) | אירוע לביטול הפעולה                    |

---

## ⬆️ פלט - `SymbolExistData`

| שדה         | סוג    | סוג Python  | תיאור                                            |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True if symbol exists                            |
| `is_custom` | `bool` | `bool`      | True if symbol is custom (not standard)          |

---

## 🧩 הערות וטיפים

* **Automatic reconnection:** Built-in protection against transient gRPC errors.
* **Case sensitive:** Symbol names are case-sensitive.

---

## 🔗 דוגמאות שימוש

### 1) Check if symbol exists

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD exists ({symbol_type})")
    else:
        print("[ERROR] EURUSD does not exist")
```

### 2) Validate symbol before trading

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validate symbol exists before trading"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} does not exist")
        return False

    print(f"[OK] Symbol {symbol} validated")
    return True

# Usage:
if await validate_symbol(account, "EURUSD"):
    # Place trade
    pass
```

### 3) Check multiple symbols

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Check which symbols exist"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Print results
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# Usage:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filter valid symbols

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filter out non-existent symbols"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} of {len(symbols)} symbols are valid")
    return valid_symbols

# Usage:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identify custom symbols

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Get symbol type (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Usage:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD type: {symbol_type}")
```

---

## דפוסים נפוצים

### Quick existence check

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Quick check if symbol exists"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 ראו גם

* [symbols_total](./symbols_total.md) - Get total symbol count
* [symbol_name](./symbol_name.md) - Get symbol name by index
* [symbol_select](./symbol_select.md) - Add/remove symbol from Market Watch
