# Sjekk om ordren er gyldig

> **Forespørsel:** Valider om en handelsforespørsel kan utføres under gjeldende markedsforhold.

**API-informasjon:**

* **Python-API:** `MT5Account.order_check(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definisjon:** `OrderCheck` (definert i `mt5-term-api-trade-functions.proto`)
* **Enum i denne metoden:** 4 enum med 23 konstanter (4 inndata)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Lavnivåklient (generert):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Validerer handelsforespørsler før utførelse.
* **Hvorfor du trenger det.** Sjekk om kontoen har tilstrekkelig margin, og valider ordreparametere.
* **Bruk før sending.** Sjekk alltid ordre før sending for å unngå avvisninger.

---

## 🎯 Formål

Bruk den til å:

* Bekrefte tilstrekkelig margin før du åpner posisjoner
* Validere ordreparametere (pris, volum, SL/TP)
* Sjekke broker-begrensninger
* Beregne margin-krav
* Anslå endringer i saldo/egenkapital
* Forhindre avviste ordre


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
        Sjekker om en handelsforespørsel kan utføres.

        Returnerer:
            OrderCheckData: Resultatet av sjekken av handelsforespørselen.
        """
```

**Forespørselsmelding:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Handelsforespørsel som skal valideres
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Type handelsoperasjon
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor-ID
  uint64 order = 3;                            // Ordre-ticket
  string symbol = 4;                           // Symbolnavn
  double volume = 5;                           // Volum i lot
  double price = 6;                            // Pris
  double stop_limit = 7;                       // Stop limit-pris
  double stop_loss = 8;                        // Stop loss-pris
  double take_profit = 9;                      // Take profit-pris
  uint64 deviation = 10;                       // Maksimalt avvik fra pris
  ENUM_ORDER_TYPE_TF order_type = 11;          // Ordretype
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Fyllingsmodus
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Ordrens levetid
  google.protobuf.Timestamp expiration = 14;   // Utløpstid
  string comment = 15;                         // Kommentar
  uint64 position = 16;                        // Posisjons-ticket
  uint64 position_by = 17;                     // Ticket for motsatt posisjon
  google.protobuf.Timestamp expiration_utc = 18;  // Utløpstid (UTC)
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Handelsforespørsel som skal valideres         |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `OrderCheckData`-objekt med valideringsresultater.

**Felt i OrderCheckData:**

| Felt                     | Type                          | Beskrivelse                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktur med valideringsresultat     |

**Felt i MrpcMqlTradeCheckResult:**

| Felt                 | Type      | Beskrivelse                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Returkode (0 = suksess)              |
| `balance_after_deal` | `double`  | Saldo etter utførelse av ordren      |
| `equity_after_deal`  | `double`  | Egenkapital etter utførelse av ordren|
| `profit`             | `double`  | Anslått fortjeneste/tap              |
| `margin`             | `double`  | Nødvendig margin                     |
| `free_margin`        | `double`  | Ledig margin etter ordren            |
| `margin_level`       | `double`  | Margin-nivå i prosent                |
| `comment`            | `string`  | Kommentar eller feilbeskrivelse      |

---

## 🧱 Relaterte enum (fra proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Brukes i `MrpcMqlTradeRequest` for å angi type handelsoperasjon.

| Konstantnavn            | Verdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Legg inn markedsordre                |
| `TRADE_ACTION_PENDING`  | 1     | Legg inn ventende ordre              |
| `TRADE_ACTION_SLTP`     | 2     | Endre SL/TP                          |
| `TRADE_ACTION_MODIFY`   | 3     | Endre ordre                          |
| `TRADE_ACTION_REMOVE`   | 4     | Fjern ordre                          |
| `TRADE_ACTION_CLOSE_BY` | 5     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Brukes i `MrpcMqlTradeRequest` for å angi ordretype.

| Konstantnavn                   | Verdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Markedsordre for kjøp                |
| `ORDER_TYPE_TF_SELL`           | 1     | Markedsordre for salg                |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Ventende Buy Limit-ordre             |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Ventende Sell Limit-ordre            |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Ventende Buy Stop-ordre              |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Ventende Sell Stop-ordre             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Ventende Buy Stop Limit-ordre        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Ventende Sell Stop Limit-ordre       |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Brukes i `MrpcMqlTradeRequest` for å angi fyllingsmodus for ordren.

