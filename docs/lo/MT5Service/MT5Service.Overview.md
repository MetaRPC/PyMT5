# MT5Service — ພາບລວມ API ລະດັບກາງ

---

## ⚠️ ຂໍ້ຄວນເຂົ້າໃຈທີ່ສຳຄັນ

**MT5Service ເປັນຊັ້ນກາງດ້ານສະຖາປັດຕະຍະກຳ** — ຢູ່ລະຫວ່າງ MT5Account (gRPC protobuf) ແລະ MT5Sugar (logic ທາງທຸລະກິດ).

### ສະຖາປັດຕະຍະກຳ 3 ຊັ້ນ:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ logic ທາງທຸລະກິດ, ຮູບແບບທີ່ພ້ອມໃຊ້, ຄຳສັ່ງໃນແຖວດຽວ       │
└────────────────────┬─────────────────────────────────────┘
                     │  ເອີ້ນໃຊ້ method ຂອງ Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ ດຶງຂໍ້ມູນຈາກ protobuf ມາເປັນ dataclass                 │
│ (ບາງ method ເພີ່ມປະໂຫຍດ, ບາງ method ພຽງສົ່ງຜ່ານ)          │
└────────────────────┬─────────────────────────────────────┘
                     │  ເອີ້ນໃຊ້ method ຂອງ Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ ເອີ້ນ gRPC ໂດຍກົງ ແລະສົ່ງກັບ protobuf Data object        │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### ປະເມີນປະໂຫຍດຕາມຄວາມເປັນຈິງ

**method ຂອງ MT5Service ບໍ່ໄດ້ເພີ່ມປະໂຫຍດໃນລະດັບດຽວກັນທັງໝົດ:**

- ✅ **ປະໂຫຍດສູງ/ສູງຫຼາຍ** — ດຶງຂໍ້ມູນ protobuf ທີ່ຊັບຊ້ອນ ແລະແປງເປັນ dataclass

- ⚪ **ປະໂຫຍດປານກາງ/ຕ່ຳ** — ດຶງຄ່າຈາກ protobuf field ແບບງ່າຍໆ

- ⚪ **ບໍ່ມີປະໂຫຍດເພີ່ມ** — ສົ່ງຜ່ານໂດຍກົງ (`return await account.method()` ຫຼື `yield data`)

**ຂໍ້ສຳຄັນ:** MT5Service ມີຂຶ້ນຫຼັກໆເພື່ອຕອບໂຈດສະຖາປັດຕະຍະກຳຂອງ **MT5Sugar**. ຖ້າເອີ້ນໃຊ້ໂດຍກົງ ໃຫ້ພິຈາລະນາວ່າແຕ່ລະ method ປະມວນຜົນຫຍັງຈິງໆ.

---

## ທາງລັດໄປຫາແຕ່ລະກຸ່ມ

### [1. ຂໍ້ມູນບັນຊີ](./1.%20Account_Information.md)

**4 method** — balance/equity/margin/leverage ຂອງບັນຊີ

- ✅ ປະໂຫຍດສູງ 1 method: `get_account_summary()` — ລວມ RPC call 5 ຄັ້ງ ແລະແປງ datetime

- ⚪ ບໍ່ເພີ່ມປະໂຫຍດ 3 method: wrapper ສົ່ງຜ່ານແບບງ່າຍໆ ເພື່ອຮັກສາໂຄງສ້າງໃຫ້ສອດຄ່ອງ

### [2. ຂໍ້ມູນ Symbol](./2.%20Symbol_Information.md)

**13 method** — ຄຸນສົມບັດ symbol, ລາຄາສະເໜີຊື້ຂາຍ ແລະເງື່ອນໄຂການຊື້ຂາຍ

- ✅ 9 method ມີປະໂຫຍດ — MT5Account ສົ່ງ protobuf Data ທີ່ຕ້ອງດຶງຄ່າ (ຕັ້ງແຕ່ລະດັບສູງຫຼາຍຈົນເຖິງຕ່ຳ)
- ⚪ 4 method ບໍ່ເພີ່ມປະໂຫຍດ — ສົ່ງຜ່ານໂດຍກົງເພື່ອຮັກສາໂຄງສ້າງໃຫ້ສອດຄ່ອງ

### [3. Position ແລະ Order](./3.%20Positions_Orders.md)

**5 method** — position ທີ່ເປີດ, pending order ແລະປະຫວັດ

- ✅ ປະໂຫຍດປານກາງ 1 method: `get_opened_tickets()` — ແປງ protobuf repeated ເປັນ Python list

- ⚪ ປະໂຫຍດຕ່ຳ 1 method: ດຶງຄ່າອອກມາແບບງ່າຍໆ

- ⚪ 3 method ບໍ່ເພີ່ມປະໂຫຍດ: ສົ່ງຜ່ານໂດຍກົງ

