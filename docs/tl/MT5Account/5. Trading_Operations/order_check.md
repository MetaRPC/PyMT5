# Suriin ang Validity ng Order

> **Request:** I-validate kung maaaring i-execute ang trading request sa kasalukuyang kondisyon ng market.

**Impormasyon sa API:**

* **Python API:** `MT5Account.order_check(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **Definisyon ng Proto:** `OrderCheck` (tinukoy sa `mt5-term-api-trade-functions.proto`)
* **Mga enum sa method na ito:** 4 enum na may 23 constants (4 input)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Low-level client (generated):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Ang mahalaga lang

* **Ano ito.** Nagva-validate ng trading request bago ang execution.
* **Bakit mo kailangan ito.** Suriin kung may sapat na margin ang account at i-validate ang mga parameter ng order.
* **Gamitin bago magpadala.** Palaging suriin ang order bago ipadala para maiwasan ang rejection.

---

## 🎯 Layunin

Gamitin para:

* I-verify ang sapat na margin bago magbukas ng posisyon
* I-validate ang mga parameter ng order (price, volume, SL/TP)
* Suriin ang mga limitasyon ng broker
* Kalkulahin ang kinakailangang margin
* Tantiyahin ang pagbabago sa balance/Equity
* Pigilan ang pagka-reject ng order

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Sinusuri kung maaaring matagumpay na i-execute ang trading request.

        Returns:
            OrderCheckData: Resulta ng pagsusuri sa trade request.
        """
```

**Request message:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Input

| Parameter            | Uri                            | Deskripsyon                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Trading request na iva-validate       |
| `deadline`           | `Optional[datetime]`           | Deadline ng operasyon (opsyonal)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event para kanselahin ang request (opsyonal) |

---

## ⬆️ Output

Nagbabalik ng object na `OrderCheckData` na may resulta ng validation.

**OrderCheckData fields:**

| Field                    | Uri                          | Deskripsyon                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Istraktura ng resulta ng validation              |

**MrpcMqlTradeCheckResult fields:**

| Field                | Uri      | Deskripsyon                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Return code (0 = tagumpay)           |
| `balance_after_deal` | `double`  | Balance pagkatapos i-execute ang order       |
| `equity_after_deal`  | `double`  | Equity pagkatapos i-execute ang order        |
| `profit`             | `double`  | Tinantiyang tubo/lugi        |
| `margin`             | `double`  | Kinakailangang margin               |
| `free_margin`        | `double`  | Free margin pagkatapos ng order            |
| `margin_level`       | `double`  | Porsyento ng margin level              |
| `comment`            | `string`  | Komento o paglalarawan ng error        |

---

## 🧱 Mga kaugnay na enum (mula sa proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Ginagamit sa `MrpcMqlTradeRequest` para tukuyin ang uri ng trading operation.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Place market order             |
| `TRADE_ACTION_PENDING`  | 1     | Place pending order           |
| `TRADE_ACTION_SLTP`     | 2     | Modify SL/TP                   |
| `TRADE_ACTION_MODIFY`   | 3     | Modify order                   |
| `TRADE_ACTION_REMOVE`   | 4     | Remove order                      |
| `TRADE_ACTION_CLOSE_BY` | 5     | Isara gamit ang kabaligtarang posisyon |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Ginagamit sa `MrpcMqlTradeRequest` para tukuyin ang uri ng order.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Market buy order                     |
| `ORDER_TYPE_TF_SELL`           | 1     | Market sell order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Pending Buy Limit order              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Pending Sell Limit order             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Pending Buy Stop order               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Pending Sell Stop order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Pending Buy Stop Limit order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Pending Sell Stop Limit order        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Isara gamit ang kabaligtarang posisyon |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# I-access ang enum value
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Ginagamit sa `MrpcMqlTradeRequest` para tukuyin ang order filling mode.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | I-execute ang available na volume; iwan ang natitira sa system                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Ginagamit sa `MrpcMqlTradeRequest` para tukuyin ang validity period ng order.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Valid hanggang kanselahin            |
| `ORDER_TIME_DAY`           | 1     | Valid hanggang sa dulo ng trading day ngayon |
| `ORDER_TIME_SPECIFIED`     | 2     | Valid hanggang sa tinukoy na petsa at oras             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Valid hanggang sa tinukoy na araw  |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**[OrderCheck - Paano ito gumagana](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Mga Tala at Tip

* **Awtomatikong reconnection:** Lahat ng method ng `MT5Account` ay may built-in na proteksyon laban sa pansamantalang gRPC error sa pamamagitan ng awtomatikong reconnect via `execute_with_reconnect`.
* **Walang execution:** HINDI ine-execute ng method na ito ang order — validation lang.
* **Nested na istruktura:** Gumagamit ang request ng `OrderCheckRequest` na may `MrpcMqlTradeRequest`.
* **Pagsusuri ng margin:** Ibinabalik ang kinakailangang margin at free margin pagkatapos ng order.
* **Return code:** Suriin ang field na `returned_code` (0 = tagumpay).
* **Pinakamahusay na gawi:** Palaging suriin bago magpadala, lalo na sa malaking volume.
* **Hindi garantiya ng execution:** Ang matagumpay na check ay hindi naggagarantiya ng fill; maaaring magbago ang kondisyon ng market (price, spread, margin) bago ang `order_send`.

---

## 🔗 Mga Halimbawa ng Paggamit

### 1) Batayang validation ng order

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Gumawa ng order check request
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Suriin ang validity ng order
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valid
            print(f"[VALID] Maisasagawa ang order!")
            print(f"  Margin required: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Balance after: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Hindi maisasagawa ang order!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  Comment: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Pattern na suriin at ipadala

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Gumawa ng order check request
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Una, suriin ang order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Valid ang order")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Ipadala na ang order bilang market order.
            # Ang OrderSendRequest ay flat (walang mql_trade_request) at nasa trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Na-execute ang order!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Price: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Hindi maipadala ang order")
            print(f"  Reason: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Suriin ang iba't ibang volume

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Sinusuri ang volume para sa EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Hanapin ang maximum na volume

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Binary search para sa maximum volume
        current = 0.01

        while current <= 10.0:  # Suriin hanggang 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Maximum na volume: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calculator ng paggamit ng margin

> **Tandaan:** kinakailangang margin hindi ang maximum na lugi ng trade. Sinusukat nito ang **paggamit ng margin**, hindi ang panganib; para sa tunay na panganib (lugi hanggang SL) gamitin ang `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Kunin ang kasalukuyang balance
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Suriin ang order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Current balance: ${current_balance:,.2f}")
            print(f"  Margin required: ${margin_required:,.2f}")
            print(f"  Margin usage: {margin_use_percent:.2f}% ng balance")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) I-validate ang order bago ang automated trading

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """I-validate ang order bago i-execute"""

        # Suriin ang order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Suriin ang threshold ng free margin (hal., minimum 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Eksekusi order. OrderSendRequest bersifat flat (tanpa mql_trade_request) dan berada
        # sa trading_helper; i-map ang na-validate na field (pareho ang numeric value
        # ng uri ng order TF at TMT5, kaya ligtas ang order_type -> operation).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Gumawa ng trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Price: {result['price']}")
        else:
            print(f"[FAILED] Stage: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Tingnan din

* [OrderSend](./order_send.md) - Magpadala ng order pagkatapos mag-validate
* [OrderCalcMargin](./order_calc_margin.md) - Kalkulahin ang margin lang
* [OrderCalcProfit](./order_calc_profit.md) - Kalkulahin ang potensyal na tubo/lugi
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Kunin ang balance/margin ng account