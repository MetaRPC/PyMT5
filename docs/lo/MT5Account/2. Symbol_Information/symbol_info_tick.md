# ອ່ານ tick ປັດຈຸບັນຂອງ symbol

> **Request:** ອ່ານຂໍ້ມູນ tick ປັດຈຸບັນຂອງ symbol (Bid, Ask, Last, Volume ແລະເວລາ).

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_tick(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoTick` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານ snapshot tick ລ່າສຸດຂອງ symbol ພ້ອມລາຄາ bid/ask, volume ແລະເວລາ.
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານລາຄາຕະຫຼາດແບບ real-time ສຳລັບ quote, ຄຳນວນ spread ແລະກວດວ່າຂໍ້ມູນຍັງທັນສະໄໝກ່ອນຊື້ຂາຍ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເມື່ອຕ້ອງການອ່ານ tick ຄັ້ງດຽວ. ຖ້າຕ້ອງການອັບເດດຕໍ່ເນື່ອງ ໃຫ້ໃຊ້ streaming method `on_symbol_tick()`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານຂໍ້ມູນຕະຫຼາດປັດຈຸບັນ:

* ສະແດງລາຄາ bid/ask ແບບ live ໃນ UI
* ຄຳນວນ spread ປັດຈຸບັນ
* ກວດວ່າ quote ຍັງທັນສະໄໝຫຼືບໍ່ (ອາຍຸຂອງ tick)
* ອ່ານລາຄາຊື້ຂາຍລ່າສຸດແລະ volume
* ກວດຄວາມຖືກຕ້ອງຂອງຂໍ້ມູນຕະຫຼາດກ່ອນສົ່ງ order
* ຕິດຕາມ timestamp ຂອງ tick ເພື່ອກວດ latency

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_tick - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Request:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Reply:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (ຕ້ອງລະບຸ)        | ຊື່ symbol          |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | Type | Python Type | ຄຳອະທິບາຍ |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick time, Unix timestamp in the broker server's time zone (ວິນາທີ)           |
| `time_utc`    | `int64`  | `int`       | ຄ່າ `time` ໃນ UTC (ເວລາຂະນະດຽວກັນ)    |
| `bid`         | `double` | `float`     | ລາຄາ Bid ທີ່ດີທີ່ສຸດໃນປັດຈຸບັນ                           |
| `ask`         | `double` | `float`     | ລາຄາ Ask ທີ່ດີທີ່ສຸດໃນປັດຈຸບັນ                           |
| `last`        | `double` | `float`     | ລາຄາ deal ລ່າສຸດ (if applicable)                  |
| `volume`      | `uint64` | `int`       | Tick volume (ຈຳນວນ tick)                    |
| `time_msc`    | `int64`  | `int`       | Tick time in the broker server's time zone (milliວິນາທີ)      |
| `time_msc_utc`| `int64`  | `int`       | ຄ່າ `time_msc` ໃນ UTC (ເວລາຂະນະດຽວກັນ)|
| `flags`       | `uint32` | `int`       | bitmask ຂອງ tick flags (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | volume ຈິງ (if provided by broker)              |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `MrpcMqlTick` object with all tick data fields.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ການ synchronize symbol:** ຕ້ອງເລືອກ symbol ແລະ synchronize ຂໍ້ມູນກ່ອນຈຶ່ງຈະໄດ້ຄ່າທີ່ໃຊ້ໄດ້. ຖ້າ bid/ask ເປັນສູນ ໃຫ້ເອີ້ນ `symbol_select()` ແລະ `symbol_is_synchronized()` ກ່ອນ.
* **ຟິວເວລາ:** `time` (ວິນາທີ) ແລະ `time_msc` (ມິລລິວິນາທີ) ແມ່ນ Unix timestamp ໃນເຂດເວລາຂອງ server broker. ໃຊ້ `time_utc` / `time_msc_utc` ເພື່ອໄດ້ເວລາດຽວກັນໃນ UTC.
* **ການຄຳນວນ Spread:** Spread = `ask - bid`. ລາຄາກາງ = `(ask + bid) / 2`.
* **ຟິວ volume:** `volume` ແມ່ນຈຳນວນ tick (uint64), ສ່ວນ `volume_real` ແມ່ນ volume ຊື້ຂາຍຈິງ (double).
* **ຟິວ flags:** bitmask ທີ່ລະບຸການປ່ຽນແປງຂອງ tick (ລາຄາ bid, ask, last ຫຼື volume).
* **ກວດຄວາມທັນສະໄໝ:** ປຽບທຽບ `time` ກັບ timestamp ປັດຈຸບັນ ເພື່ອກວດຫາຂໍ້ມູນທີ່ເກົ່າແລ້ວ.
* **ຄ່າເປັນສູນ:** ຖ້າຄ່າ tick ເປັນສູນ symbol ອາດຍັງບໍ່ synchronize ຫຼືຍັງບໍ່ຖືກເລືອກ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ Bid/Ask ແລະ Spread ປັດຈຸບັນ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ tick ປັດຈຸບັນ
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  ລາຄາກາງ: {(tick.bid + tick.ask) / 2}")
```

### 2) ກວດວ່າ tick ເປັນຂໍ້ມູນລ່າສຸດຫຼືບໍ່

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# ອ່ານ tick ແລະກວດອາຍຸຂໍ້ມູນ
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"ອາຍຸຂອງ tick: {age_seconds} ວິນາທີ")

    if age_seconds > 5:
        print("Warning: ຂໍ້ມູນ tick ອາດເກົ່າແລ້ວ!")
    else:
        print("ຂໍ້ມູນ tick ຍັງໃໝ່")