### [4. Market Depth](./4.%20Market_Depth.md)

**3 method** — ລາຄາ Level II ແລະ order book (DOM)

- ✅ ປະໂຫຍດສູງ 1 method: `get_market_depth()` — ແປງ protobuf repeated ເປັນ List[BookInfo]

- ⚪ ປະໂຫຍດປານກາງ 2 method: ດຶງຄ່າ bool ອອກມາແບບງ່າຍໆ

### [5. ການດຳເນີນການຊື້ຂາຍ](./5.%20Trading_Operations.md)

**6 method** — ການດຳເນີນ order ແລະການຄຳນວນ margin

- ✅ ປະໂຫຍດສູງຫຼາຍ 1 method: `check_order()` — ດຶງຂໍ້ມູນຈາກໂຄງສ້າງ protobuf ທີ່ຊ້ອນຫຼາຍຊັ້ນ

- ✅ ປະໂຫຍດສູງ 2 method: `place_order()`, `modify_order()` — ຈັດ 10 field ເປັນ dataclass

- ⚪ ປະໂຫຍດຕ່ຳ 3 method: ດຶງຄ່າຈາກ field ດຽວແບບງ່າຍໆ

### [6. ວິທີຮັບຂໍ້ມູນສະຕຣີມ](./6.%20Streaming_Methods.md)

**async generator 5 ລາຍການ** — tick, ການຊື້ຂາຍ ແລະກຳໄລແບບ real-time

- ✅ ປະໂຫຍດສູງ 1 method: `stream_ticks()` — ແປງ datetime ແລະສ້າງ dataclass

- ⚪ 4 method ບໍ່ເພີ່ມປະໂຫຍດ: ສົ່ງຜ່ານໂດຍກົງ (`yield data`)

---

## method ທັງ 36 ລາຍການ — ແບ່ງຕາມລະດັບປະໂຫຍດ

### ✅ method ທີ່ຄຸ້ມຄ່າເມື່ອໃຊ້ໂດຍກົງ

**ປະໂຫຍດສູງຫຼາຍ** (1 method):

- `check_order()` — ດຶງ `mql_trade_check_result` ທີ່ຊ້ອນຫຼາຍຊັ້ນມາເປັນ OrderCheckResult

**ປະໂຫຍດສູງ** (7 method):

- `get_account_summary()` — ລວມ RPC call 5 ຄັ້ງ ແລະແປງ datetime
- `get_symbol_params_many()` — ລວມ 17 field ແລະດຶງຄ່າຈາກ protobuf list
- `get_symbol_tick()` — ແປງ Unix timestamp ເປັນ datetime ແລະດຶງ 8 field
- `get_symbol_session_quote()` — ແປງ protobuf Timestamp 2 ຄ່າເປັນ datetime
- `get_symbol_session_trade()` — ແປງ protobuf Timestamp 2 ຄ່າເປັນ datetime
- `place_order()` — ຈັດ 10 field ຈາກ protobuf ເປັນ dataclass OrderResult
- `modify_order()` — ຈັດ 10 field ຈາກ protobuf ເປັນ dataclass OrderResult
- `get_market_depth()` — ແປງ protobuf repeated ເປັນ dataclass List[BookInfo]
- `stream_ticks()` — ແປງ protobuf Timestamp ເປັນ datetime ແລະ dataclass SymbolTick

**ປະໂຫຍດປານກາງ** (3 method):

- `get_symbol_margin_rate()` — ດຶງຄ່າຈາກ protobuf ແລະສ້າງ dataclass
- `get_opened_tickets()` — ແປງ protobuf repeated ເປັນ Python list
- `subscribe_market_depth()` — ດຶງ `data.opened_successfully` ຈາກ protobuf
- `unsubscribe_market_depth()` — ດຶງ `data.closed_successfully` ຈາກ protobuf

### ⚪ method ທີ່ເພີ່ມປະໂຫຍດໜ້ອຍ ຫຼືບໍ່ເພີ່ມ

**ປະໂຫຍດຕ່ຳ** (8 method) — ດຶງຄ່າຈາກ field ດຽວແບບງ່າຍໆ:

- `get_symbols_total()` — ດຶງ `data.total`
- `get_symbol_double()` — ດຶງ `data.value`
- `get_symbol_integer()` — ດຶງ `data.value`
- `get_symbol_string()` — ດຶງ `data.value`
- `get_positions_total()` — ດຶງ `data.total_positions`
- `close_order()` — ດຶງ `data.returned_code`
- `calculate_margin()` — ດຶງ `data.margin`
- `calculate_profit()` — ດຶງ `data.profit`

**ບໍ່ເພີ່ມປະໂຫຍດ** (18 method) — ສົ່ງຜ່ານໂດຍກົງ:

