# ກວດວ່າຂໍ້ມູນ symbol synchronize ກັບ server ແລ້ວຫຼືບໍ່

> **Request:** ກວດວ່າຂໍ້ມູນ symbol synchronize ກັບ server ແລ້ວຫຼືຍັງ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_is_synchronized(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolIsSynchronized` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ກວດວ່າຂໍ້ມູນຕະຫຼາດຂອງ symbol ໄດ້ synchronize ກັບ server ຂອງ broker ແລ້ວຫຼືບໍ່.
* **ໃຊ້ເພື່ອຫຍັງ.** ກວດໃຫ້ແນ່ໃຈວ່າຂໍ້ມູນຂອງ symbol ຖືກຕ້ອງແລະເປັນປັດຈຸບັນ ກ່ອນອ່ານລາຄາຫຼືສົ່ງ order.
* **ໃຊ້ເມື່ອໃດ.** ຫຼັງຈາກເລືອກ symbol, ກ່ອນອ່ານຂໍ້ມູນ tick ຫຼືເມື່ອກວດວ່າ symbol ພ້ອມໃຊ້ງານຫຼືບໍ່.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອກວດວ່າຂໍ້ມູນຂອງ symbol ພ້ອມໃຊ້ງານຫຼືບໍ່:

* ກວດສະຖານະການ synchronize ຂໍ້ມູນ symbol ກ່ອນຊື້ຂາຍ
* ກວດຂໍ້ມູນ symbol ຫຼັງຈາກເອີ້ນ `symbol_select()`
* ຢືນຢັນວ່າຂໍ້ມູນ tick ເປັນຂໍ້ມູນປັດຈຸບັນແລະໃຊ້ໄດ້
* ຊອກຫາສາເຫດເມື່ອຂໍ້ມູນຕະຫຼາດຂາດຫາຍຫຼືເກົ່າແລ້ວ
* ຂຽນ logic ໃຫ້ລອງເລືອກ symbol ຊ້ຳເມື່ອເກີດບັນຫາ
* ກວດວ່າ symbol ເຊື່ອມຕໍ່ໄດ້ກ່ອນເຮັດວຽກ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_is_synchronized - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Request:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (ຕ້ອງລະບຸ)        | ຊື່ symbol ທີ່ຕ້ອງການກວດ                                    |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | Type | Python Type | ຄຳອະທິບາຍ |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | ເປັນ True ຖ້າຂໍ້ມູນ symbol synchronize ແລ້ວ        |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolIsSynchronizedData` object with `synchronized` boolean field.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ອ່ານຄ່າ:** object ທີ່ສົ່ງກັບມີ field `synchronized` field (ບໍ່ແມ່ນ `is_synchronized`).
* **ການເລືອກ symbol:** ຖ້າ `synchronized` ເປັນ `False`, ໃຫ້ເອີ້ນ `symbol_select(symbol, True)` ເພື່ອເພີ່ມ symbol ເຂົ້າ Market Watch.
* **Synchronization delay:** ຫຼັງຈາກເລືອກ symbol ແລ້ວ ຂໍ້ມູນອາດໃຊ້ເວລາ 1-2 ວິນາທີກ່ອນຈະ synchronize ສຳເລັດ.
* **logic ສຳລັບລອງໃໝ່:** ໃຊ້ວິທີ polling ໂດຍເພີ່ມໄລຍະພັກລະຫວ່າງການກວດແຕ່ລະຄັ້ງ ເມື່ອລໍຖ້າການ synchronize.
* **ການຂຶ້ນກັບ tick data:** ຖ້າຂໍ້ມູນຍັງບໍ່ synchronize, `symbol_info_tick()` ອາດສົ່ງຄ່າສູນຫຼືຄ່າທີ່ເກົ່າແລ້ວກັບມາ.
* **ບໍ່ແມ່ນ error:** ການສົ່ງ `False` ກັບມາແມ່ນສະຖານະປົກກະຕິ ບໍ່ແມ່ນ error.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດວ່າຂໍ້ມູນ symbol synchronize ແລ້ວຫຼືບໍ່

```python

# ກວດການ synchronize status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("ຂໍ້ມູນ symbol synchronize ແລ້ວ")
else:
    print("ຂໍ້ມູນ symbol ຍັງບໍ່ synchronize")
```

### 2) ກວດໃຫ້ແນ່ໃຈວ່າ symbol synchronize ແລ້ວກ່ອນອ່ານ tick

```python

async def get_synchronized_tick(account, symbol: str):
    """ອ່ານຂໍ້ມູນ tick ສະເພາະເມື່ອ symbol synchronize ແລ້ວ"""

    # ກວດການ synchronize
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"ຂໍ້ມູນ {symbol} ຍັງບໍ່ synchronize, ກຳລັງເລືອກ symbol...")

        # ເລືອກ symbol
        await account.symbol_select(symbol, True)

        # ລໍຖ້າໃຫ້ synchronize ສັກຄູ່
        import asyncio
        await asyncio.sleep(1)

        # ກວດຊ້ຳ
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"ລົ້ມເຫຼວ to synchronize {symbol}")

    # ຕອນນີ້ສາມາດອ່ານ tick ໄດ້
    tick = await account.symbol_info_tick(symbol)
    return tick

# ວິທີໃຊ້
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) ລໍຖ້າການ synchronize ໂດຍກຳນົດ timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """ລໍຖ້າໃຫ້ symbol synchronize ໂດຍກຳນົດ timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # ກວດສະຖານະປັດຈຸບັນ
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronize ແລ້ວ")
            return True

        # ກວດ timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout ໃນຂະນະລໍຖ້າ synchronize {symbol}")
            return False

        # ພັກກ່ອນກວດຄັ້ງຕໍ່ໄປ
        await asyncio.sleep(check_interval)

# ວິທີໃຊ້
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("ພ້ອມຊື້ຂາຍ")
else:
    print("ບໍ່ມີ symbol ພ້ອມໃຊ້")
```

### 4) ກວດຫຼາຍ symbol ໃນຄັ້ງດຽວ

```python

async def check_symbols_sync(account, symbols: list[str]):
    """ກວດສະຖານະການ synchronize ຂອງຫຼາຍ symbol"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"ເກີດ error ໃນການກວດ {symbol}: {e}")
            results[symbol] = False

    # ສະແດງຜົນລັບ
    print(f"{'symbol':<10} {'ສະຖານະ':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# ວິທີໃຊ້
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) ເລືອກ symbol ແລ້ວລໍຖ້າຈົນ synchronize

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """ເລືອກ symbol ແລະລໍຖ້າການ synchronize"""

    # ກວດກ່ອນວ່າ synchronize ແລ້ວຫຼືຍັງ
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} synchronize ແລ້ວ")
        return True

    # ເລືອກ symbol
    print(f"ກຳລັງເລືອກ {symbol}...")
    await account.symbol_select(symbol, True)

    # ລອງຊ້ຳໂດຍເພີ່ມໄລຍະລໍຖ້າທຸກຄັ້ງ
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronize ແລ້ວ after {attempt + 1} attempt(s)")
            return True

        print(f"ຄັ້ງທີ {attempt + 1}/{max_retries}: ຍັງລໍຖ້າ...")

    print(f"synchronize {symbol} ບໍ່ສຳເລັດຫຼັງຈາກລອງ {max_retries} ຄັ້ງ")
    return False

# ວິທີໃຊ້
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) ກວດການ synchronize ໂດຍກຳນົດ timeout parameter

```python
from datetime import datetime, timedelta, timezone

# ກຳນົດ deadline ສຳລັບການເອີ້ນ method
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("ຂໍ້ມູນ symbol synchronize ແລ້ວ")
    else:
        print("symbol ຕ້ອງ synchronize")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 7) ກວດຄວາມພ້ອມກ່ອນເຮັດທຸລະກຳ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # ຂັ້ນທີ 1: ກວດວ່າມີ symbol
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"ບໍ່ມີ symbol {symbol}")
        return False
    print(f"ມີ symbol ນີ້")

    # ຂັ້ນທີ 2: ກວດວ່າເລືອກ symbol ແລ້ວຫຼືບໍ່
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"ຍັງບໍ່ໄດ້ເລືອກ symbol, ກຳລັງເພີ່ມເຂົ້າ Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # ຂັ້ນທີ 3: ກວດການ synchronize
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"ກຳລັງລໍຖ້າການ synchronize...")

        # ລໍຖ້າສູງສຸດ 5 ວິນາທີ
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"synchronize symbol {symbol} ບໍ່ສຳເລັດ")
            return False

    print(f"symbol {symbol} ພ້ອມຊື້ຂາຍແລ້ວ")
    return True

# ວິທີໃຊ້
if await validate_symbol_ready(account, "EURUSD"):
    # ພ້ອມສົ່ງ order ໄດ້ຢ່າງປອດໄພ
    print("ກຳລັງດຳເນີນການຊື້ຂາຍ...")
else:
    print("ຊື້ຂາຍບໍ່ໄດ້ - symbol ຍັງບໍ່ພ້ອມ")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_select](./symbol_select.md) - ເລືອກຫຼືຍົກເລີກການເລືອກ symbol ໃນ Market Watch
* [symbol_exist](./symbol_exist.md) - ກວດວ່າມີ symbol
* [symbol_info_tick](./symbol_info_tick.md) - ອ່ານ tick ປັດຈຸບັນ (requires synchronized symbol)
* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property integer ຂອງ symbol
