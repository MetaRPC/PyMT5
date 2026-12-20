# ດຶງປະຫວັດ position ທີ່ປິດແລ້ວ

> **Request:** ດຶງ position ທີ່ປິດແລ້ວໃນຊ່ວງເວລາທີ່ກຳນົດ ພ້ອມຮອງຮັບການຈັດລຽງແລະແບ່ງໜ້າ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.positions_history(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `PositionsHistory` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)
* **Enum ໃນ method ນີ້:** 2 enum ມີ constant ທັງໝົດ 13 ຄ່າ (input 1 ຄ່າ, output 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ດຶງ position ທີ່ປິດແລ້ວຍ້ອນຫຼັງ ໂດຍກອງຕາມຊ່ວງເວລາເປີດ.
* **ໃຊ້ເພື່ອຫຍັງ.** ວິເຄາະຜົນການຊື້ຂາຍ ແລະຄຳນວນສະຖິຕິຂອງ position ທີ່ປິດແລ້ວ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ method ນີ້ສຳລັບ position ທີ່ປິດແລ້ວ. ຖ້າຕ້ອງການປະຫວັດ order/deal ໃຫ້ໃຊ້ `order_history()`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອດຶງປະຫວັດ position ທີ່ປິດແລ້ວ:

* ດຶງ position ທີ່ປິດແລ້ວໃນຊ່ວງວັນທີທີ່ກຳນົດ
* ວິເຄາະຜົນຂອງ position
* ຄຳນວນກຳໄລ/ຂາດທຶນແຕ່ລະ position
* ກວດເບິ່ງລາຍການຊື້ຂາຍທີ່ປິດແລ້ວ
* ກອງຕາມເວລາເປີດ
* ຮອງຮັບການແບ່ງໜ້າເມື່ອມີຂໍ້ມູນຈຳນວນຫຼາຍ

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**-> [positions_history - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**message ຂອງ request:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**message ຂອງ reply:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Input

| Parameter       | Type                                        | ຄຳອະທິບາຍ                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, required) | ວິທີຈັດລຽງ position                 |
| `open_from`     | `datetime` (optional)                       | ເວລາເລີ່ມຕົ້ນຂອງການກອງຕາມເວລາເປີດ (UTC) |
| `open_to`       | `datetime` (optional)                       | ເວລາສິ້ນສຸດຂອງການກອງຕາມເວລາເປີດ (UTC) |
| `page`          | `int` (optional)                            | ເລກໜ້າສຳລັບການແບ່ງໜ້າ (ຄ່າເລີ່ມຕົ້ນ 0) |
| `size`          | `int` (optional)                            | ຈຳນວນລາຍການຕໍ່ໜ້າ (ຄ່າເລີ່ມຕົ້ນ 0 = ທັງໝົດ) |
| `deadline`      | `datetime` (optional)                       | ເວລາສິ້ນສຸດສຳລັບການເອີ້ນ gRPC (datetime ໃນ UTC) |
| `cancellation_event` | `asyncio.Event` (optional)             | event ສຳລັບຍົກເລີກ operation |

**ວິທີໃຊ້:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ດຶງ position ທີ່ເປີດໃນ 7 ມື້ຜ່ານມາ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ ຜົນລັບ - `PositionsHistoryData`

| Field               | Type                           | Python Type                  | ຄຳອະທິບາຍ                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | ລາຍການຂໍ້ມູນ position ຍ້ອນຫຼັງ      |
| `total_count`       | `int32`                        | `int`                        | ຈຳນວນ position ທີ່ກົງເງື່ອນໄຂລວມທຸກໜ້າ |
| `next_page_token`   | `string`                       | `str`                        | cursor ສຳລັບໜ້າຕໍ່ໄປ (ວ່າງຖ້າເປັນໜ້າສຸດທ້າຍ) |

**ແຕ່ລະ PositionHistoryInfo ປະກອບມີ:**

| Field              | Type               | ຄຳອະທິບາຍ                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | ລຳດັບໃນຊຸດຜົນລັບ                              |
| `position_ticket`  | `uint64`           | ID ticket ຂອງ position                              |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | ປະເພດ order (BUY, SELL ແລະອື່ນໆ) |
| `open_time`        | `Timestamp`        | ເວລາເປີດ position (ເວລາ server)                   |
| `open_time_utc`    | `Timestamp`        | ເວລາເປີດ position (UTC)                            |
| `close_time`       | `Timestamp`        | ເວລາປິດ position (ເວລາ server)                    |
| `close_time_utc`   | `Timestamp`        | ເວລາປິດ position (UTC)                             |
| `volume`           | `double`           | ປະລິມານ position ເປັນ lot                         |
| `open_price`       | `double`           | ລາຄາເປີດ                                           |
| `close_price`      | `double`           | ລາຄາປິດ                                            |
| `stop_loss`        | `double`           | ລະດັບ Stop Loss                                      |
| `take_profit`      | `double`           | ລະດັບ Take Profit                                    |
| `market_value`     | `double`           | ມູນຄ່າຕະຫຼາດ                                        |
| `commission`       | `double`           | ຄ່າຄອມມິດຊັນທີ່ຖືກເກັບ                          |
| `fee`              | `double`           | ຄ່າທຳນຽມເພີ່ມເຕີມ                                  |
| `profit`           | `double`           | ກຳໄລ/ຂາດທຶນຂອງ position                           |
| `swap`             | `double`           | ຄ່າ swap (ຄ່າຖືຂ້າມຄືນ)                            |
| `comment`          | `string`           | comment                                              |
| `symbol`           | `string`           | ຊື່ symbol                                          |
| `magic`            | `int64`            | magic number (ລະຫັດລະບຸ EA)                        |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | ຈັດລຽງຕາມເວລາເປີດ ຈາກເກົ່າໄປໃໝ່ |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | ຈັດລຽງຕາມເວລາເປີດ ຈາກໃໝ່ໄປເກົ່າ |
| `AH_POSITION_TICKET_ASC` | 2 | ຈັດລຽງຕາມ ticket ID ຈາກນ້ອຍໄປໃຫຍ່ |
| `AH_POSITION_TICKET_DESC` | 3 | ຈັດລຽງຕາມ ticket ID ຈາກໃຫຍ່ໄປນ້ອຍ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`. ໃຊ້ໃນ `PositionHistoryInfo` ເພື່ອລະບຸປະເພດ order.

| Constant | Value | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | order BUY ແບບ Market |
| `AH_ORDER_TYPE_SELL` | 1 | order SELL ແບບ Market |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | order ທີ່ລໍຖ້າແບບ BUY LIMIT |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | order ທີ່ລໍຖ້າແບບ SELL LIMIT |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | order ທີ່ລໍຖ້າແບບ BUY STOP |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | order ທີ່ລໍຖ້າແບບ SELL STOP |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**Usage:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ຄັດກອງ position BUY
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"position BUY: {pos.position_ticket}")
```

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ກອງຕາມເວລາເປີດ:** `open_from` ແລະ `open_to` ຈະກອງ position ຕາມເວລາທີ່ເປີດ ບໍ່ແມ່ນເວລາປິດ.
* **ການແບ່ງໜ້າ:** ໃຊ້ `page` ແລະ `size` ເມື່ອມີຂໍ້ມູນຈຳນວນຫຼາຍ. ກຳນົດ `size=0` ເພື່ອດຶງຜົນລັບທັງໝົດ.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ທີ່ເກີດຂຶ້ນຊົ່ວຄາວ.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນ.
* **ຄວາມປອດໄພເມື່ອໃຊ້ຫຼາຍ thread:** ສາມາດເອີ້ນພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.
* **ການຈັດການ UUID:** ຖ້າບໍ່ລະບຸ UUID ຂອງ instance terminal, server ຈະສ້າງໃຫ້ອັດຕະໂນມັດ. ຖ້າຕ້ອງການກຳນົດເອງ (ຕົວຢ່າງ ໃນກໍລະນີໃຊ້ streaming), ໃຫ້ສົ່ງ `id_=uuid4()` ໃຫ້ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງ position ທີ່ປິດໃນ 30 ມື້ຜ່ານມາ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ຍ້ອນຫຼັງ 30 ມື້
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"ຈຳນວນ position ທີ່ປິດແລ້ວ: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ຄຳນວນກຳໄລລວມຈາກ position ທີ່ປິດແລ້ວ

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """ຄຳນວນກຳໄລລວມຈາກ position ທີ່ປິດແລ້ວ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # ດຶງທັງໝົດ
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"ສະຖິຕິ position ທີ່ປິດແລ້ວ:")
    print(f"  ຈຳນວນ position ທັງໝົດ: {len(data.history_positions)}")
    print(f"  ກຳໄລລວມກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ: ${total_profit:+.2f}")
    print(f"  ຄ່າຄອມມິດຊັນ: ${total_commission:.2f}")
    print(f"  ຄ່າ swap: ${total_swap:+.2f}")
    print(f"  ກຳໄລສຸດທິ: ${net_profit:+.2f}")

    return net_profit

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) ວິເຄາະອັດຕາການໄດ້ກຳໄລ

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """ວິເຄາະຜົນຂອງ position ທີ່ປິດແລ້ວ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nການວິເຄາະ position:")
    print(f"  ທັງໝົດ: {total}")
    print(f"  ໄດ້ກຳໄລ: {wins} ({win_rate:.1f}%)")
    print(f"  ຂາດທຶນ: {losses}")
    print(f"  ກຳໄລສະເລ່ຍ: ${avg_win:.2f}")
    print(f"  ຂາດທຶນສະເລ່ຍ: ${avg_loss:.2f}")
    print(f"  ອັດຕາກຳໄລ (Profit Factor): {result['profit_factor']:.2f}")

    return result

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) ດຶງ position ທີ່ໄດ້ຜົນດີ ແລະຜົນບໍ່ດີທີ່ສຸດ

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """ດຶງ position ທີ່ເຮັດຜົນໄດ້ດີ ແລະບໍ່ດີທີ່ສຸດ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # ຈັດລຽງຕາມກຳໄລ
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n{limit} position ທີ່ໄດ້ຜົນດີທີ່ສຸດ:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n{limit} position ທີ່ໄດ້ຜົນບໍ່ດີທີ່ສຸດ:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) ດຶງ position ຕາມ symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """ດຶງ position ທີ່ປິດແລ້ວຂອງ symbol ສະເພາະ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nຈຳນວນ position ຂອງ {symbol} ທີ່ປິດແລ້ວ: {len(symbol_positions)}")
    print(f"ກຳໄລລວມ: ${total_profit:+.2f}")

    return symbol_positions

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) ສົ່ງອອກເປັນ CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ສົ່ງອອກ position ທີ່ປິດແລ້ວເປັນ CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'ເວລາເປີດ', 'ເວລາປິດ',
            'Volume', 'ລາຄາເປີດ', 'ລາຄາປິດ',
            'ກຳໄລ', 'ຄ່າຄອມມິດຊັນ', 'Swap', 'ລວມ'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] ສົ່ງອອກ position {len(data.history_positions)} ລາຍການໄປທີ່ {filename} ແລ້ວ")

# ວິທີໃຊ້:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ຄຳນວນກຳໄລລາຍມື້

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """ຄຳນວນກຳໄລລາຍມື້ຈາກ position ທີ່ປິດແລ້ວ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### ດຶງ position ໂດຍແບ່ງໜ້າ

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ດຶງ position ທັງໝົດໂດຍແບ່ງໜ້າ"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [order_history](./order_history.md) - ດຶງປະຫວັດ order ແລະ deal
* [opened_orders](./opened_orders.md) - ດຶງ position ທີ່ຍັງເປີດຢູ່
* [positions_total](./positions_total.md) - ນັບຈຳນວນ position ທີ່ເປີດຢູ່