- `get_account_double()` — ເອີ້ນພຽງ `account.account_info_double()`
- `get_account_integer()` — ເອີ້ນພຽງ `account.account_info_integer()`
- `get_account_string()` — ເອີ້ນພຽງ `account.account_info_string()`
- `symbol_exist()` — ເອີ້ນພຽງ `account.symbol_exist()`
- `get_symbol_name()` — ເອີ້ນພຽງ `account.symbol_name()`
- `symbol_select()` — ເອີ້ນພຽງ `account.symbol_select()`
- `is_symbol_synchronized()` — ເອີ້ນພຽງ `account.symbol_is_synchronized()`
- `get_opened_orders()` — ເອີ້ນພຽງ `account.opened_orders()`
- `get_order_history()` — ເອີ້ນພຽງ `account.order_history()`
- `get_positions_history()` — ເອີ້ນພຽງ `account.positions_history()`
- `stream_trade_updates()` — ພຽງ `yield data`
- `stream_position_profits()` — ພຽງ `yield data`
- `stream_opened_tickets()` — ພຽງ `yield data`
- `stream_transactions()` — ພຽງ `yield data`

---

## ຄວນໃຊ້ MT5Service ຫຼື MT5Account ເມື່ອໃດ

### ໃຊ້ MT5Service ເມື່ອ:

- ✅ method ເພີ່ມປະໂຫຍດຫຼາຍ (ລະດັບສູງ/ສູງຫຼາຍ ຕາມລາຍການຂ້າງເທິງ)
- ✅ ຕ້ອງການ API ທີ່ໃຊ້ງ່າຍກວ່າ protobuf (ແປງ datetime, ໃຊ້ dataclass)
- ✅ ເຮັດວຽກກັບ MT5Sugar (ເປັນຂໍ້ກຳນົດດ້ານສະຖາປັດຕະຍະກຳ)

### ເອີ້ນ MT5Account ໂດຍກົງເມື່ອ:

- method ບໍ່ເພີ່ມປະໂຫຍດ ຫຼືມີປະໂຫຍດຕ່ຳ (ສົ່ງຜ່ານ ຫຼືດຶງຄ່າງ່າຍໆ)
- ຕ້ອງການຄວບຄຸມໂຄງສ້າງ protobuf ຢ່າງເຕັມທີ່
- ຕ້ອງເນັ້ນປະສິດທິພາບ (ຫຼີກລ້ຽງຊັ້ນທີ່ເພີ່ມເຂົ້າມາ)
- ບໍ່ມີ method ນັ້ນໃນ MT5Service

**ເຂົ້າເຖິງ MT5Account ຈາກ MT5Service:**

```python
account = service.get_account()
# ຈາກນີ້ເອີ້ນ method ລະດັບຕ່ຳໂດຍກົງ
```

---

