# Kontrollera orderns giltighet

> **Begäran:** validera om en handelsbegäran kan utföras under aktuella marknadsförhållanden.

**API-information:**

* **Python-API:** `MT5Account.order_check(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCheck` (definierad i `mt5-term-api-trade-functions.proto`)
* **Enums i denna metod:** 4 enums med 23 konstanter (4 indata)

### RPC

* **Tjänst:** `mt5_term_api.TradeFunctions`
* **Metod:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Klient på låg nivå (genererad):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Validerar handelsbegäranden före utförande.
* **Varför du behöver det.** Kontrollera om kontot har tillräcklig marginal och validera orderparametrar.
* **Använd före skickande.** Kontrollera alltid ordrar innan de skickas för att undvika avvisningar.

---

## 🎯 Syfte

Använd det för att:

* Verifiera tillräcklig marginal innan positioner öppnas
* Validera orderparametrar (pris, volym, SL/TP)
* Kontrollera broker-restriktioner
* Beräkna marginalkrav
* Uppskatta förändringar i saldo/equity
* Förhindra avvisade ordrar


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
        Kontrollerar om en handelsbegäran kan utföras framgångsrikt.

        Returns:
            OrderCheckData: resultatet av kontrollen av handelsbegäran.
        """
```

**Begäranmeddelande:**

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

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Handelsbegäran att validera                   |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `OrderCheckData`-objekt med valideringsresultat.

**OrderCheckData-fält:**

| Fält                     | Typ                           | Beskrivning                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktur med valideringsresultat     |

**MrpcMqlTradeCheckResult-fält:**

| Fält                 | Typ       | Beskrivning                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Returkod (0 = framgång)              |
| `balance_after_deal` | `double`  | Saldo efter orderutförande           |
| `equity_after_deal`  | `double`  | Equity efter orderutförande          |
| `profit`             | `double`  | Uppskattad vinst/förlust             |
| `margin`             | `double`  | Nödvändig marginal                   |
| `free_margin`        | `double`  | Fri marginal efter order             |
| `margin_level`       | `double`  | Marginalnivå i procent               |
| `comment`            | `string`  | Kommentar eller felbeskrivning       |

---

## 🧱 Relaterade enums (från proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Används i `MrpcMqlTradeRequest` för att ange typen av handelsoperation.

| Konstantnamn            | Värde | Beskrivning                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Lägg marknadsorder                   |
| `TRADE_ACTION_PENDING`  | 1     | Lägg väntande order                  |
| `TRADE_ACTION_SLTP`     | 2     | Modifiera SL/TP                      |
| `TRADE_ACTION_MODIFY`   | 3     | Modifiera order                      |
| `TRADE_ACTION_REMOVE`   | 4     | Ta bort order                        |
| `TRADE_ACTION_CLOSE_BY` | 5     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Används i `MrpcMqlTradeRequest` för att ange ordertyp.

| Konstantnamn                   | Värde | Beskrivning                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Marknadsorder köp                    |
| `ORDER_TYPE_TF_SELL`           | 1     | Marknadsorder sälj                   |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Väntande Buy Limit-order             |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Väntande Sell Limit-order            |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Väntande Buy Stop-order              |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Väntande Sell Stop-order             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Väntande Buy Stop Limit-order        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Väntande Sell Stop Limit-order       |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Används i `MrpcMqlTradeRequest` för att ange orderns fyllnadsläge.

| Konstantnamn            | Värde | Beskrivning                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Utför tillgänglig volym, lämna resten i systemet                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Används i `MrpcMqlTradeRequest` för att ange orderns livslängd.

| Konstantnamn               | Värde | Beskrivning                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Giltig tills den annulleras          |
| `ORDER_TIME_DAY`           | 1     | Giltig till aktuell handelsdag       |
| `ORDER_TIME_SPECIFIED`     | 2     | Giltig till angivet datum och tid             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Giltig till angiven dag              |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderCheck - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Ingen körning:** denna metod utför INTE ordern, utan validerar den endast.
* **Nästlad struktur:** begäran använder `OrderCheckRequest` som innehåller `MrpcMqlTradeRequest`.
* **Marginalkontroll:** returnerar nödvändig marginal och fri marginal efter order.
* **Returkod:** kontrollera fältet `returned_code` (0 = framgång).
* **Bästa praxis:** kontrollera alltid innan du skickar, särskilt för stora volymer.
* **Ingen garanti för utförande:** en lyckad kontroll garanterar inte fyllnaden; marknadsförhållanden (pris, spread, marginal) kan ändras före `order_send`.

---

## 🔗 Användningsexempel

### 1) Grundläggande ordervalidering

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
        # Skapa begäran om orderkontroll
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

        # Kontrollera orderns giltighet
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = giltig
            print(f"[VALID] Ordern kan utföras!")
            print(f"  Nödvändig marginal: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Fri marginal efter: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo efter: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Ordern kan inte utföras!")
            print(f"  Kod: {result.mql_trade_check_result.returned_code}")
            print(f"  Kommentar: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Mönster för kontroll och skickande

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
        # Skapa begäran om orderkontroll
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

        # Kontrollera ordern först
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[KONTROLL GODKÄND] Ordern är giltig")
            print(f"  Marginal: ${check_result.mql_trade_check_result.margin:.2f}")

            # Skicka nu ordern som en marknadsorder.
            # OrderSendRequest är platt (ingen mql_trade_request) och finns i trading_helper.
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
                print(f"[SUCCESS] Ordern utförd!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Pris: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[KONTROLL MISSLYCKADES] Kan inte skicka order")
            print(f"  Orsak: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Kontrollera flera volymer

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
        print("Kontrollerar volymer för EURUSD BUY:")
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
                      f"Marginal: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Fri: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Hitta maximal volym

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

        # Binärsökning efter maximal volym
        current = 0.01

        while current <= 10.0:  # Kontrollera upp till max 10 lots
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

        print(f"[RESULT] Maximal volym: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Kalkylator för marginalanvändning

> **Obs:** nödvändig marginal är inte affärens maximala förlust. Detta mäter **marginalanvändning**, inte risk; för verklig risk (förlust fram till SL) använd `order_calc_profit`.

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
        # Hämta aktuellt saldo
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Kontrollera ordern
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

            print(f"[MARGINALANVÄNDNING]")
            print(f"  Volym: {volume:.2f} lots")
            print(f"  Aktuellt saldo: ${current_balance:,.2f}")
            print(f"  Nödvändig marginal: ${margin_required:,.2f}")
            print(f"  Marginalanvändning: {margin_use_percent:.2f}% av saldo")
            print(f"  Fri marginal efter: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Validera order före automatiserad handel

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validera ordern innan den utförs"""

        # Kontrollera ordern
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Kontrollera tröskel för fri marginal (t.ex. minst 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Otillräcklig fri marginal (< 30%)'
            }

        # Utför ordern. OrderSendRequest är platt (ingen mql_trade_request) och finns
        # i trading_helper; mappa de validerade fälten (TF- och TMT5-ordertyper
        # delar samma numeriska värden, så order_type -> operation är säkert).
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
        # Skapa handelsbegäran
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
            print(f"[SUCCESS] Deal: #{result['deal']}, Pris: {result['price']}")
        else:
            print(f"[FAILED] Steg: {result['stage']}, Fel: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se även

* [OrderSend](./order_send.md) - Skicka ordrar efter validering
* [OrderCalcMargin](./order_calc_margin.md) - Beräkna endast marginal
* [OrderCalcProfit](./order_calc_profit.md) - Beräkna potentiell vinst/förlust
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hämta kontots saldo/marginal
