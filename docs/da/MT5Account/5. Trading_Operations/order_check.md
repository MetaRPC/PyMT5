# Tjek ordrens gyldighed

> **Anmodning:** Valider, om en handelsanmodning kan udføres under de aktuelle markedsforhold.

**API-information:**

* **Python API:** `MT5Account.order_check(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCheck` (defineret i `mt5-term-api-trade-functions.proto`)
* **Enums i denne metode:** 4 enums med 23 konstanter (4 input)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Lav-niveau-klient (genereret):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Validerer handelsanmodninger før udførelse.
* **Hvorfor du har brug for det.** Tjek, om kontoen har tilstrækkelig margin, og valider ordreparametre.
* **Brug før afsendelse.** Tjek altid ordrer før afsendelse for at undgå afvisninger.

---

## 🎯 Formål

Brug det til at:

* Verificere tilstrækkelig margin før åbning af positioner
* Validere ordreparametre (pris, volumen, SL/TP)
* Tjekke broker-restriktioner
* Beregne marginkrav
* Estimere ændringer i saldo/egenkapital
* Forhindre afviste ordrer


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
        Checks whether a trade request can be successfully executed.

        Returns:
            OrderCheckData: Result of the trade request check.
        """
```

**Anmodningsbesked:**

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

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Handelsanmodning til validering               |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `OrderCheckData`-objekt med valideringsresultater.

**OrderCheckData-felter:**

| Felt                     | Type                          | Beskrivelse                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktur med valideringsresultat     |

**MrpcMqlTradeCheckResult-felter:**

| Felt                 | Type      | Beskrivelse                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Returkode (0 = succes)               |
| `balance_after_deal` | `double`  | Saldo efter ordreudførelse           |
| `equity_after_deal`  | `double`  | Egenkapital efter ordreudførelse     |
| `profit`             | `double`  | Estimeret fortjeneste/tab            |
| `margin`             | `double`  | Påkrævet margin                      |
| `free_margin`        | `double`  | Fri margin efter ordre               |
| `margin_level`       | `double`  | Marginniveau i procent               |
| `comment`            | `string`  | Kommentar eller fejlbeskrivelse      |

---

## 🧱 Relaterede enums (fra proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Bruges i `MrpcMqlTradeRequest` til at angive typen af handelsoperation.

| Konstantnavn            | Værdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Placer markedsordre                  |
| `TRADE_ACTION_PENDING`  | 1     | Placer afventende ordre              |
| `TRADE_ACTION_SLTP`     | 2     | Modificer SL/TP                      |
| `TRADE_ACTION_MODIFY`   | 3     | Modificer ordre                      |
| `TRADE_ACTION_REMOVE`   | 4     | Fjern ordre                          |
| `TRADE_ACTION_CLOSE_BY` | 5     | Luk med modsat position              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Bruges i `MrpcMqlTradeRequest` til at angive ordretype.

| Konstantnavn                   | Værdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Markeds-BUY-ordre                    |
| `ORDER_TYPE_TF_SELL`           | 1     | Markeds-SELL-ordre                   |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Afventende BUY LIMIT-ordre           |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Afventende SELL LIMIT-ordre          |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Afventende BUY STOP-ordre            |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Afventende SELL STOP-ordre           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Afventende BUY STOP LIMIT-ordre      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Afventende SELL STOP LIMIT-ordre     |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Luk med modsat position              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Bruges i `MrpcMqlTradeRequest` til at angive ordrens filling-tilstand.

| Konstantnavn            | Værdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Udfør tilgængelig volumen, lad resten blive i systemet                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Bruges i `MrpcMqlTradeRequest` til at angive ordrens levetid.

| Konstantnavn               | Værdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OrderCheck - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Ingen udførelse:** Denne metode udfører IKKE ordren, den validerer den kun.
* **Indlejret struktur:** Anmodningen bruger `OrderCheckRequest`, som indeholder `MrpcMqlTradeRequest`.
* **Margintjek:** Returnerer påkrævet margin og fri margin efter ordre.
* **Returkode:** Tjek feltet `returned_code` (0 = succes).
* **Bedste praksis:** Tjek altid før afsendelse, især for store volumener.
* **Ingen garanti for udførelse:** et vellykket tjek garanterer ikke, at ordren bliver udført; markedsforholdene (pris, spread, margin) kan ændre sig før `order_send`.

---

## 🔗 Brugseksempler

### 1) Grundlæggende ordrevalidering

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
        # Opret order check-anmodning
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

        # Tjek ordrens gyldighed
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = gyldig
            print(f"[GYLDIG] Ordren kan udføres!")
            print(f"  Påkrævet margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Fri margin efter: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo efter: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[UGYLDIG] Ordren kan ikke udføres!")
            print(f"  Kode: {result.mql_trade_check_result.returned_code}")
            print(f"  Kommentar: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Tjek-og-send-mønster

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
        # Opret order check-anmodning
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

        # Tjek først ordren
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[TJEK BESTÅET] Ordren er gyldig")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Send nu ordren som en markedsordre.
            # OrderSendRequest er flad (ingen mql_trade_request) og ligger i trading_helper.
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
                print(f"[SUCCES] Ordre udført!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Pris: {send_result.price}")
            else:
                print(f"[FEJLET] {send_result.returned_code_description}")
        else:
            print(f"[TJEK FEJLET] Kan ikke sende ordre")
            print(f"  Årsag: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Tjek flere volumener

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
        print("Tjekker volumener for EURUSD BUY:")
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
                      f"Fri: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FEJL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Find maksimal volumen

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

        # Binær søgning efter maksimal volumen
        current = 0.01

        while current <= 10.0:  # Tjek maks. op til 10 lots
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

        print(f"[RESULTAT] Maksimal volumen: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Marginforbrugs-beregner

> **Bemærk:** påkrævet margin er ikke handlens maksimale tab. Dette måler **marginforbrug**, ikke risiko; for reel risiko (tab til SL) skal du bruge `order_calc_profit`.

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
        # Hent aktuel saldo
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Tjek ordre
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

            print(f"[MARGINFORBRUG]")
            print(f"  Volumen: {volume:.2f} lots")
            print(f"  Aktuel saldo: ${current_balance:,.2f}")
            print(f"  Påkrævet margin: ${margin_required:,.2f}")
            print(f"  Marginforbrug: {margin_use_percent:.2f}% af saldoen")
            print(f"  Fri margin efter: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[FEJL] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Valider ordre før automatiseret handel

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Valider ordre før udførelse"""

        # Tjek ordre
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Tjek tærskel for fri margin (f.eks. 30% minimum)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Utilstrækkelig fri margin (< 30%)'
            }

        # Udfør ordre. OrderSendRequest er flad (ingen mql_trade_request) og ligger
        # i trading_helper; map de validerede felter over (TF- og TMT5-ordretyper
        # deler de samme numeriske værdier, så order_type -> operation er sikkert).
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
        # Opret handelsanmodning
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
            print(f"[SUCCES] Deal: #{result['deal']}, Pris: {result['price']}")
        else:
            print(f"[FEJLET] Trin: {result['stage']}, Fejl: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Send ordrer efter validering
* [OrderCalcMargin](./order_calc_margin.md) - Beregn kun margin
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potentiel fortjeneste/tab
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent kontoens saldo/margin
