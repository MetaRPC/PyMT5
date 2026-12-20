# ດຶງມູນຄ່າ tick ແລະຂະໜາດສັນຍາຂອງ symbol

> **Request:** ດຶງຂໍ້ມູນມູນຄ່າ tick ແລະຂະໜາດສັນຍາຂອງຫຼາຍ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.tick_value_with_size(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `TickValueWithSize` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)
* **Enum ໃນ method ນີ້:** 0 enum (ໂຄງສ້າງຂໍ້ມູນແບບງ່າຍ)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ດຶງມູນຄ່າ tick ແລະຂະໜາດສັນຍາຂອງຫຼາຍ symbol ໄດ້ພາຍໃນການເອີ້ນຄັ້ງດຽວ.
* **ໃຊ້ເພື່ອຫຍັງ.** ຄຳນວນມູນຄ່າ position, margin ທີ່ຕ້ອງໃຊ້ ແລະກຳໄລ/ຂາດທຶນເປັນສະກຸນເງິນຂອງບັນຊີ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ກ່ອນຊື້ຂາຍເພື່ອຮູ້ມູນຄ່າ tick ແລະຂະໜາດສັນຍາ ສຳລັບຄຳນວນຄວາມສ່ຽງ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອດຶງຄ່າສຳຄັນສຳລັບການຊື້ຂາຍ:

