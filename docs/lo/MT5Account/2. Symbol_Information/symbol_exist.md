# ກວດວ່າມີ symbol ນີ້ຫຼືບໍ່

> **Request:** ກວດວ່າໃນແພລດຟອມຊື້ຂາຍມີ symbol ຕາມຊື່ທີ່ລະບຸຫຼືບໍ່.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_exist(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolExist` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ກວດວ່າມີ symbol ນີ້ຫຼືບໍ່ ແລະລະບຸວ່າເປັນ symbol ມາດຕະຖານຫຼື symbol ທີ່ສ້າງເອງ.
* **ໃຊ້ເພື່ອຫຍັງ.** ກວດຊື່ symbol ກ່ອນຊື້ຂາຍຫຼືອ່ານຂໍ້ມູນ.
* **ໃຊ້ເມື່ອໃດ.** ກວດກ່ອນຊື້ຂາຍຫຼືກ່ອນ subscribe ຮັບຂໍ້ມູນຂອງ symbol.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອກວດສອບ symbol

* ກວດວ່າມີ symbol ຢູ່ໃນແພລດຟອມຫຼືບໍ່
* ແຍກ symbol ມາດຕະຖານອອກຈາກ symbol ທີ່ສ້າງເອງ
* ກວດຄ່າທີ່ຜູ້ໃຊ້ປ້ອນ
* ປ້ອງກັນ errors ເມື່ອອ່ານ symbol ທີ່ບໍ່ມີ
* ກວດກ່ອນຊື້ຂາຍ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_exist - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Reply:**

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

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (ຕ້ອງລະບຸ)        | ຊື່ symbol ທີ່ຕ້ອງການກວດ                                    |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `SymbolExistData`

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | ເປັນ True ຖ້າມີ symbol ນີ້                            |
| `is_custom` | `bool` | `bool`      | ເປັນ True ຖ້າເປັນ symbol ທີ່ສ້າງເອງ (ບໍ່ແມ່ນ symbol ມາດຕະຖານ)          |

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ.
* **ແຍກຕົວພິມໃຫຍ່/ນ້ອຍ:** ຊື່ symbol ແຍກຕົວພິມໃຫຍ່ກັບຕົວພິມນ້ອຍ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດວ່າມີ symbol ຫຼືບໍ່

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] ມີ EURUSD ({symbol_type})")
    else:
        print("[ERROR] ບໍ່ມີ EURUSD")
```

### 2) ກວດ symbol ກ່ອນຊື້ຂາຍ

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """ກວດວ່າມີ symbol ກ່ອນຊື້ຂາຍ"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] ບໍ່ມີ symbol {symbol}")
        return False

    print(f"[OK] ກວດສອບ symbol {symbol} ແລ້ວ")
    return True

# ວິທີໃຊ້:
if await validate_symbol(account, "EURUSD"):
    # ສົ່ງ order
    pass
```

### 3) ກວດຫຼາຍ symbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """ກວດວ່າມີ symbol ໃດແດ່"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # ສະແດງຜົນລັບ
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ມີຢູ່' if exists else 'ບໍ່ພົບ'}")

    return results

# ວິທີໃຊ້:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) ຄັດເລືອກ symbol ທີ່ໃຊ້ໄດ້

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """ຄັດ symbol ທີ່ບໍ່ມີອອກ"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] ມີ symbol ທີ່ໃຊ້ໄດ້ {len(valid_symbols)} ລາຍການ ຈາກທັງໝົດ {len(symbols)} ລາຍການ")
    return valid_symbols

# ວິທີໃຊ້:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) ກວດຫາ symbol ທີ່ສ້າງເອງ

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """ກວດປະເພດ symbol (ມາດຕະຖານ/ສ້າງເອງ/ບໍ່ພົບ)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# ວິທີໃຊ້:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"ປະເພດຂອງ EURUSD: {symbol_type}")
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ກວດວ່າມີ symbol ຢ່າງວ່ອງໄວ

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """ກວດໄວໆວ່າມີ symbol ຫຼືບໍ່"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 ອ່ານຕໍ່

* [symbols_total](./symbols_total.md) - ອ່ານຈຳນວນ symbol ທັງໝົດ
* [symbol_name](./symbol_name.md) - ອ່ານຊື່ symbol ຕາມ index
* [symbol_select](./symbol_select.md) - ເພີ່ມຫຼືເອົາ symbol ອອກຈາກ Market Watch
