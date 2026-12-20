# ເພີ່ມຫຼືເອົາ symbol ອອກຈາກ Market Watch

> **Request:** ເພີ່ມ symbol ເຂົ້າ Market Watch ຫຼືເອົາອອກ ເພື່ອໃຫ້ຊື້ຂາຍແລະ subscribe ຮັບຂໍ້ມູນໄດ້.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_select(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolSelect` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ເພີ່ມ symbol ເຂົ້າ Market Watch ຫຼືເອົາອອກ (ເພື່ອເປີດຫຼືປິດການໃຊ້ symbol ສຳລັບຊື້ຂາຍແລະ subscribe ຂໍ້ມູນ).
* **ໃຊ້ເພື່ອຫຍັງ.** ຕ້ອງເພີ່ມ symbol ໃສ່ Market Watch ກ່ອນຈຶ່ງຈະຊື້ຂາຍຫຼື subscribe ຂໍ້ມູນໄດ້ ເພາະ MT5 ໃຫ້ເຮັດວຽກກັບ symbol ທີ່ຢູ່ໃນ Market Watch ເທົ່ານັ້ນ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ກ່ອນເຮັດທຸລະກຳຫຼື subscribe ຂໍ້ມູນຂອງ symbol ແລະເມື່ອຈະລຶບ symbol ທີ່ບໍ່ໃຊ້ແລ້ວ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອຈັດການ Market Watch:

* ເພີ່ມ symbol ໃສ່ Market Watch ກ່ອນຊື້ຂາຍ
* ເປີດໃຊ້ symbol ເພື່ອ subscribe ຮັບ quote
* ເອົາ symbol ທີ່ບໍ່ໃຊ້ອອກ ເພື່ອຫຼຸດພາລະການເຮັດວຽກ
* ຕັ້ງຄ່າສະພາບແວດລ້ອມການຊື້ຂາຍຜ່ານ code
* ຈັດລະບຽບ Market Watch ຫຼັງຈາກຈົບ session ຊື້ຂາຍ
* ກວດວ່າມີ symbol ພ້ອມໃຊ້ງານຫຼືບໍ່

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_select - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Request:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Reply:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (ຕ້ອງລະບຸ)        | ຊື່ symbol (ເຊັ່ນ "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (ຕ້ອງລະບຸ)       | `True` = ເພີ່ມເຂົ້າ Market Watch, `False` = ເອົາອອກ          |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` ຖ້າດຳເນີນການສຳເລັດ, `False` ຖ້າບໍ່ສຳເລັດ         |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolSelectData` ທີ່ລະບຸວ່າດຳເນີນການສຳເລັດຫຼືບໍ່.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ

method ນີ້ບໍ່ໄດ້ໃຊ້ enums.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ຕ້ອງເຮັດກ່ອນຊື້ຂາຍ:** symbol ຕ້ອງຢູ່ໃນ Market Watch ກ່ອນຈຶ່ງຈະຊື້ຂາຍຫຼື subscribe ຂໍ້ມູນຂອງມັນໄດ້.
* **ຄຳສັ່ງທີ່ເອີ້ນຊ້ຳໄດ້:** ຖ້າເພີ່ມ symbol ທີ່ຢູ່ແລ້ວ ຫຼືເອົາ symbol ທີ່ຖືກເອົາອອກແລ້ວອອກອີກ ກໍຍັງສົ່ງກັບຜົນສຳເລັດ.
* **symbol ທີ່ບໍ່ມີ:** ຖ້າເລືອກ symbol ທີ່ບໍ່ມີ method ຈະສົ່ງ `success=False` ກັບມາ.
* **ການຈັດການ Market Watch:** ໃຊ້ method ນີ້ເພື່ອຈັດການຜ່ານ code ວ່າຈະສະແດງ symbol ໃດໃນ MT5.
* **ປະສິດທິພາບ:** ການເອົາ symbol ທີ່ບໍ່ໃຊ້ອອກຈາກ Market Watch ຊ່ວຍໃຫ້ເຮັດວຽກໄວຂຶ້ນ ແລະຫຼຸດການໃຊ້ network.
* **ກຸ່ມ symbol:** broker ບາງລາຍຈັດ symbol ເປັນກຸ່ມ ຈຶ່ງຄວນໃສ່ຊື່ symbol ໃຫ້ຖືກທັງໝົດ ລວມເຖິງ suffix ດ້ວຍ.
* **ແຍກຕົວພິມໃຫຍ່/ນ້ອຍ:** ຊື່ symbol ແຍກຕົວພິມໃຫຍ່ກັບຕົວພິມນ້ອຍ (ສ່ວນຫຼາຍໃຊ້ຕົວພິມໃຫຍ່).
* **ການກວດຜົນສຳເລັດ:** ກວດ `data.success` ທຸກຄັ້ງ ເພື່ອຢືນຢັນວ່າດຳເນີນການສຳເລັດ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ເພີ່ມ symbol ເຂົ້າ Market Watch (RECOMMENDED)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """ເພີ່ມ symbol ໃສ່ Market Watch ກ່ອນຊື້ຂາຍ"""

    # ເພີ່ມ symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"ເພີ່ມ {symbol} ເຂົ້າ Market Watch ແລ້ວ")
        return True
    else:
        print(f"ເພີ່ມ {symbol} ເຂົ້າ Market Watch ບໍ່ສຳເລັດ")
        return False

# ວິທີໃຊ້
success = await add_to_market_watch(account, "EURUSD")
```

### 2) ເອົາ symbol ອອກຈາກ Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """ເອົາ symbol ທີ່ບໍ່ໃຊ້ແລ້ວອອກຈາກ Market Watch"""

    # ເອົາ symbol ອອກ
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"ເອົາ {symbol} ອອກຈາກ Market Watch ແລ້ວ")
        return True
    else:
        print(f"ເອົາ {symbol} ອອກບໍ່ສຳເລັດ")
        return False

