# ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ

> **Request:** ຄຳນວນກຳໄລ ຫຼືຂາດທຶນທີ່ອາດເກີດຈາກລາຍການຊື້ຂາຍທີ່ວາງແຜນໄວ້.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradeFunctions`
* **ຄຳນິຍາມ proto:** `OrderCalcProfit` (ກຳນົດໄວ້ໃນ `mt5-term-api-trade-functions.proto`)
* **Enum ໃນ method ນີ້:** 1 enum ມີ 9 constant (ເປັນ input 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradeFunctions`
* **method:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຈາກລາຍການຊື້ຂາຍ ໂດຍບໍ່ສົ່ງຄຳສັ່ງໄປດຳເນີນການ.
* **ໃຊ້ເພື່ອຫຍັງ.** ວາງແຜນການຊື້ຂາຍ, ຄຳນວນອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ ແລະກຳນົດຂະໜາດ position.
* **ສະກຸນເງິນບັນຊີ.** ຄືນຄ່າກຳໄລ/ຂາດທຶນເປັນສະກຸນເງິນຂອງບັນຊີ (USD, EUR ແລະອື່ນໆ).

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຄຳນວນກຳໄລ/ຂາດທຶນກ່ອນເປີດລາຍການຊື້ຂາຍ
* ກຳນົດອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ
* ວາງແຜນວິທີອອກຈາກລາຍການ
* ປຽບທຽບຄວາມສາມາດໃນການສ້າງກຳໄລຂອງແຕ່ລະ symbol
* ຄຳນວນມູນຄ່າ pip ສຳລັບ lot ຂະໜາດຕ່າງໆ
* ຄາດຄະເນກຳໄລ/ຂາດທຶນຂອງ portfolio

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[OrderCalcProfit - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຈາກລາຍການຊື້ຂາຍທີ່ວາງແຜນໄວ້.

        ຄ່າທີ່ຄືນກັບ:
            OrderCalcProfitData: ກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ ໃນສະກຸນເງິນບັນຊີ.
        """
```

**message ຂອງ request:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // ປະເພດ order
  string symbol = 2;                  // ຊື່ symbol
  double volume = 3;                  // ປະລິມານການຊື້ຂາຍເປັນ lot
  double open_price = 4;              // ລາຄາເຂົ້າຕະຫຼາດ
  double close_price = 5;             // ລາຄາອອກຈາກຕະຫຼາດ
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| Parameter            | Type                           | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | request ສຳລັບຄຳນວນກຳໄລ                    |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

**field ຂອງ OrderCalcProfitRequest:**

| Field         | Type                 | ຄຳອະທິບາຍ                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | ປະເພດ order (enum)                    |
| `symbol`      | `string`             | ຊື່ symbol (ຕົວຢ່າງ "EURUSD")         |
| `volume`      | `double`             | ປະລິມານການຊື້ຂາຍເປັນ lot             |
| `open_price`  | `double`             | ລາຄາເຂົ້າຕະຫຼາດ                     |
| `close_price` | `double`             | ລາຄາອອກຈາກຕະຫຼາດ                    |

---

## ⬆️ ຂໍ້ມູນຂາອອກ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderCalcProfitData`.

**field ຂອງ OrderCalcProfitData:**

| Field    | Type     | ຄຳອະທິບາຍ                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | ກຳໄລ/ຂາດທຶນໃນສະກຸນເງິນບັນຊີ (ຄ່າຕິດລົບ = ຂາດທຶນ) |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `ENUM_ORDER_TYPE_TF`

ໃຊ້ໃນ `OrderCalcProfitRequest` ເພື່ອລະບຸປະເພດ order.

| ຊື່ constant            | Value | ຄຳອະທິບາຍ                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | order BUY ແບບ MARKET                     |
| `ORDER_TYPE_TF_SELL`        | 1     | order SELL ແບບ MARKET                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | order ທີ່ລໍຖ້າແບບ BUY LIMIT              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | order ທີ່ລໍຖ້າແບບ SELL LIMIT             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | order ທີ່ລໍຖ້າແບບ BUY STOP               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | order ທີ່ລໍຖ້າແບບ SELL STOP              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ລະຫັດຜົນການເຮັດວຽກ:** ກວດ `returned_code == 0` ເພື່ອຢືນຢັນວ່າສຳເລັດ (method ກວດສອບໃຊ້ 0 ບໍ່ແມ່ນ 10009).
* **ຄ່າບວກ/ລົບ:** ກຳໄລເປັນຄ່າບວກ, ຂາດທຶນເປັນຄ່າລົບ.
* **ສະກຸນເງິນບັນຊີ:** ຜົນລັບເປັນສະກຸນເງິນບັນຊີສະເໝີ (USD, EUR ແລະອື່ນໆ).
* **ບໍ່ລວມ Spread:** method ນີ້ຄຳນວນກຳໄລຕາມທິດສະດີ, ກຳໄລຈິງອາດຕ່າງອອກໄປເນື່ອງຈາກ Spread ແລະຄ່າຄອມມິດຊັນ.
* **ໃຊ້ເພື່ອວາງແຜນ:** ເໝາະສຳລັບຄຳນວນຄວາມສ່ຽງ/ຜົນຕອບແທນກ່ອນເຂົ້າຊື້ຂາຍ.
* **ມູນຄ່າ pip:** ໃຊ້ຄຳນວນວ່າ 1 pip ມີມູນຄ່າເທົ່າໃດສຳລັບ lot ຂະໜາດທີ່ໃຊ້.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ຄຳນວນກຳໄລສຳລັບການຊື້ຂາຍ BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ຄຳນວນກຳໄລສຳລັບ EURUSD BUY 0.10 lot
        # ເຂົ້າ: 1.10000, ອອກ: 1.10100 (ກຳໄລ 10 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  ລາຄາເຂົ້າ: 1.10000")
        print(f"  ລາຄາອອກ: 1.10100")
        print(f"  ປະລິມານ: 0.10 lot")
        print(f"  ກຳໄລ: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) ຄຳນວນຂາດທຶນສຳລັບການຂາຍ SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ຄຳນວນຂາດທຶນສຳລັບ EURUSD SELL 0.01 lot
        # ເຂົ້າ: 1.10000, ອອກ: 1.10050 (ຂາດທຶນ 5 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # ລາຄາເຄື່ອນໄປໃນທິດທາງທີ່ສວນກັບຄຳສັ່ງ
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  ລາຄາເຂົ້າ: 1.10000")
        print(f"  ລາຄາອອກ: 1.10050")
        print(f"  ປະລິມານ: 0.01 lot")
        print(f"  ຂາດທຶນ: ${result.profit:.2f}")  # ຈະເປັນຄ່າລົບ

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) ຄຳນວນອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pip
        take_profit = 1.10100  # TP 10 pip

        # ຄຳນວນຂາດທຶນທີ່ອາດເກີດ (ຖ້າລາຄາເຖິງ SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # ຄຳນວນກຳໄລທີ່ອາດເກີດ (ຖ້າລາຄາເຖິງ TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] ຄວາມສ່ຽງທີ່ຄຳນວນໄດ້ເທົ່າກັບ 0, ຈຶ່ງຄຳນວນອັດຕາ R:R ບໍ່ໄດ້.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ລາຄາເຂົ້າ: {entry}")
        print(f"  SL: {stop_loss} (ຄວາມສ່ຽງ: ${risk:.2f})")
        print(f"  TP: {take_profit} (ຜົນຕອບແທນ: ${reward:.2f})")
        print(f"  ອັດຕາ R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) ຄຳນວນມູນຄ່າ pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ຄຳນວນມູນຄ່າ 1 pip ສຳລັບ EURUSD ຂະໜາດ 0.10 lot
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # ລາຄາເຄື່ອນໄຫວ 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  ປະລິມານ: 0.10 lot")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) ປຽບທຽບກຳໄລຂອງຫຼາຍ symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("ການເຄື່ອນໄຫວ pip ເທົ່າກັນ (10 pip), ຂະໜາດ lot ເທົ່າກັນ (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) ກຳນົດຂະໜາດ position ຕາມຄວາມສ່ຽງ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        max_risk = 100.00  # ຄວາມສ່ຽງສູງສຸດ $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pip

        # ທົດລອງຂະໜາດ lot ຕ່າງໆເພື່ອຫາຂະໜາດທີ່ເໝາະສົມ
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"ປະລິມານ: {volume} lot -> ຄວາມສ່ຽງ: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] ແມ່ນແຕ່ປະລິມານຂັ້ນຕ່ຳກໍເກີນຄວາມສ່ຽງສູງສຸດ ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] ໃຊ້ {recommended_size} lot ເພື່ອຈຳກັດຄວາມສ່ຽງສູງສຸດໄວ້ທີ່ ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OrderCalcMargin](./order_calc_margin.md) - ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້
* [OrderCheck](./order_check.md) - ກວດສອບ order ກ່ອນສົ່ງ
* [OrderSend](./order_send.md) - ສົ່ງ order ແບບ market ຫຼື pending
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ດຶງລາຄາປັດຈຸບັນ
