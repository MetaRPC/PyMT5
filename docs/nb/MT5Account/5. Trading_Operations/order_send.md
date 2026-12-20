# Send markedsordre eller ventende ordre

> **Forespørsel:** Send en markedsordre eller ventende ordre til handelsserveren.

**API-informasjon:**

* **Python-API:** `MT5Account.order_send(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definisjon:** `OrderSend` (definert i `mt5-term-api-trading-helper.proto`)
* **Enum i denne metoden:** 2 enum med 13 konstanter (2 inndata)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Lavnivåklient (generert):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Sender markedsordre eller ventende ordre til MT5-handelsserveren.
* **Hvorfor du trenger det.** Hovedmetoden for å åpne posisjoner og legge inn ventende ordre.
* **Suksesskode.** Returkode 10009 betyr suksess.

---

## 🎯 Formål

Bruk den til å:

* Åpne markedsposisjoner (BUY eller SELL)
* Legge inn ventende ordre (LIMIT, STOP, STOP_LIMIT)
* Sette nivåer for Stop Loss og Take Profit
* Angi utløp for ordren
* Legge til ordrekommentarer og magic-numre

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderSend - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Sender en markedsordre eller ventende ordre til handelsserveren asynkront.

        Returnerer:
            OrderSendData: Svar med bekreftelsesdata for handel/ordre.
        """
```

**Forespørselsmelding:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Handelssymbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Ordretype (BUY, SELL, BUY_LIMIT osv.)
  double volume = 3;                             // Ordrevolum i lot
  double price = 4;                              // Ordrepris (for ventende ordre)
  uint64 slippage = 5;                           // Maks slippage i punkter
  double stop_loss = 6;                          // Stop loss-pris (valgfri)
  double take_profit = 7;                        // Take profit-pris (valgfri)
  string comment = 8;                            // Ordrekommentar
  uint64 expert_id = 9;                          // Expert Advisor-ID (magic-nummer)
  double stop_limit_price = 10;                  // Stop limit-pris (for STOP_LIMIT-ordre)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Utløpstype (GTC, DAY osv.)
  google.protobuf.Timestamp expiration_time = 12;       // Utløpstid
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Ordreforespørsel (se felt over)               |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `OrderSendData`-objekt.

**Felt i OrderSendData:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Returkode (10009 = suksess)          |
| `deal`                        | `uint32`  | Handel-ticket (for markedsordre)     |
| `order`                       | `uint32`  | Ordre-ticket (for ventende ordre)    |
| `volume`                      | `double`  | Utført volum                         |
| `price`                       | `double`  | Utførelsespris                       |
| `bid`                         | `double`  | Gjeldende bid-pris                   |
| `ask`                         | `double`  | Gjeldende ask-pris                   |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint32`  | Forespørsels-ID                      |
| `ret_code_external`           | `uint64`  | Ekstern returkode                    |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse av returkoden            |

---

## 🧱 Relaterte enum (fra proto)

### `TMT5_ENUM_ORDER_TYPE`

Brukes i `OrderSendRequest` for å angi ordretype.

| Konstantnavn                      | Verdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Markedsordre for kjøp                |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Markedsordre for salg                |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Ventende Buy Limit-ordre             |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Ventende Sell Limit-ordre            |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Ventende Buy Stop-ordre              |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Ventende Sell Stop-ordre             |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Ventende Buy Stop Limit-ordre        |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Ventende Sell Stop Limit-ordre       |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Få tilgang til enum-verdier
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Brukes i `OrderSendRequest` for å angi ordrens levetid.

| Konstantnavn                    | Verdi | Beskrivelse                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Gyldig til den kanselleres           |
| `TMT5_ORDER_TIME_DAY`           | 1     | Gyldig til slutten av gjeldende handelsdag |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Gyldig til angitt dato               |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Gyldig til angitt dag                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Få tilgang til enum-verdier
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Returkode:** Sjekk alltid `returned_code == 10009` for å bekrefte suksess.
* **Marked vs ventende:** Bruk operation 0 (BUY) eller 1 (SELL) for markedsordre, andre koder for ventende ordre.
* **Slippage:** Sett passende slippage for markedsordre for å tillate prisbevegelse.
* **Volum:** Volum angis i lot (f.eks. 0.01 = 1 mikro-lot).
* **SL/TP:** Kan settes når ordren legges inn, eller endres senere.
* **Magic-nummer:** Bruk `expert_id` for å identifisere ordre fra EA-en din.
* **Resultat (deal/order):** `order_send` returnerer `deal` (handel-ID) og `order` (ticket for ventende ordre). For å endre eller lukke den resulterende **posisjonen**, bruk ikke `deal` som posisjons-ticket: hent ticketen fra `opened_orders().position_infos`.
* **Validering:** Bruk `order_check` før sending for å validere ordren.

---

## 🔗 Brukseksempler

### 1) Send markedsordre BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Opprett forespørsel om markedsordre BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 mikro-lot)
            price=0,      # 0 for markedsordre
            slippage=20,  # 20 punkter maks slippage
            stop_loss=0,  # Ingen SL
            take_profit=0,  # Ingen TP
            comment="Market BUY",
            expert_id=12345
        )

        # Send ordre
        result = await account.order_send(request)

        # Sjekk resultat
        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordren er utført!")
            print(f"  Handel: #{result.deal}")
            print(f"  Volum: {result.volume}")
            print(f"  Pris: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kode: {result.returned_code}")
            print(f"  Beskrivelse: {result.returned_code_description}")
            print(f"  Kommentar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Send markedsordre med SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Hent gjeldende pris først
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Beregn SL/TP-nivåer (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pip under
        tp_price = current_ask + (50 * pip_size)  # 50 pip over

        # Opprett BUY-ordre med SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordre med SL/TP er utført!")
            print(f"  Inngang: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Legg inn ventende BUY LIMIT-ordre

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Hent gjeldende pris
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Legg inn BUY LIMIT 20 pip under gjeldende pris
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Opprett BUY LIMIT-ordre
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Brukes ikke for ventende ordre
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT-ordre er lagt inn!")
            print(f"  Ordre: #{result.order}")
            print(f"  Pris: {limit_price:.5f}")
            print(f"  Gjeldende: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Legg inn BUY STOP-ordre med utløp

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Hent gjeldende pris
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Legg inn BUY STOP 20 pip over gjeldende pris
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Sett utløp til 1 time fra nå
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Opprett BUY STOP-ordre
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP-ordre er lagt inn!")
            print(f"  Ordre: #{result.order}")
            print(f"  Pris: {stop_price:.5f}")
            print(f"  Utløper: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Flere ordre med feilhåndtering

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Handel #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Vellykket: {successful}, Feilet: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ordre med retry-logikk

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # sekunder

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Ordren ble utført på forsøk {attempt}!")
                print(f"  Handel: #{result.deal}")
                print(f"  Pris: {result.price}")
                break
            else:
                print(f"[FAILED] Kode: {result.returned_code}")
                print(f"  Beskrivelse: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Prøver igjen om {retry_delay} sekunder...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Maks antall forsøk nådd. Gir opp.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Se også

* [OrderCheck](./order_check.md) - Valider ordre før sending
* [OrderModify](./order_modify.md) - Endre eksisterende ordre
* [OrderClose](./order_close.md) - Lukk posisjoner
* [OrderCalcMargin](./order_calc_margin.md) - Beregn nødvendig margin
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potensiell fortjeneste/tap