# ວິທີໃຊ້
await remove_from_market_watch(account, "GBPJPY")
```

### 3) ເພີ່ມ symbol ຫຼາຍລາຍການພ້ອມ error-handling

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """ເພີ່ມ symbol ຫຼາຍລາຍການເຂົ້າ Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nເພີ່ມສຳເລັດ: {len(results['added'])}, ລົ້ມເຫຼວ: {len(results['failed'])}")
    return results

# ວິທີໃຊ້
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) ຕັ້ງຄ່າສະພາບແວດລ້ອມການຊື້ຂາຍ

```python
async def setup_trading_symbols(account: MT5Account):
    """ຕັ້ງຄ່າ symbol ກ່ອນເລີ່ມ session ຊື້ຂາຍ"""

    # ກຳນົດ symbol ທີ່ຕ້ອງໃຊ້
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("ກຳລັງຕັ້ງຄ່າສະພາບແວດລ້ອມການຊື້ຂາຍ...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} ພ້ອມແລ້ວ")
        else:
            print(f"  {symbol} ລົ້ມເຫຼວ - ກວດຊື່ symbol")
            return False

    print("symbol ທັງໝົດພ້ອມຊື້ຂາຍແລ້ວ!")
    return True

# ວິທີໃຊ້
if await setup_trading_symbols(account):
    print("ກຳລັງເລີ່ມ strategy ຊື້ຂາຍ...")
```

### 5) ລຶບ symbol ທີ່ບໍ່ໃຊ້

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """ເອົາ symbol ທັງໝົດອອກ ຍົກເວັ້ນລາຍການທີ່ລະບຸ"""

    # ອ່ານ symbol ທັງໝົດ ທີ່ຢູ່ໃນ Market Watch ຕອນນີ້

    # ອ່ານຈຳນວນ symbol ທັງໝົດ
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # ເກັບຊື່ທັງໝົດກ່ອນ: index ຈະປ່ຽນເມື່ອເອົາ symbol ອອກ,
    # ຈຶ່ງຢ່າເອົາ symbol ອອກລະຫວ່າງໄລ່ລາຍຊື່ຕາມ index.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # ຈາກນັ້ນຄ່ອຍເອົາ symbol ທີ່ບໍ່ຢູ່ໃນລາຍຊື່ keep ອອກ ໂດຍໃຊ້ loop ແຍກຕ່າງຫາກ
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"ເອົາອອກແລ້ວ: {symbol}")

    print(f"\nເອົາ symbol {len(removed)} ລາຍການອອກຈາກ Market Watch ແລ້ວ")
    return removed

# ວິທີໃຊ້
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) ກວດການເລືອກ symbol ໂດຍກຳນົດ timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """ເລືອກ symbol ໂດຍກຳນົດ timeout"""

    # ຄຳນວນ deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "ເພີ່ມເຂົ້າ" if select else "ເອົາອອກຈາກ"
        verb = "ເພີ່ມ" if select else "ເອົາອອກ"
        if data.success:
            print(f"{symbol} {action} ໃນ Market Watch")
        else:
            print(f"{verb} {symbol} ບໍ່ສຳເລັດ")

        return data.success

    except Exception as e:
        print(f"ເກີດ timeout ຫຼື error ໃນຂະນະເລືອກ {symbol}: {e}")
        return False

# ວິທີໃຊ້
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) ກຽມ symbol ສຳລັບ strategy

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    ກຽມ Market Watch ໃຫ້ພ້ອມສຳລັບ strategy ຊື້ຂາຍ

     Arguments:
        strategy_symbols: dict ຮູບແບບ {symbol: should_select}
    """

    print("ກຳລັງຕັ້ງຄ່າ Market Watch ສຳລັບ strategy...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "ກຳລັງເພີ່ມ" if should_select else "ກຳລັງເອົາອອກ"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "ເຂົ້າໃນ" if should_select else "ອອກຈາກ"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nຜົນລັບ: ສຳເລັດ {success_count} ລາຍການ, ລົ້ມເຫຼວ {fail_count} ລາຍການ")

    if fail_count > 0:
        print("[WARNING] ຈັດການ symbol ບາງລາຍການບໍ່ສຳເລັດ — ກະລຸນາກວດຊື່ symbol")
        return False

    return True

# ວິທີໃຊ້
strategy_config = {
    "EURUSD": True,   # ເພີ່ມ
    "GBPUSD": True,   # ເພີ່ມ
    "USDJPY": True,   # ເພີ່ມ
    "XAUUSD": False,  # ເອົາອອກ
    "BTCUSD": False   # ເອົາອອກ
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("ຕັ້ງຄ່າ Market Watch ສຳເລັດແລ້ວ!")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_exist](./symbol_exist.md) - ກວດວ່າມີ symbol ນີ້ໃນ server ຫຼືບໍ່
* [symbol_name](./symbol_name.md) - ອ່ານຊື່ symbol ຕາມ index
* [symbols_total](./symbols_total.md) - ອ່ານຈຳນວນ symbol ທັງໝົດ
* [symbol_info_tick](./symbol_info_tick.md) - ອ່ານ tick ຂອງ symbol (ຕ້ອງເລືອກ symbol ກ່ອນ)
