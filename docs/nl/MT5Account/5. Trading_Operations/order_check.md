# Ordergeldigheid controleren

> **Verzoek:** valideren of een trade-request onder de huidige marktomstandigheden kan worden uitgevoerd.

**API-informatie:**

* **Python API:** `MT5Account.order_check(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradeFunctions`
* **Proto-definitie:** `OrderCheck` (gedefinieerd in `mt5-term-api-trade-functions.proto`)
* **Enums in deze methode:** 4 enums met 23 constanten (4 invoer)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Methode:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Low-level client (gegenereerd):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Valideert trade-requests vóór uitvoering.
* **Waarom je het nodig hebt.** Controleren of het account voldoende marge heeft en de orderparameters valideren.
* **Gebruik vóór het verzenden.** Controleer orders altijd vóór het verzenden om afwijzingen te voorkomen.

---

## 🎯 Doel

Gebruik het om:

* Te verifiëren dat er voldoende marge is vóór het openen van posities
* De orderparameters te valideren (prijs, volume, SL/TP)
* Broker-beperkingen te controleren
* Margevereisten te berekenen
* Wijzigingen in saldo/equity te schatten
* Afgewezen orders te voorkomen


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
        Controleert of een trade-request succesvol kan worden uitgevoerd.

        Returns:
            OrderCheckData: resultaat van de controle van het trade-request.
        """
```

**Verzoekbericht:**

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

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Te valideren trade-request                    |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `OrderCheckData`-object terug met de validatieresultaten.

**OrderCheckData-velden:**

| Veld                     | Type                          | Beschrijving                         |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Structuur met het validatieresultaat |

**MrpcMqlTradeCheckResult-velden:**

| Veld                 | Type      | Beschrijving                         |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Returncode (0 = succes)              |
| `balance_after_deal` | `double`  | Saldo na uitvoering van de order     |
| `equity_after_deal`  | `double`  | Equity na uitvoering van de order    |
| `profit`             | `double`  | Geschatte winst/verlies              |
| `margin`             | `double`  | Vereiste marge                       |
| `free_margin`        | `double`  | Vrije marge na de order              |
| `margin_level`       | `double`  | Margeniveau in procent               |
| `comment`            | `string`  | Commentaar of foutbeschrijving       |

---

## 🧱 Gerelateerde enums (uit proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Wordt in `MrpcMqlTradeRequest` gebruikt om het type handelsoperatie op te geven.

| Naam constante          | Waarde | Beschrijving                         |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Market-order plaatsen                |
| `TRADE_ACTION_PENDING`  | 1     | Pending order plaatsen               |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP wijzigen                       |
| `TRADE_ACTION_MODIFY`   | 3     | Order wijzigen                       |
| `TRADE_ACTION_REMOVE`   | 4     | Order verwijderen                    |
| `TRADE_ACTION_CLOSE_BY` | 5     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Wordt in `MrpcMqlTradeRequest` gebruikt om het ordertype op te geven.

| Naam constante                 | Waarde | Beschrijving                         |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Market buy-order                     |
| `ORDER_TYPE_TF_SELL`           | 1     | Market sell-order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy limit pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell limit pending order             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy stop pending order               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell stop pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy stop limit pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell stop limit pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Wordt in `MrpcMqlTradeRequest` gebruikt om het fill-modus van de order op te geven.

| Naam constante          | Waarde | Beschrijving                         |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Het beschikbare volume uitvoeren, de rest in het systeem laten                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Wordt in `MrpcMqlTradeRequest` gebruikt om de levensduur van de order op te geven.

| Naam constante             | Waarde | Beschrijving                         |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# De enum-waarden opvragen
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OrderCheck - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Geen uitvoering:** deze methode voert de order NIET uit, maar valideert deze alleen.
* **Geneste structuur:** het verzoek gebruikt `OrderCheckRequest`, dat `MrpcMqlTradeRequest` bevat.
* **Margecontrole:** geeft de vereiste marge en de vrije marge na de order terug.
* **Returncode:** controleer het veld `returned_code` (0 = succes).
* **Best practice:** controleer altijd vóór het verzenden, vooral bij grote volumes.
* **Geen garantie voor uitvoering:** een geslaagde controle garandeert de fill niet; de marktomstandigheden (prijs, spread, marge) kunnen veranderen vóór `order_send`.

---

## 🔗 Gebruiksvoorbeelden

### 1) Basis-ordervalidatie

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
        # Het order-check-verzoek aanmaken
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

        # De ordergeldigheid controleren
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = geldig
            print(f"[VALID] De order kan worden uitgevoerd!")
            print(f"  Vereiste marge: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Vrije marge daarna: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo daarna: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] De order kan niet worden uitgevoerd!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  Commentaar: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Controleer-en-verzend-patroon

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
        # Het order-check-verzoek aanmaken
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

        # Eerst de order controleren
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CONTROLE GESLAAGD] De order is geldig")
            print(f"  Marge: ${check_result.mql_trade_check_result.margin:.2f}")

            # Verzend de order nu als een market-order.
            # OrderSendRequest is plat (geen mql_trade_request) en staat in trading_helper.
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
                print(f"[SUCCESS] Order uitgevoerd!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Prijs: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CONTROLE MISLUKT] Kan de order niet verzenden")
            print(f"  Reden: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Meerdere volumes controleren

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
        print("Volumes controleren voor EURUSD BUY:")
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
                      f"Marge: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Vrij: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Het maximale volume vinden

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

        # Binaire zoekactie naar het maximale volume
        current = 0.01

        while current <= 10.0:  # Controleren tot maximaal 10 lots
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

        print(f"[RESULT] Maximaal volume: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calculator voor margegebruik

> **Opmerking:** de vereiste marge is niet het maximale verlies van de trade. Dit meet het **margegebruik**, niet het risico; gebruik voor het reële risico (verlies tot aan de SL) `order_calc_profit`.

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
        # Het huidige saldo ophalen
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # De order controleren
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

            print(f"[MARGEGEBRUIK]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Huidig saldo: ${current_balance:,.2f}")
            print(f"  Vereiste marge: ${margin_required:,.2f}")
            print(f"  Margegebruik: {margin_use_percent:.2f}% van het saldo")
            print(f"  Vrije marge daarna: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Een order valideren vóór geautomatiseerd handelen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """De order valideren vóór uitvoering"""

        # De order controleren
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # De drempel voor de vrije marge controleren (bijv. minimaal 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # De order uitvoeren. OrderSendRequest is plat (geen mql_trade_request) en staat
        # in trading_helper; map de gevalideerde velden over (TF- en TMT5-ordertypen
        # delen dezelfde numerieke waarden, dus order_type -> operation is veilig).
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
        # Het trade-request aanmaken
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
            print(f"[SUCCESS] Deal: #{result['deal']}, Prijs: {result['price']}")
        else:
            print(f"[FAILED] Stage: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zie ook

* [OrderSend](./order_send.md) - Orders verzenden na validatie
* [OrderCalcMargin](./order_calc_margin.md) - Alleen de marge berekenen
* [OrderCalcProfit](./order_calc_profit.md) - Potentiële winst/verlies berekenen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Accountsaldo/-marge ophalen