else:
    print("ບໍ່ມີເວລາ tick")
```

### 3) ກວດໃຫ້ແນ່ໃຈວ່າ symbol synchronize ແລ້ວກ່ອນອ່ານ tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# ກວດວ່າຂໍ້ມູນ symbol synchronize ແລ້ວຫຼືບໍ່
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"ຂໍ້ມູນ {symbol} ຍັງບໍ່ synchronize, ກຳລັງເລືອກ symbol...")

    # ເລືອກ symbol
    await account.symbol_select(symbol, True)

    # ລໍຖ້າການ synchronize
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"ສະຖານະ synchronize: {sync_status.is_synchronized}")

# ຈາກນັ້ນອ່ານ tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) ສະແດງຂໍ້ມູນ volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ tick ພ້ອມຂໍ້ມູນ volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"ຂໍ້ມູນ volume:")
print(f"  Tick volume (ຈຳນວນ): {tick.volume}")
print(f"  volume ຈິງ: {tick.volume_real}")
print(f"  ລາຄາຊື້ຂາຍລ່າສຸດ: {tick.last}")
```

### 5) ແປງ timestamp ເປັນຮູບແບບເວລາທີ່ອ່ານງ່າຍ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# ອ່ານ tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# ແປງ timestamp
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"ເວລາ tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"ເວລາ tick (ms): {time_msc_dt.isoformat()}")
    print(f"ຄວາມລະອຽດເປັນມິນລິວິນາທີ: {tick.time_msc_utc % 1000}ms")
```

### 6) ອ່ານ tick ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ສ້າງ event ສຳລັບຢຸດການເຮັດວຽກ
cancel_event = asyncio.Event()

# ກຳນົດ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"ອ່ານ tick ແລ້ວ: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 7) ກວດຂໍ້ມູນ tick ກ່ອນຊື້ຂາຍ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """ກວດວ່າຂໍ້ມູນ tick ໃໝ່ແລະໃຊ້ຊື້ຂາຍໄດ້"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # ກວດວ່າ Bid/Ask ບໍ່ເປັນສູນ
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ລາຄາບໍ່ຖືກຕ້ອງ: bid={tick.bid}, ask={tick.ask}")
            return False

        # ກວດ Spread ຢູ່ໃນລະດັບເໝາະສົມ (ບໍ່ເປັນສູນ ແລະບໍ່ກວ້າງເກີນໄປ)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread ບໍ່ຖືກຕ້ອງ: {spread}")
            return False

        # ກວດວ່າ tick ຍັງໃໝ່ (ອາຍຸບໍ່ເກີນ 10 ວິນາທີ)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"ຂໍ້ມູນ tick ເກົ່າເກີນໄປ: {age} ວິນາທີ")
                return False

        print(f"ກວດຂໍ້ມູນ tick ຜ່ານແລ້ວ")
        return True

    except Exception as e:
        print(f"error ໃນການກວດສອບ: {e}")
        return False

# ວິທີໃຊ້
if await validate_tick(account, "EURUSD"):
    print("ພ້ອມສົ່ງ order")
else:
    print("ການກວດຂໍ້ມູນ tick ບໍ່ຜ່ານ, ຈຶ່ງຊື້ຂາຍບໍ່ໄດ້")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_is_synchronized](./symbol_is_synchronized.md) - ກວດສະຖານະການ synchronize ຂອງ symbol
* [symbol_select](./symbol_select.md) - ເລືອກຫຼືຍົກເລີກການເລືອກ symbol ໃນ Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - subscribe ຮັບການອັບເດດ tick ແບບ real-time
* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property ປະເພດ double ຂອງ symbol
