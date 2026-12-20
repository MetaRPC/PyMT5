# symbol ရှိမရှိ စစ်ခြင်း

> **တောင်းဆိုမှု:** သတ်မှတ်ထားတဲ့ အမည် နဲ့ symbol က အရောင်းအဝယ် platform မှာ ရှိမရှိ စစ်။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `SymbolExist` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol ရှိမရှိ၊ ပုံမှန် လား ကိုယ်ပိုင် လား စစ်တယ်။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် မလုပ်ခင်၊ ဒေတာ မမေးခင် symbol အမည် မှန်မမှန် စစ်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** အရောင်းအဝယ် မလုပ်ခင်၊ သို့မဟုတ် symbol ဒေတာ ကို စာရင်းမသွင်းခင် သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

symbol စစ်ဖို့ သုံးပါ:

* platform မှာ symbol ရှိမရှိ စစ်
* ပုံမှန် symbol နဲ့ ကိုယ်ပိုင် symbol ခွဲ
* အသုံးပြုသူ ရိုက်ထည့်တာ မှန်မမှန် စစ်
* မရှိတဲ့ symbol ကို မေးရင် အမှား မတက်အောင် ကာကွယ်
* အရောင်းအဝယ် မလုပ်ခင် စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_exist - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (လိုအပ်) | စစ်မယ့် symbol အမည် |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

---

## ⬆️ ရလဒ် - `SymbolExistData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists` | `bool` | `bool` | symbol ရှိရင် True |
| `is_custom` | `bool` | `bool` | ကိုယ်ပိုင် symbol ဆိုရင် True (ပုံမှန် မဟုတ်) |

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **အကြီးအသေး ခွဲတယ်:** symbol အမည် က အကြီးအသေး ခွဲတယ်။

---

## 🔗 ဥပမာ

### 1) symbol ရှိမရှိ စစ်ခြင်း

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD ရှိတယ် ({symbol_type})")
    else:
        print("[ERROR] EURUSD မရှိဘူး")
```

### 2) အရောင်းအဝယ် မလုပ်ခင် symbol စစ်ခြင်း

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """အရောင်းအဝယ် မလုပ်ခင် symbol ရှိမရှိ စစ်တယ်။"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} မရှိဘူး")
        return False

    print(f"[OK] Symbol {symbol} စစ်ပြီး")
    return True

# သုံးပုံ:
if await validate_symbol(account, "EURUSD"):
    # order တင်
    pass
```

### 3) symbol အများ စစ်ခြင်း

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """ဘယ် symbol တွေ ရှိလဲ စစ်တယ်။"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # ရလဒ် ပုံနှိပ်
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ရှိတယ်' if exists else 'မတွေ့ဘူး'}")

    return results

# သုံးပုံ:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) မှန်တဲ့ symbol ပဲ ချန်ခြင်း

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """မရှိတဲ့ symbol တွေ ဖယ်ထုတ်တယ်။"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)} ထဲက {len(valid_symbols)} symbol မှန်တယ်")
    return valid_symbols

# သုံးပုံ:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) ကိုယ်ပိုင် symbol ခွဲခြားခြင်း

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """symbol အမျိုးအစား ယူတယ် (standard/custom/မတွေ့ဘူး)။"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# သုံးပုံ:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD အမျိုးအစား: {symbol_type}")
```

---

## အသုံးများတဲ့ ပုံစံ

### ရှိမရှိ အမြန် စစ်ချက်

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """symbol ရှိမရှိ အမြန် စစ်တယ်။"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbols_total](./symbols_total.md) - symbol စုစုပေါင်း အရေအတွက် ယူခြင်း
* [symbol_name](./symbol_name.md) - index နဲ့ symbol အမည် ယူခြင်း
* [symbol_select](./symbol_select.md) - Market Watch ထဲ symbol ထည့်/ဖယ်ခြင်း
