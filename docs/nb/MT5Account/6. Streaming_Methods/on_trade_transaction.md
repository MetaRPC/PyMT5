# Stream transaksjonshendelser for handel

> **Forespørsel:** abonner på sanntids transaksjonshendelser for handel (detaljert revisjonsspor).

**API-informasjon:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.SubscriptionService`
* **Proto-definisjon:** `OnTradeTransaction` (definert i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Lavnivåklient (generert):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonnerer på sanntids transaksjonshendelser for handel.

        Gir:
            OnTradeTransactionData: Data for handelstransaksjon.
        """
```

**Forespørselsmelding:**

```protobuf
message OnTradeTransactionRequest {
  // Ingen parametere - abonnerer på alle handelstransaksjoner
}
```

## 💬 Det viktigste

* **Hva det er.** Sanntids stream av detaljerte transaksjonshendelser for handel (mest omfattende).
* **Hvorfor du trenger det.** Fullt revisjonsspor, detaljert transaksjonslogging, verifisering av handler.
* **Hendelsesstyrt.** Oppdateringer utløses med en gang ved hver transaksjonshendelse.

---

## 🎯 Formål

Bruk den til å:

* Bygge komplette revisjonslogger for handel
* Følge detaljert transaksjonslivssyklus
* Overvåke tilstandsendringer for ordre i detalj
* Verifisere handelsutførelse
* Feilsøke handelsoperasjoner
* Lage transaksjonsbasert logikk
* Lage detaljerte handelsjournaler

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte strømming (valgfritt)  |

---

## ⬆️ Utdata - async-generator

Returnerer en async-generator som gir `OnTradeTransactionData`-objekter.

**Felt i OnTradeTransactionData:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaksjonstype                     |
| `trade_transaction`           | `MqlTradeTransaction`     | Detaljert transaksjonsinformasjon    |
| `trade_request`               | `MqlTradeRequest`         | Opprinnelig handelsforespørsel       |
| `trade_result`                | `MqlTradeResult`          | Resultat av handelsutførelse         |
| `account_info`                | `OnEventAccountInfo`      | Gjeldende kontotilstand              |
| `terminal_instance_guid_id`   | `str`                     | Identifikator for terminalinstans    |

**Enum for ordretype (SUB_ENUM_ORDER_TYPE):**

| Navn                              | Verdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Markedskjøpsordre                    |
| `SUB_ORDER_TYPE_SELL`             | 1     | Markedssalgsordre                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ventende buy limit-ordre             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ventende sell limit-ordre            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ventende buy stop-ordre              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ventende sell stop-ordre             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ventende buy stop limit-ordre        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ventende sell stop limit-ordre       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum for ordretilstand (SUB_ENUM_ORDER_STATE):**

| Navn                              | Verdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordre sjekket, men ennå ikke godtatt |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordre godtatt                        |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordre kansellert av klient           |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordre delvis utført                  |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordre fullt utført                   |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordre avvist                         |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordre utløpt                         |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordre registreres                    |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordre endres                         |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordre slettes                        |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum for dealtype (SUB_ENUM_DEAL_TYPE):**

| Navn                                      | Verdi | Beskrivelse                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Kjøpsdeal                            |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Salgsdeal                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldooperasjon                       |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kredittoperasjon                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Tilleggsgebyr                        |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korreksjon                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Kommisjon                            |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Daglig kommisjon                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Månedlig kommisjon                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Daglig agentkommisjon                |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Månedlig agentkommisjon              |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Rentesats                            |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Kansellert kjøpsdeal                 |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Kansellert salgsdeal                 |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum for deal-inngang (SUB_ENUM_DEAL_ENTRY):**

| Navn                       | Verdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Inngang i posisjon                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Utgang fra posisjon                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Reversering av posisjon              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum for dealårsak (SUB_ENUM_DEAL_REASON):**

| Navn                                  | Verdi | Beskrivelse                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Deal lagt inn fra skrivebordsterminal |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Deal lagt inn fra mobilapp           |
| `SUB_DEAL_REASON_WEB`                 | 2     | Deal lagt inn fra webterminal        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Deal lagt inn av Expert Advisor      |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal på grunn av Stop Loss-aktivering |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal på grunn av Take Profit-aktivering |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal på grunn av Stop Out            |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal på grunn av rollover            |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal på grunn av variasjonsmargin    |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal på grunn av split               |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal på grunn av selskapshendelse    |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum for ordretidstype (SUB_ENUM_ORDER_TYPE_TIME):**