* ດຶງມູນຄ່າ tick (ມູນຄ່າຂອງການເຄື່ອນໄຫວ 1 tick)
* ດຶງຂະໜາດ tick (ການປ່ຽນແປງລາຄາຂັ້ນຕ່ຳ)
* ດຶງຂະໜາດສັນຍາ (ຂະໜາດ lot)
* ຄຳນວນກຳໄລ/ຂາດທຶນຕໍ່ tick
* ເບິ່ງວ່າຕ້ອງໃຊ້ margin ເທົ່າໃດ
* ຄົ້ນຫາຫຼາຍ symbol ພ້ອມກັນໄດ້ຢ່າງມີປະສິດທິພາບ

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**-> [tick_value_with_size - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**message ຂອງ request:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**message ຂອງ reply:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | ຄຳອະທິບາຍ                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (required)  | ລາຍຊື່ symbol ທີ່ຕ້ອງການຄົ້ນຫາ                    |
| `deadline`    | `datetime` (optional)   | ເວລາສິ້ນສຸດສຳລັບການເອີ້ນ gRPC (datetime ໃນ UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | event ສຳລັບຍົກເລີກ operation                    |

**ວິທີໃຊ້:**

```python
from datetime import datetime, timedelta, timezone

# ຄົ້ນຫາຫຼາຍ symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ ຜົນລັບ - `TickValueWithSizeData`

| Field                    | Type                      | Python Type            | ຄຳອະທິບາຍ                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | ຂໍ້ມູນມູນຄ່າ tick/ຂະໜາດ tick ຂອງແຕ່ລະ symbol |

**ແຕ່ລະ TickSizeSymbol ປະກອບມີ:**

| Field                  | Type     | Python Type | ຄຳອະທິບາຍ                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | ລຳດັບໃນຊຸດຜົນລັບ                              |
| `Name`                 | `string` | `str`       | ຊື່ symbol                                          |
| `TradeTickValue`       | `double` | `float`     | ມູນຄ່າ tick (ສຳລັບທັງກຳໄລແລະຂາດທຶນ)                |
| `TradeTickValueProfit` | `double` | `float`     | ມູນຄ່າ tick ສຳລັບຄຳນວນກຳໄລ                    |
| `TradeTickValueLoss`   | `double` | `float`     | ມູນຄ່າ tick ສຳລັບຄຳນວນຂາດທຶນ                      |
| `TradeTickSize`        | `double` | `float`     | ການປ່ຽນແປງລາຄາຂັ້ນຕ່ຳ (ຂະໜາດ tick)             |
| `TradeContractSize`    | `double` | `float`     | ຂະໜາດສັນຍາ (ຂະໜາດ lot, ເຊັ່ນ 100000 ສຳລັບ EURUSD) |

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ການຄົ້ນຫາເປັນຊຸດ:** ຄົ້ນຫາຫຼາຍ symbol ໃນການເອີ້ນຄັ້ງດຽວເພື່ອໃຫ້ເຮັດວຽກໄດ້ມີປະສິດທິພາບ.
* **ມູນຄ່າ tick:** ມູນຄ່າເປັນສະກຸນເງິນບັນຊີຈາກການເຄື່ອນໄຫວ 1 tick.
* **ຂະໜາດສັນຍາ:** ຂະໜາດຂອງ 1 standard lot (ຕົວຢ່າງ 100000 ຫົວໜ່ວຍສຳລັບ EURUSD).
* **ການຄຳນວນກຳໄລ/ຂາດທຶນ:** ໃຊ້ມູນຄ່າ tick ແລະຂະໜາດ tick ເພື່ອຄຳນວນ P/L ຕໍ່ pip/tick.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ທີ່ເກີດຂຶ້ນຊົ່ວຄາວ.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນ.
* **ຄວາມປອດໄພເມື່ອໃຊ້ຫຼາຍ thread:** ສາມາດເອີ້ນພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງມູນຄ່າ tick ຂອງຫຼາຍ symbol

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  ມູນຄ່າ tick: ${info.TradeTickValue:.2f}")
            print(f"  ຂະໜາດ tick: {info.TradeTickSize}")
            print(f"  ຂະໜາດສັນຍາ: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ຄຳນວນກຳໄລຕໍ່ pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """ຄຳນວນກຳໄລຕໍ່ pip ສຳລັບ symbol ແລະປະລິມານທີ່ກຳນົດ"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # ຄຳນວນກຳໄລຕໍ່ pip (ສົມມຸດວ່າຄູ່ສ່ວນໃຫຍ່ມີ 10 tick ຕໍ່ pip)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  ປະລິມານ: {lots} lot")
    print(f"  ກຳໄລຕໍ່ pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# ວິທີໃຊ້:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບ position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # margin = (ຂະໜາດສັນຍາ * ຈຳນວນ lot * ລາຄາ) / leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"ການຄຳນວນ margin ສຳລັບ {symbol}:")
    print(f"  ປະລິມານ: {lots} lot")
    print(f"  ລາຄາ: {price}")
    print(f"  leverage: 1:{leverage}")
    print(f"  ຂະໜາດສັນຍາ: {info.TradeContractSize:.0f}")
    print(f"  margin ທີ່ຕ້ອງໃຊ້: ${margin:.2f}")

    return margin

# ວິທີໃຊ້:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) ດຶງຂໍ້ມູນ tick ຂອງຄູ່ເງິນຫຼັກທັງໝົດ

```python
async def get_major_pairs_info(account: MT5Account):
    """ດຶງຂໍ້ມູນມູນຄ່າ tick ຂອງຄູ່ເງິນຫຼັກ"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nຂໍ້ມູນ tick ຂອງຄູ່ເງິນຫຼັກ:")
    print(f"{'Symbol':<10} {'ມູນຄ່າ tick':<12} {'ຂະໜາດ tick':<12} {'ຂະໜາດສັນຍາ':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# ວິທີໃຊ້:
await get_major_pairs_info(account)
```

### 5) ຄຳນວນມູນຄ່າ position

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """ຄຳນວນມູນຄ່າລວມຂອງ position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # ມູນຄ່າ position = ຂະໜາດສັນຍາ * ຈຳນວນ lot * ລາຄາ
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nການຄຳນວນມູນຄ່າ position:")
    print(f"  symbol: {symbol}")
    print(f"  ປະລິມານ: {lots} lot")
    print(f"  ລາຄາ: {price}")
    print(f"  ຂະໜາດສັນຍາ: {info.TradeContractSize:.0f}")
    print(f"  ມູນຄ່າ position: ${position_value:,.2f}")

    return result

# ວິທີໃຊ້:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) ປຽບທຽບມູນຄ່າ tick ຂອງຫຼາຍ symbol

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """ປຽບທຽບມູນຄ່າ tick ຂອງຫຼາຍ symbol"""
    data = await account.tick_value_with_size(symbols=symbols)

    # ຈັດລຽງຕາມມູນຄ່າ tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nລຽງ symbol ຕາມມູນຄ່າ tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} ຕໍ່ tick")

    return sorted_infos

# ວິທີໃຊ້:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) ຄຳນວນໄລຍະຫ່າງຂອງ Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """ຄຳນວນໄລຍະຫ່າງ SL ສູງສຸດຕາມຄ່າຂາດທຶນສູງສຸດທີ່ກຳນົດ"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # ຄຳນວນຈຳນວນ pip ທີ່ອະນຸຍາດ
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nການຄຳນວນ Stop Loss ສຳລັບ {symbol}:")
    print(f"  ປະລິມານ: {lots} lot")
    print(f"  ຂາດທຶນສູງສຸດ: ${max_loss:.2f}")
    print(f"  ກຳໄລຕໍ່ pip: ${profit_per_pip:.2f}")
    print(f"  ໄລຍະຫ່າງ SL ສູງສຸດ: {max_pips:.1f} pip")

    return max_pips

# ວິທີໃຊ້:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) ກວດວ່າ symbol ມີຢູ່ຫຼືບໍ່

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """ກວດວ່າ symbol ໃດໃຊ້ໄດ້ ແລະພ້ອມໃຊ້ງານ"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nຜົນການກວດ symbol:")
    print(f"  symbol ທີ່ໃຊ້ໄດ້: {valid}")
    if invalid:
        print(f"  symbol ທີ່ໃຊ້ບໍ່ໄດ້: {invalid}")

    return result

# ວິທີໃຊ້:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ດຶງມູນຄ່າ tick ຂອງ symbol ດຽວ

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """ດຶງມູນຄ່າ tick ຂອງ symbol ດຽວ"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### ຄຳນວນຄວາມສ່ຽງຕໍ່ position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """ຄຳນວນມູນຄ່າຄວາມສ່ຽງຂອງ position ທີ່ກຳນົດ SL ໄວ້"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [opened_orders](./opened_orders.md) - ດຶງ position ທີ່ຍັງເປີດຢູ່
* [positions_total](./positions_total.md) - ນັບຈຳນວນ position ທີ່ເປີດຢູ່