## ຮູບແບບການໃຊ້ງານ

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. ສ້າງ MT5Account (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # optional UUID for terminal instance
    )

    # 2. ເຊື່ອມຕໍ່ກັບ MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster name
        base_chart_symbol="EURUSD",  # symbol for chart initialization
        timeout_seconds=120
    )

    # 3. ຄອບດ້ວຍ MT5Service (ລະດັບກາງ)
    service = MT5Service(account)

    # 4. ໃຊ້ methods ທີ່ເພີ່ມປະໂຫຍດສູງ
    summary = await service.get_account_summary()
    print(f"ຍອດເງິນ: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. ສຳລັບ methods ທີ່ບໍ່ເພີ່ມປະໂຫຍດ, ໃຫ້ພິຈາລະນາເອີ້ນ Account ໂດຍກົງ
    # ແທນທີ່ຈະເອີ້ນ: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # ເອີ້ນໂດຍກົງ: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. ປິດ connection ເມື່ອເຮັດວຽກສຳເລັດ
    await account.disconnect()

asyncio.run(main())
```

---

## ດັດຊະນີ method ຄົບຖ້ວນ

### 1. ຂໍ້ມູນບັນຊີ (4 method)

**ພາບລວມ:** [Account_Information.md](./1.%20Account_Information.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ສູງ | ລວມ RPC call 5 ຄັ້ງ ແລະແປງ datetime |
| `get_account_double()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.account_info_string()` |

---

### 2. ຂໍ້ມູນ Symbol (13 method)

**ພາບລວມ:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ສູງຫຼາຍ | ລວມ 17 field ແລະດຶງຄ່າຈາກ protobuf list |
| `get_symbol_tick()` | ✅ ສູງ | ແປງ Unix timestamp ເປັນ datetime ແລະດຶງ 8 field |
| `get_symbol_session_quote()` | ✅ ສູງ | ແປງ protobuf Timestamp 2 ຄ່າເປັນ datetime |
| `get_symbol_session_trade()` | ✅ ສູງ | ແປງ protobuf Timestamp 2 ຄ່າເປັນ datetime |
| `get_symbol_margin_rate()` | ⚪ ປານກາງ | ດຶງຄ່າຈາກ protobuf ແລະສ້າງ dataclass |
| `get_symbols_total()` | ⚪ ຕ່ຳ | ດຶງ `data.total` ຈາກ protobuf |
| `get_symbol_double()` | ⚪ ຕ່ຳ | ດຶງ `data.value` ຈາກ protobuf |
| `get_symbol_integer()` | ⚪ ຕ່ຳ | ດຶງ `data.value` ຈາກ protobuf |
| `get_symbol_string()` | ⚪ ຕ່ຳ | ດຶງ `data.value` ຈາກ protobuf |
| `symbol_exist()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.symbol_is_synchronized()` |

---

### 3. Position ແລະ Order (5 method)

**ພາບລວມ:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ ປານກາງ | ແປງ protobuf repeated ເປັນ Python list |
| `get_positions_total()` | ⚪ ຕ່ຳ | ດຶງ `data.total_positions` ຈາກ protobuf |
| `get_opened_orders()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `return await account.positions_history()` |

---

### 4. Market Depth (3 method)

**ພາບລວມ:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ສູງ | ແປງ protobuf repeated ເປັນ dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ ປານກາງ | ດຶງ `data.opened_successfully` ຈາກ protobuf |
| `unsubscribe_market_depth()` | ⚪ ປານກາງ | ດຶງ `data.closed_successfully` ຈາກ protobuf |

---

### 5. ການດຳເນີນການຊື້ຂາຍ (6 method)

**ພາບລວມ:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `check_order()` | ✅ ສູງຫຼາຍ | ດຶງ `mql_trade_check_result` ທີ່ຊ້ອນຫຼາຍຊັ້ນມາເປັນ OrderCheckResult (8 fields) |
| `place_order()` | ✅ ສູງ | ຈັດ 10 field ຈາກ protobuf ເປັນ dataclass OrderResult |
| `modify_order()` | ✅ ສູງ | ຈັດ 10 field ຈາກ protobuf ເປັນ dataclass OrderResult |
| `close_order()` | ⚪ ຕ່ຳ | ດຶງ `data.returned_code` ຈາກ protobuf ເປັນ int |
| `calculate_margin()` | ⚪ ຕ່ຳ | ດຶງ `data.margin` ຈາກ protobuf ເປັນ float |
| `calculate_profit()` | ⚪ ຕ່ຳ | ດຶງ `data.profit` ຈາກ protobuf ເປັນ float |

---

### 6. ວິທີຮັບສະຕຣີມ (async generator 5 ລາຍການ)

**ພາບລວມ:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | ປະໂຫຍດ | ສິ່ງທີ່ method ເຮັດ |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ສູງ | ແປງ protobuf Timestamp ເປັນ datetime ແລະສ້າງ dataclass SymbolTick (8 fields) |
| `stream_trade_updates()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ບໍ່ມີ | ສົ່ງຜ່ານ: `async for data in account.on_trade_transaction(): yield data` |

---

## ວິທີປະຕິບັດທີ່ດີ

### 1. ໃຊ້ method ທີ່ມີປະໂຫຍດສູງ

```python
# ດີ — ໃຊ້ method ທີ່ເພີ່ມປະໂຫຍດຈິງ
summary = await service.get_account_summary()  # ລວມ RPC call 5 ຄັ້ງ
symbols, _ = await service.get_symbol_params_many("EURUSD")  # ລວມ 17 field
result = await service.check_order(request)  # ດຶງຂໍ້ມູນຈາກ protobuf ທີ່ຊ້ອນຫຼາຍຊັ້ນ

# ຄວນພິຈາລະນາ — ສຳລັບ method ທີ່ບໍ່ເພີ່ມປະໂຫຍດ ໃຫ້ເອີ້ນ Account ໂດຍກົງ
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# ແທນທີ່ຈະເອີ້ນ: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. ກວດສອບການຊື້ຂາຍ

```python
# ໃຊ້ check_order() ກ່ອນ place_order() ສະເໝີ — method ນີ້ມີປະໂຫຍດສູງຫຼາຍ!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"ສຳເລັດ! Order: {result.order}")
```

### 3. ຈັດການ error

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"error: {e}")
```

### 4. ໃຊ້ Cancellation Event ກັບ stream

```python
import asyncio

cancel_event = asyncio.Event()

# ໃຊ້ stream_ticks() ທີ່ມີປະໂຫຍດສູງ
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time ເປັນ datetime ແລ້ວ!
    if should_stop:
        cancel_event.set()
```

---


**ເລືອກໃຊ້ໂດຍພິຈາລະນາປະໂຫຍດຈາກການປະມວນຜົນຈິງ ບໍ່ແມ່ນເບິ່ງພຽງລະດັບ API!**