| Navn                           | Verdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Gyldig til kansellering              |
| `SUB_ORDER_TIME_DAY`           | 1     | Gyldig til gjeldende handelsdag      |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Gyldig til angitt dato               |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Gyldig til angitt dag                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum for ordrefyllingstype (SUB_ENUM_ORDER_TYPE_FILLING):**

| Navn                         | Verdi | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum for ordreårsak (SUB_ENUM_ORDER_REASON):**

| Navn                         | Verdi | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordre lagt inn fra skrivebordsterminal |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordre lagt inn fra mobilapp          |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordre lagt inn fra webterminal       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordre lagt inn av Expert Advisor     |
| `SUB_ORDER_REASON_SL`        | 5     | Ordre utløst av Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Ordre utløst av Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Ordre utløst av Stop Out             |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum for posisjonstype (SUB_ENUM_POSITION_TYPE):**

| Navn                       | Verdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Kjøpsposisjon                        |
| `SUB_POSITION_TYPE_SELL`   | 1     | Salgsposisjon                        |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum for posisjonsårsak (SUB_ENUM_POSITION_REASON):**

| Navn                           | Verdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisjon fra skrivebordsterminal     |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Posisjon fra mobilapp                |
| `SUB_POSITION_REASON_WEB`      | 3     | Posisjon fra webterminal             |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Posisjon fra Expert Advisor          |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Felt i MqlTradeTransaction (delvis liste):**

| Felt                       | Type     | Beskrivelse                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Deal-ticketnummer                        |
| `order_ticket`             | `uint64` | Ordre-ticketnummer                       |
| `symbol`                   | `string` | Handelssymbol                            |
| `type`                     | `enum`   | Transaksjonstype                         |
| `order_type`               | `enum`   | Ordretype (marked, limit, stop, osv.)    |
| `order_state`              | `enum`   | Ordretilstand (started, placed, osv.)    |
| `deal_type`                | `enum`   | Dealtype (kjøp, salg)                    |
| `order_time_type`          | `enum`   | Ordretidstype (GTC, DAY, osv.)           |
| `price`                    | `double` | Pris                                     |
| `price_stop_loss`          | `double` | Stop loss-pris                           |
| `price_take_profit`        | `double` | Take profit-pris                         |
| `volume`                   | `double` | Volum                                    |
| `position_ticket`          | `uint64` | Posisjonsticket                          |

**Felt i MqlTradeRequest:**

| Felt          | Type     | Beskrivelse                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Type handelsoperasjon                    |
| `magic`       | `uint64` | Expert Advisor-ID                        |
| `order`       | `uint64` | Ordre-ticket                             |
| `symbol`      | `string` | Handelssymbol                            |
| `volume`      | `double` | Forespurt volum                          |
| `price`       | `double` | Pris                                     |

**Felt i MqlTradeResult:**

| Felt                           | Type     | Beskrivelse                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Intern returkode                         |
| `trade_return_code`            | `uint32` | Returkode for operasjonen                |
| `deal_ticket`                  | `uint64` | Deal-ticket                              |
| `order_ticket`                 | `uint64` | Ordre-ticket                             |
| `deal_volume`                  | `double` | Deal-volum                               |
| `deal_price`                   | `double` | Deal-pris                                |
| `current_bid`                  | `double` | Gjeldende bid-pris                       |
| `current_ask`                  | `double` | Gjeldende ask-pris                       |
| `broker_comment_to_operation`  | `string` | Broker-kommentar                         |
| `terminal_dispatch_request_id` | `uint32` | Terminalens forespørsels-ID              |
| `return_code_external`         | `int32`  | Ekstern (broker) returkode               |

---


## 📚 Veiledning

