# سمبل موجود ہے (`symbol_exist`)

> **درخواست:** دیا گیا سمبل نام پلیٹ فارم پر موجود ہے یا نہیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `SymbolExist` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** سمبل نام درست/موجود ہے یا نہیں۔
* **آپ کو کیوں چاہیے۔** غلط سمبل سے بچیں؛ input validate۔
* **کب استعمال کریں۔** کوٹس یا ٹریڈ سے پہلے۔

---

## 🎯 مقصد

* سمبل نام validate
* user input یا config چیک
* غلط نام پر صاف error

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_exist — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**درخواست کا پیغام:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| پیرامیٹر | قسم                    | وضاحت                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Symbol name to check                                    |
| `deadline`    | `datetime` (optional)   | gRPC کال کی آخری تاریخ (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event                    |

---

## ⬆️ آؤٹ پُٹ - `SymbolExistData`

| Field       | Type   | Python Type | وضاحت                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True if symbol exists                            |
| `is_custom` | `bool` | `bool`      | True if symbol is custom (not standard)          |

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** عارضی gRPC غلطیوں پر تحفظ۔
* **Case sensitive:** سمبل نام case-sensitive ہیں۔

---

## 🔗 استعمال کی مثالیں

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

## عام پیٹرن

### Quick existence check

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Quick check if symbol exists"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 مزید دیکھیں

* [symbols_total](./symbols_total.md) - Get total symbol count
* [symbol_name](./symbol_name.md) - Get symbol name by index
* [symbol_select](./symbol_select.md) - Add/remove symbol from Market Watch
