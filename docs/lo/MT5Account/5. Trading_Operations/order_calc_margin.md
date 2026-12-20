# ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້

> **Request:** ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບລາຍການຊື້ຂາຍທີ່ວາງແຜນໄວ້.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradeFunctions`
* **ຄຳນິຍາມ proto:** `OrderCalcMargin` (ກຳນົດໄວ້ໃນ `mt5-term-api-trade-functions.proto`)
* **Enum ໃນ method ນີ້:** 1 enum ມີ 9 constant (ເປັນ input 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradeFunctions`
* **method:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບການຊື້ຂາຍ ໂດຍບໍ່ສົ່ງຄຳສັ່ງໄປດຳເນີນການ.
* **ໃຊ້ເພື່ອຫຍັງ.** ວາງແຜນຂະໜາດ position ແລະຈັດການຄວາມສ່ຽງ.
* **ສະກຸນເງິນບັນຊີ.** ຄືນຄ່າ margin ເປັນສະກຸນເງິນຂອງບັນຊີ (USD, EUR ແລະອື່ນໆ).

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ກ່ອນຊື້ຂາຍ
* ກຳນົດຂະໜາດ position ສູງສຸດຕາມ margin ທີ່ມີ
* ວາງແຜນຫຼາຍ position
* ຄຳນວນເພື່ອຈັດການຄວາມສ່ຽງ
* ວິເຄາະ margin ຂອງ portfolio
* ປຽບທຽບ margin ທີ່ຕ້ອງໃຊ້ຂອງແຕ່ລະ symbol

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[OrderCalcMargin - ວິທີເຮັດວຽກ](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບລາຍການຊື້ຂາຍທີ່ວາງແຜນໄວ້.

        ຄ່າທີ່ຄືນກັບ:
            OrderCalcMarginData: margin ທີ່ຕ້ອງໃຊ້ ໃນສະກຸນເງິນຂອງບັນຊີ.
        """
```

**message ຂອງ request:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // ຊື່ symbol
  ENUM_ORDER_TYPE_TF order_type = 2;  // ປະເພດ order
  double volume = 3;            // ປະລິມານການຊື້ຂາຍເປັນ lot
  double open_price = 4;        // ລາຄາເປີດ order
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| Parameter            | Type                           | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | request ສຳລັບຄຳນວນ margin                    |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດຂອງ operation (ບໍ່ບັງຄັບ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

**field ຂອງ OrderCalcMarginRequest:**

| Field        | Type                    | ຄຳອະທິບາຍ                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | ຊື່ symbol (ຕົວຢ່າງ "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | ປະເພດ order (enum)                    |
| `volume`     | `double`                | ປະລິມານການຊື້ຂາຍເປັນ lot             |
| `open_price` | `double`                | ລາຄາເປີດ order                     |

---

## ⬆️ ຂໍ້ມູນຂາອອກ

ຄືນຄ່າເປັນອັອບເຈັກ `OrderCalcMarginData` ທີ່ມີຜົນການຄຳນວນ margin.

**field ຂອງ OrderCalcMarginData:**

| Field    | Type     | ຄຳອະທິບາຍ                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | margin ທີ່ຕ້ອງໃຊ້ ໃນສະກຸນເງິນບັນຊີ  |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `ENUM_ORDER_TYPE_TF`

ໃຊ້ໃນ `OrderCalcMarginRequest` ເພື່ອລະບຸປະເພດ order ສຳລັບຄຳນວນ margin.

| ຊື່ constant                 | Value | ຄຳອະທິບາຍ                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | order BUY ແບບ MARKET                     |
| `ORDER_TYPE_TF_SELL`          | 1     | order SELL ແບບ MARKET                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | order ທີ່ລໍຖ້າແບບ BUY LIMIT              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | order ທີ່ລໍຖ້າແບບ SELL LIMIT             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | order ທີ່ລໍຖ້າແບບ BUY STOP               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | order ທີ່ລໍຖ້າແບບ SELL STOP              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | order ທີ່ລໍຖ້າແບບ BUY STOP LIMIT         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | order ທີ່ລໍຖ້າແບບ SELL STOP LIMIT        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | ປິດ position ດ້ວຍ position ທິດທາງກົງກັນຂ້າມ |

**ວິທີໃຊ້:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# ເຂົ້າເຖິງຄ່າ enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ບໍ່ສົ່ງຄຳສັ່ງ:** method ນີ້ຄຳນວນ margin ເທົ່ານັ້ນ ແລະບໍ່ດຳເນີນການ order.
* **request ແບບດຽວກັນ:** ໃຊ້ໂຄງສ້າງ request ຄືກັນກັບ `order_send`.
* **ຜົນຂອງ leverage:** ຜົນລັບຂຶ້ນກັບ leverage ຂອງ symbol ແລະຄ່າກຳນົດບັນຊີ.
* **ຄຳນວນແບບ real-time:** ໃຊ້ລາຄາຕະຫຼາດປັດຈຸບັນໃນການຄຳນວນ.
* **ຕ່າງຈາກ order_check:** method ນີ້ຄືນສະເພາະ margin, ສ່ວນ `order_check` ກວດສອບ order ຄົບທັງລາຍການ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ຄຳນວນ margin ສຳລັບລາຍການຊື້ຂາຍດຽວ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # ຄຳນວນ margin ສຳລັບ EURUSD ຂະໜາດ 0.10 lot
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] ຜົນການຄຳນວນ margin:")
        print(f"  Symbol: EURUSD")
        print(f"  ປະລິມານ: 0.10 lot")
        print(f"  margin ທີ່ຕ້ອງໃຊ້: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) ປຽບທຽບ margin ຂອງຫຼາຍ symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"margin ທີ່ຕ້ອງໃຊ້ສຳລັບ {volume} lot:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # margin ຂຶ້ນກັບລາຄາຈິງແລະຄ່າກຳນົດຂອງ symbol:
            # ໃຫ້ໃຊ້ລາຄາຕະຫຼາດປັດຈຸບັນ ບໍ່ແມ່ນລາຄາຄົງທີ່.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) ຄຳນວນຂະໜາດ position ສູງສຸດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """ຄຳນວນຂະໜາດ position ສູງສຸດ ໂດຍໃຊ້ X% ຂອງ margin ຄົງເຫຼືອ"""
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
        # ດຶງ margin ທີ່ພ້ອມໃຊ້
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"ກຳລັງຄຳນວນ position ສູງສຸດສຳລັບ {symbol}:")
        print(f"  margin ຄົງເຫຼືອ: ${summary.account_margin_free:,.2f}")
        print(f"  ນຳໃຊ້ {margin_percent}% = ${available_margin:,.2f}\n")

        # margin ຂຶ້ນກັບລາຄາຈິງຂອງ symbol, ໃຫ້ໃຊ້ລາຄາທີ່ກຳລັງສະເໜີຢູ່.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # ຄົ້ນຫາປະລິມານສູງສຸດດ້ວຍ binary search
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] ຂະໜາດ position ສູງສຸດ: {best_volume:.2f} lot")

        # ກວດຢືນຢັນຜົນການຄຳນວນສຸດທ້າຍ
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  margin ທີ່ຕ້ອງໃຊ້: ${final_result.margin:,.2f}")
        print(f"  ການໃຊ້ margin: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) ຄຳນວນ margin ຂອງ portfolio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # portfolio ທີ່ວາງແຜນໄວ້
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # ດຶງສະຖານະບັນຊີປັດຈຸບັນ
        summary = await account.account_summary()

        print(f"ວິເຄາະ margin ຂອງ portfolio\n")
        print(f"ສະຖານະປັດຈຸບັນ:")
        print(f"  ຍອດເງິນ: ${summary.account_balance:,.2f}")
        print(f"  margin ຄົງເຫຼືອ: ${summary.account_margin_free:,.2f}\n")

        print(f"ລາຍການຊື້ຂາຍທີ່ວາງແຜນໄວ້:")
        print(f"{'Symbol':<10} {'ປະລິມານ':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # ກວດວ່າ portfolio ນີ້ສາມາດເປີດໄດ້ຫຼືບໍ່
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] portfolio ສາມາດເປີດໄດ້!")
            print(f"  ການໃຊ້ margin: {usage_percent:.1f}%")
            print(f"  margin ຄົງເຫຼືອ: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] margin ບໍ່ພຽງພໍ!")
            print(f"  ຕ້ອງໃຊ້: ${total_margin:,.2f}")
            print(f"  ມີຢູ່: ${summary.account_margin_free:,.2f}")
            print(f"  ຂາດອີກ: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) ກຳນົດຂະໜາດ position ຕາມການໃຊ້ margin

> **ໝາຍເຫດ:** margin ທີ່ຕ້ອງໃຊ້ **ບໍ່ແມ່ນ** ຄ່າຂາດທຶນສູງສຸດຂອງການຊື້ຂາຍ. ຕົວຢ່າງນີ້ຈຳກັດ **ການໃຊ້ margin** ເປັນເປີເຊັນຂອງຍອດເງິນ; ຖ້າຕ້ອງການກຳນົດຂະໜາດຕາມຄວາມສ່ຽງຈິງ (ການຂາດທຶນທີ່ອາດເກີດຮອດ Stop Loss) ໃຫ້ໃຊ້ `order_calc_profit` ພ້ອມລາຄາ SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """ກຳນົດຂະໜາດ position ໂດຍຈຳກັດການໃຊ້ margin ໄວ້ທີ່ X% ຂອງຍອດເງິນ"""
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
        # ດຶງຍອດເງິນບັນຊີ
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # margin ຂຶ້ນກັບລາຄາຈິງຂອງ symbol, ໃຫ້ໃຊ້ລາຄາທີ່ກຳລັງສະເໜີຢູ່.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"ການກຳນົດຂະໜາດ position ຕາມການໃຊ້ margin ສຳລັບ {symbol}:")
        print(f"  ຍອດເງິນບັນຊີ: ${summary.account_balance:,.2f}")
        print(f"  ການໃຊ້ margin ສູງສຸດ: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # ທົດລອງປະລິມານທີ່ແຕກຕ່າງກັນ
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'ປະລິມານ':<10} {'Margin':<15} {'% ຂອງຍອດເງິນ':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) class ຊ່ວຍຄຳນວນ margin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # ເກັບຜົນການຄຳນວນໄວ້ຊົ່ວຄາວ

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """ດຶງ margin ໂດຍໃຊ້ cache"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # margin ຂຶ້ນກັບລາຄາຈິງຂອງ symbol, ໃຫ້ໃຊ້ລາຄາທີ່ກຳລັງສະເໜີຢູ່.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """ຄຳນວນ leverage ທີ່ໃຊ້ຈິງສຳລັບ symbol.

        contract_size ແມ່ນຂະໜາດສັນຍາຂອງ symbol (100000 ສະເພາະຄູ່ເງິນ FX ມາດຕະຖານ);
        ສຳລັບສິນຊັບປະເພດອື່ນ ໃຫ້ສົ່ງຂະໜາດສັນຍາຈິງຂອງ symbol ນັ້ນ.
        """
        # ລາຄາປັດຈຸບັນ (symbol_info_tick ຄືນຄ່າ tick ໂດຍກົງ)
        tick = await self.account.symbol_info_tick(symbol)

        # ຄຳນວນ margin ສຳລັບປະລິມານທີ່ກຳນົດ
        margin = await self.get_margin(symbol, volume)

        # ມູນຄ່າສັນຍາ = ລາຄາ * contract_size * ປະລິມານ
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # ຄຳນວນ margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"margin ສຳລັບ EURUSD 0.10 lot: ${margin:,.2f}")

        # ຄຳນວນ leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"leverage ທີ່ໃຊ້ຈິງ: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OrderCheck](./order_check.md) - ກວດສອບ order ຄົບຖ້ວນ (ລວມທັງ margin)
* [OrderCalcProfit](./order_calc_profit.md) - ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດຂຶ້ນ
* [OrderSend](./order_send.md) - ສົ່ງ order ເພື່ອດຳເນີນການ
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ດຶງຂໍ້ມູນ margin ຂອງບັນຊີ
