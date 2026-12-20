# Symbol আছে কি না যাচাই করুন

> **Request:** নির্দিষ্ট নামের কোনো symbol trading platform-এ আছে কি না যাচাই করুন।

**API সম্পর্কিত তথ্য:**

* **low-level API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolExist` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** কোনো symbol আছে কি না এবং সেটি standard নাকি custom, তা যাচাই করা।
* **কেন এটি প্রয়োজন।** trading বা data সংগ্রহের আগে symbol-এর নাম যাচাই করতে।
* **কখন ব্যবহার করবেন।** trading করার বা symbol data subscribe করার আগে এটি ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

symbol যাচাই করতে এই method ব্যবহার করুন:

* trading platform-এ symbol আছে কি না দেখা
* standard ও custom symbol আলাদা করে চেনা
* user input যাচাই করা
* নেই এমন symbol-এর data সংগ্রহ করতে গিয়ে error এড়ানো
* trading-এর আগে symbol যাচাই করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:
**-> [symbol_exist - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Method signature

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Reply message:**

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

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (আবশ্যক) | যে symbol name যাচাই করতে হবে |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

---

## ⬆️ আউটপুট - `SymbolExistData`

| Field | Type | Python type | বিবরণ |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists` | `bool` | `bool` | symbol থাকলে True |
| `is_custom` | `bool` | `bool` | symbol custom হলে True (standard নয়) |

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা।
* **Case-sensitive:** বড় হাতের ও ছোট হাতের অক্ষর আলাদা হিসেবে গণ্য হয়; তাই symbol name-এর বানান হুবহু মিলতে হবে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) Symbol আছে কি না যাচাই করুন

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD আছে ({symbol_type})")
    else:
        print("[ERROR] EURUSD নেই")
```

### 2) Trading-এর আগে symbol যাচাই করুন

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Trading-এর আগে symbol আছে কি না যাচাই করুন"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] symbol {symbol} নেই")
        return False

    print(f"[OK] symbol {symbol} যাচাই করা হয়েছে")
    return True

# ব্যবহার:
if await validate_symbol(account, "EURUSD"):
    # Trade করুন
    pass
```

### 3) একাধিক symbol যাচাই করুন

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """কোন symbol-গুলো আছে তা যাচাই করুন"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # ফলাফল print করুন
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'আছে' if exists else 'পাওয়া যায়নি'}")

    return results

# ব্যবহার:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) বৈধ symbol-গুলো বেছে নিন

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """যে symbol-গুলো নেই, সেগুলো বাদ দিন"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)}টি symbol-এর মধ্যে {len(valid_symbols)}টি বৈধ")
    return valid_symbols

# ব্যবহার:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) custom symbol শনাক্ত করুন

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """symbol type নির্ধারণ করুন (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# ব্যবহার:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD-এর type: {symbol_type}")
```

---

## প্রচলিত pattern

### দ্রুত যাচাই: symbol আছে কি না

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """symbol আছে কি না দ্রুত যাচাই করুন"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 আরও দেখুন

* [symbols_total](./symbols_total.md) — মোট symbol-এর সংখ্যা পান
* [symbol_name](./symbol_name.md) — index অনুযায়ী symbol-এর নাম পান
* [symbol_select](./symbol_select.md) — Market Watch-এ symbol যোগ করুন বা সরান