For en detaljert linje-for-linje-forklaring med eksempler, se:
**[OnTradeTransaction - Slik virker det](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle strømmemetoder i `MT5Account` har innebygd beskyttelse mot forbigående gRPC-feil, med automatisk ny tilkobling via `execute_stream_with_reconnect`.
* **Async-generator:** Metoden returnerer en async-generator - bruk `async for` for å konsumere data.
* **Mest detaljert:** Dette er den mest omfattende transaksjonsstreamen - inkluderer full forespørsels-/resultatdata.
* **Ingen parametere:** Abonnerer automatisk på ALLE handelstransaksjoner.
* **Hendelsesstyrt:** Oppdateringer kommer med en gang når transaksjoner skjer (ikke periodisk).
* **Full livssyklus:** Følger innlegging, endring, utførelse og kansellering av ordre.
* **Inkluderer feil:** Mottar hendelser for både vellykkede og mislykkede transaksjoner.
* **Ressurskrevende:** Mest detaljerte stream - bruk `on_trade` hvis du ikke trenger dette detaljnivået.

---

## 🔗 Brukseksempler

### 1) Grunnleggende transaksjonsovervåking

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   Type: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Ordre: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Posisjon: #{tx.position_ticket}")
            print(f"   Pris: {tx.price}")
            print(f"   Volum: {tx.volume}")
            print(f"   Ordretilstand: {tx.order_state}")

            # Vis forespørsel hvis tilgjengelig
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Forespørsel:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Volum: {req.volume}")
                print(f"     Pris: {req.price}")

            # Vis resultat hvis tilgjengelig
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Resultat:")
                print(f"     Returkode: {res.trade_return_code}")
                print(f"     Kommentar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nStopper transaksjonsovervåking...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Komplett revisjonslogg for transaksjoner

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Skriv til revisjonsloggen
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Logget transaksjon: "
                      f"Ordre #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nStopper revisjonslogg...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Sporing av ordrelivssyklus

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> liste med tilstander

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Følg tilstandsendringer for ordre
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Ordre #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tilstand: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Pris: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopper livssyklussporing...")
        print(f"\nSporet {len(order_states)} ordre")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Overvåking av mislykkede transaksjoner

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Sjekk etter mislykkede transaksjoner
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Ikke DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Returkode: {res.trade_return_code}")
                print(f"   Kommentar: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Ordre: #{tx.order_ticket}")
                print(f"   Forespurt volum: {tx.volume}")
                print(f"   Pris: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Opprinnelig forespørsel:")
                    print(f"     Handling: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volum: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nStopper overvåking. Totalt mislykket: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Innsamler for transaksjonsstatistikk

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Sjekk suksess/feil
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Skriv ut statistikk
        print("\n" + "=" * 70)
        print("RAPPORT FOR TRANSAKSJONSSTATISTIKK")
        print("=" * 70)
        print(f"Totalt antall transaksjoner:  {stats['total_transactions']:>6,}")
        print(f"Vellykkede:          {stats['successful']:>6,}")
        print(f"Mislykkede:              {stats['failed']:>6,}")

        print("\nEtter type:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nEtter tilstand:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Tilstand {state}: {count:>6,}")

        print("\nEtter symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Samle statistikk i 5 minutter
asyncio.run(collect_transaction_stats(300))
```

### 6) Sanntids handelsjournal

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Opprett journaloppføring
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Legg til resultatinfo hvis tilgjengelig
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Legg til kontosaldo
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Vis oppføring
            print(f"\n{'=' * 70}")
            print(f"JOURNALOPPFØRING #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Tid:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Type:       {entry['type']}")
            print(f"Ordre:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Posisjon:   #{entry['position_ticket']}")
            print(f"Pris:      {entry['price']}")
            print(f"Volum:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Tilstand:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:    ${entry['balance']:.2f}")
                print(f"Egenkapital:     ${entry['equity']:.2f}")

            # Lagre journalen periodisk
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} oppføringer i journalen")

    except KeyboardInterrupt:
        print(f"\n\nStopper journal. Totalt antall oppføringer: {len(journal_entries)}")

        # Eksporter journal
        with open('trade_journal.txt', 'w') as f:
            f.write("HANDELSJOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Oppføring #{i}\n")
                f.write(f"  Tid: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Ordre: #{entry['order_ticket']}\n")
                f.write(f"  Pris: {entry['price']}\n")
                f.write("\n")

        print(f"Journal eksportert til trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Se også

* [OnTrade](./on_trade.md) - Enklere stream av handelshendelser (mindre detaljert)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Send handelsordre
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verifiser ordre før sending
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hent historiske ordre