| Konstantnavn            | Verdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Utfør tilgjengelig volum, la resten ligge i systemet                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Brukes i `MrpcMqlTradeRequest` for å angi ordrens levetid.

| Konstantnavn               | Verdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Gyldig til den kanselleres           |
| `ORDER_TIME_DAY`           | 1     | Gyldig til slutten av gjeldende handelsdag |
| `ORDER_TIME_SPECIFIED`     | 2     | Gyldig til angitt dato og klokkeslett             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Gyldig til angitt dag                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderCheck - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Ingen utførelse:** Denne metoden utfører IKKE ordren, den validerer den bare.
* **Nestet struktur:** Forespørselen bruker `OrderCheckRequest` som inneholder `MrpcMqlTradeRequest`.
* **Marginsjekk:** Returnerer nødvendig margin og ledig margin etter ordren.
* **Returkode:** Sjekk feltet `returned_code` (0 = suksess).
* **Beste praksis:** Sjekk alltid før sending, særlig for store volumer.
* **Ingen garanti for utførelse:** en vellykket sjekk garanterer ikke fylling; markedsforhold (pris, spread, margin) kan endre seg før `order_send`.

---

## 🔗 Brukseksempler

### 1) Grunnleggende ordrevalidering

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
        # Opprett forespørsel om ordresjekk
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

        # Sjekk om ordren er gyldig
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = gyldig
            print(f"[VALID] Ordren kan utføres!")
            print(f"  Nødvendig margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Ledig margin etterpå: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo etterpå: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Ordren kan ikke utføres!")
            print(f"  Kode: {result.mql_trade_check_result.returned_code}")
            print(f"  Kommentar: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Mønster for sjekk og sending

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
        # Opprett forespørsel om ordresjekk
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

        # Sjekk ordren først
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Ordren er gyldig")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Send deretter ordren som markedsordre.
            # OrderSendRequest er flat (ingen mql_trade_request) og ligger i trading_helper.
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
                print(f"[SUCCESS] Ordren er utført!")
                print(f"  Handel: #{send_result.deal}")
                print(f"  Pris: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Kan ikke sende ordren")
            print(f"  Årsak: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Sjekk flere volumer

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
        print("Sjekker volumer for EURUSD BUY:")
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
                print(f"[OK] {volume:>6.2f} lot - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Ledig: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Finn største volum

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

        # Binærsøk etter største volum
        current = 0.01

        while current <= 10.0:  # Maks sjekk opp til 10 lot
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

        print(f"[RESULT] Største volum: {max_volume:.2f} lot")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Kalkulator for marginbruk

> **Merknad:** nødvendig margin er ikke handelens maksimale tap. Dette måler **marginbruk**, ikke risiko; for reell risiko (tap til SL) bruker du `order_calc_profit`.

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
        # Hent gjeldende saldo
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Sjekk ordre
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
            print(f"  Volum: {volume:.2f} lot")
            print(f"  Gjeldende saldo: ${current_balance:,.2f}")
            print(f"  Nødvendig margin: ${margin_required:,.2f}")
            print(f"  Marginbruk: {margin_use_percent:.2f}% av saldo")
            print(f"  Ledig margin etterpå: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Valider ordre før automatisert handel

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Valider ordre før utførelse"""

        # Sjekk ordre
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Sjekk terskel for ledig margin (f.eks. 30 % minimum)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Utfør ordre. OrderSendRequest er flat (ingen mql_trade_request) og ligger
        # i trading_helper; kartlegg de validerte feltene (TF- og TMT5-ordretyper
        # deler de samme numeriske verdiene, så order_type -> operation er trygt).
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
        # Opprett handelsforespørsel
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
            print(f"[SUCCESS] Handel: #{result['deal']}, Pris: {result['price']}")
        else:
            print(f"[FAILED] Steg: {result['stage']}, Feil: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Send ordre etter validering
* [OrderCalcMargin](./order_calc_margin.md) - Beregn bare margin
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potensiell fortjeneste/tap
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent kontosaldo/margin
