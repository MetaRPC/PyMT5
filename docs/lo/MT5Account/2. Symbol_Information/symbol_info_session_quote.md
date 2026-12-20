# ອ່ານເວລາ quote session ຂອງ symbol

> **Request:** ອ່ານເວລາເລີ່ມແລະສິ້ນສຸດຂອງ quote session ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_session_quote(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoSessionQuote` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານເວລາເລີ່ມແລະສິ້ນສຸດຂອງ quote session ສຳລັບ symbol ໃນມື້ທີ່ລະບຸ.
* **ໃຊ້ເພື່ອຫຍັງ.** ຮູ້ວ່າຈະຮັບ quote ຂອງ symbol ໄດ້ເວລາໃດ ແລະຮູ້ຊ່ວງເວລາເປີດຕະຫຼາດ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເພື່ອກວດວ່າ symbol ມີ quote ຫຼືບໍ່, ວາງແຜນເວລາຊື້ຂາຍອັດຕະໂນມັດ ແລະກວດເວລາເປີດຕະຫຼາດ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານຕາຕະລາງເວລາ quote session:

* ອ່ານເວລາ quote session ຂອງ symbol ໃນແຕ່ລະມື້
* ກວດວ່າມີການອັບເດດລາຄາໃນຊ່ວງເວລາໃດ
* ກວດເວລາເປີດແລະປິດຕະຫຼາດ
* ວາງຕາຕະລາງຕິດຕາມ quote
* ເຂົ້າໃຈຊ່ວງພັກລະຫວ່າງ session
* ຈັດເວລາໃຫ້ກົງກັບ trading session

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_session_quote - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Request:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Reply:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolInfoSessionQuoteData` object with `from` and `to` Timestamp fields.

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

# ອ່ານ quote session ຂອງວັນຈັນ
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"ເລີ່ມ: {getattr(session, 'from').seconds}s, ສິ້ນສຸດ: {session.to.seconds}s")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **Timestamp format:** field `from` ແລະ `to` ແມ່ນ object `google.protobuf.Timestamp` ທີ່ມີ attribute `ວິນາທີ` ແລະ `nanos`.
* **ການອ່ານເວລາ:** ເວລາທີ່ສົ່ງກັບແມ່ນຈຳນວນວິນາທີນັບຈາກ 00:00 ຂອງມື້ທີ່ລະບຸ.
* **Index ຂອງ session:** symbol ສ່ວນໃຫຍ່ມີ session ຫຼັກພຽງ session ດຽວ (index 0). ບາງ symbol ອາດມີຫຼາຍ session ເຊັ່ນ ມີຊ່ວງພັກກາງວັນ.
* **ຫຼາຍ sessions:** ຖ້າ symbol ມີ quote session ຫຼາຍຊ່ວງຕໍ່ມື້, ໃຫ້ໃຊ້ຄ່າ `session_index` ແຕກຕ່າງກັນ (0, 1, 2...).
* **Timezone:** ເວລາອ້າງອີງຕາມ timezone ຂອງ server ຈາກ broker ບໍ່ແມ່ນ UTC.
* **ບໍ່ມີ session:** ຖ້າບໍ່ມີ session ນັ້ນ method ອາດສົ່ງກັບ error ຫຼື timestamp ທີ່ເປັນສູນ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ quote session ຂອງວັນຈັນ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ quote session ຂອງວັນຈັນ
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Quote session ວັນຈັນ:")
print(f"  ເລີ່ມ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  ສິ້ນສຸດ: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) ອ່ານ quote session ຕະຫຼອດອາທິດ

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

print("quote session ຂອງ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) ແປງ timestamp ເປັນເວລາທີ່ອ່ານງ່າຍ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """ແປງ protobuf Timestamp ເປັນ datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# ອ່ານ session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# ແປງເປັນ object ເວລາ
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"quote session: {from_time} - {to_time}")
# ຜົນທີ່ພິມອອກ: Quote session: 00:00:00 - 23:59:59
```

### 4) ກວດວ່າ symbol ມີ quote session ໃນມື້ທີ່ລະບຸຫຼືບໍ່

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """ກວດວ່າ symbol ມີ quote session ໃນມື້ທີ່ລະບຸຫຼືບໍ່"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # ກວດວ່າເວລາຂອງ session ໃຊ້ໄດ້ (ບໍ່ເປັນສູນ)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# ວິທີໃຊ້
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD ມີ quote ໃນວັນເສົາ")
else:
    print("EURUSD ບໍ່ມີ quote ໃນວັນເສົາ")
```

### 5) ອ່ານ session ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"ອ່ານ session ສຳເລັດແລ້ວ")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 6) ກວດຫາ session ຫຼາຍຊ່ວງ (ລວມຊ່ວງພັກກາງວັນ)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """ອ່ານ quote session ທັງໝົດຂອງ symbol ໃນມື້ທີ່ລະບຸ"""
    sessions = []
    session_index = 0

    while session_index < 10:  # ສູງສຸດ 10 sessions
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"ພົບ quote session {len(sessions)} ຊ່ວງ:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_session_trade](./symbol_info_session_trade.md) - ອ່ານເວລາ session ຊື້ຂາຍ
* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property ປະເພດ integer ອື່ນຂອງ symbol
* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property ປະເພດ double ຂອງ symbol
