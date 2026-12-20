# ອ່ານເວລາ session ຊື້ຂາຍຂອງ symbol

> **Request:** ອ່ານເວລາເລີ່ມແລະສິ້ນສຸດຂອງ trading session ສຳລັບ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_session_trade(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoSessionTrade` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານເວລາເລີ່ມແລະສິ້ນສຸດຂອງ trading session ສຳລັບ symbol ໃນມື້ທີ່ລະບຸ.
* **ໃຊ້ເພື່ອຫຍັງ.** ຮູ້ວ່າສາມາດສົ່ງ order ສຳລັບ symbol ໄດ້ເວລາໃດ ແລະເຂົ້າໃຈຄວາມແຕກຕ່າງລະຫວ່າງເວລາຊື້ຂາຍກັບເວລາ quote.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເພື່ອກວດເວລາທີ່ອະນຸຍາດໃຫ້ຊື້ຂາຍ, ກວດເວລາສົ່ງ order ແລະວາງຕາຕະລາງຊື້ຂາຍອັດຕະໂນມັດ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານຕາຕະລາງເວລາ trading session:

* ອ່ານເວລາ trading session ຂອງ symbol ໃນແຕ່ລະມື້
* ກວດວ່າສາມາດສົ່ງ order ໄດ້ເວລາໃດ
* ກວດທຽບເວລາຊື້ຂາຍກັບເວລາທີ່ມີ quote
* ວາງຕາຕະລາງຊື້ຂາຍອັດຕະໂນມັດ
* ເຂົ້າໃຈຊ່ວງພັກລະຫວ່າງ session
* ປະສານການເຮັດວຽກໃຫ້ກົງກັບເວລາຕະຫຼາດ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_session_trade - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Request:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (ຕ້ອງລະບຸ)          | ຊື່ symbol                  |
| `day_of_week`   | `DayOfWeek` (enum)        | ມື້ໃນອາທິດ (SUNDAY, MONDAY ແລະອື່ນໆ) |
| `session_index` | `int` (ຕ້ອງລະບຸ)          | index ຂອງ session (ສ່ວນຫຼາຍແມ່ນ 0 ສຳລັບ session ຫຼັກ) |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)     | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | ເວລາເລີ່ມ session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | ເວລາສິ້ນສຸດ session (google.protobuf.Timestamp)   |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolInfoSessionTradeData` object with `from` and `to` Timestamp fields.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ໃຫ້ໃຊ້ constants ຈາກ module market_info ໂດຍກົງ.

### `DayOfWeek`

ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SUNDAY` | 0 | ວັນອາທິດ |
| `MONDAY` | 1 | ວັນຈັນ |
| `TUESDAY` | 2 | ວັນອັງຄານ |
| `WEDNESDAY` | 3 | ວັນພຸດ |
| `THURSDAY` | 4 | ວັນພະຫັດ |
| `FRIDAY` | 5 | ວັນສຸກ |
| `SATURDAY` | 6 | ວັນເສົາ |

**ຕົວຢ່າງການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ trading session ຂອງວັນຈັນ
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"ຊ່ວງເວລາຊື້ຂາຍ: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **Timestamp format:** field `from` ແລະ `to` ແມ່ນ object `google.protobuf.Timestamp` ທີ່ມີ attribute `ວິນາທີ` ແລະ `nanos`.
* **ການອ່ານເວລາ:** ເວລາທີ່ສົ່ງກັບແມ່ນຈຳນວນວິນາທີນັບຈາກ 00:00 ຂອງມື້ທີ່ລະບຸ.
* **Index ຂອງ session:** symbol ສ່ວນໃຫຍ່ມີ session ຫຼັກພຽງ session ດຽວ (index 0). ບາງ symbol ອາດມີຫຼາຍ session ເຊັ່ນ ມີຊ່ວງພັກກາງວັນ.
* **ຫຼາຍ sessions:** ຖ້າ symbol ມີ trade session ຫຼາຍຊ່ວງຕໍ່ມື້, ໃຫ້ໃຊ້ຄ່າ `session_index` ແຕກຕ່າງກັນ (0, 1, 2...).
* **Timezone:** ເວລາອ້າງອີງຕາມ timezone ຂອງ server ຈາກ broker ບໍ່ແມ່ນ UTC.
* **ບໍ່ມີ session:** ຖ້າບໍ່ມີ session ນັ້ນ method ອາດສົ່ງກັບ error ຫຼື timestamp ທີ່ເປັນສູນ.
* **Trade vs quote session:** trade session (ເວລາທີ່ສາມາດສົ່ງ order ໄດ້) ອາດແຕກຕ່າງຈາກ quote session (ເວລາທີ່ລາຄາອັບເດດ). ໃຫ້ໃຊ້ທັງສອງ method ເພື່ອເບິ່ງຕາຕະລາງເວລາຕະຫຼາດໃຫ້ຄົບຖ້ວນ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ trading session ຂອງວັນຈັນ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ trading session ຂອງວັນຈັນ
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Trading session ວັນຈັນ:")
print(f"  ເລີ່ມ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  ສິ້ນສຸດ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) ອ່ານ trading session ຕະຫຼອດອາທິດ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "ວັນອາທິດ",
    market_info_pb2.MONDAY: "ວັນຈັນ",
    market_info_pb2.TUESDAY: "ວັນອັງຄານ",
    market_info_pb2.WEDNESDAY: "ວັນພຸດ",
    market_info_pb2.THURSDAY: "ວັນພະຫັດ",
    market_info_pb2.FRIDAY: "ວັນສຸກ",
    market_info_pb2.SATURDAY: "ວັນເສົາ"
}

print("trade session ຂອງ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} ບໍ່ມີ session")
```

### 3) ປຽບທຽບ trading session ກັບ quote session

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ trading session
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# ອ່ານ quote session
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"session ຂອງ XAUUSD ໃນວັນຈັນ:")
print(f"  ຊື້ຂາຍ: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  ເວລາ trading session ແລະ quote session ບໍ່ຄືກັນ!")
```

### 4) ກວດວ່າຕອນນີ້ຊື້ຂາຍໄດ້ຫຼືບໍ່

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """ກວດວ່າສາມາດຊື້ຂາຍໄດ້ໃນເວລານີ້ຫຼືບໍ່"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 in datetime, Monday=1 in enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # ເວລາປັດຈຸບັນເປັນວິນາທີນັບຈາກ 00:00
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # ກວດວ່າຢູ່ໃນ trading session ຫຼືບໍ່
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# ວິທີໃຊ້
if await is_trading_allowed(account, "EURUSD"):
    print("ຊື້ຂາຍໄດ້")
else:
    print("ຕະຫຼາດປິດຊື້ຂາຍ")
```

### 5) ອ່ານ session ທັງໝົດຂອງມື້ໜຶ່ງ (ກໍລະນີມີຫຼາຍ session)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """ອ່ານ trading session ທັງໝົດຂອງ symbol ໃນມື້ທີ່ລະບຸ"""
    sessions = []
    session_index = 0

    while session_index < 10:  # ສູງສຸດ 10 sessions
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # ກວດວ່າ session ໃຊ້ໄດ້ຫຼືບໍ່
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# ວິທີໃຊ້
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"ພົບ trading session {len(sessions)} ຊ່ວງ:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) ອ່ານ session ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"ອ່ານ session ສຳເລັດແລ້ວ")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_session_quote](./symbol_info_session_quote.md) - ອ່ານເວລາ quote session
* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property ປະເພດ integer ອື່ນຂອງ symbol
* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property ປະເພດ double ຂອງ symbol
