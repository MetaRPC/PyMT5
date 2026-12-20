# Stream handelstransaktionshændelser

> **Anmodning:** abonner på realtids-handelstransaktionshændelser (detaljeret revisionsspor).

**API-information:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnTradeTransaction` (defineret i `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Lav-niveau-klient (genereret):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonnerer på realtids-handelstransaktionshændelser.

        Yields:
            OnTradeTransactionData: Data for handelstransaktion.
        """
```

**Request message:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Kun det væsentlige

* **Hvad det er.** Realtids-stream af detaljerede handelstransaktionshændelser (mest omfattende).
* **Hvorfor du har brug for det.** Komplet revisionsspor, detaljeret transaktionslogning, handelsverifikation.
* **Hændelsesdrevet.** Opdateringer udløses øjeblikkeligt ved hver transaktionshændelse.

---

## 🎯 Formål

Brug det til at:

* Bygge komplette revisionslogger for handler
* Følge detaljeret transaktionslivscyklus
* Overvåge ordretilstandsændringer i detaljer
* Verificere handelsudførelse
* Debugge handelsoperationer
* Implementere transaktionsbaseret logik
* Oprette detaljerede handelsjournaler

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere streaming (valgfri)    |

---

## ⬆️ Output - Async Generator

Returnerer en async generator, der yielder `OnTradeTransactionData`-objekter.

**OnTradeTransactionData-felter:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaktionstype                     |
| `trade_transaction`           | `MqlTradeTransaction`     | Detaljeret transaktionsinformation   |
| `trade_request`               | `MqlTradeRequest`         | Oprindelig handelsanmodning          |
| `trade_result`                | `MqlTradeResult`          | Resultat af handelsudførelse         |
| `account_info`                | `OnEventAccountInfo`      | Aktuel kontotilstand                 |
| `terminal_instance_guid_id`   | `str`                     | Terminal-instans-identifikator       |

**Order type enum (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Market buy-ordre                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Market sell-ordre                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy limit afventende ordre           |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell limit afventende ordre          |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy stop afventende ordre            |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell stop afventende ordre           |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy stop limit afventende ordre      |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell stop limit afventende ordre     |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Luk med modsatrettet position        |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Order state enum (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordre tjekket, men endnu ikke accepteret |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordre accepteret                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordre annulleret af klient           |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordre delvist udført                 |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordre fuldt udført                   |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordre afvist                         |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordre udløbet                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordre under registrering             |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordre under ændring                  |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordre under sletning                 |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Deal type enum (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Beskrivelse                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Buy-handel                           |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Sell-handel                          |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Yderligere gebyr                     |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korrektion                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Kommission                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Daglig kommission                    |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Månedlig kommission                  |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Daglig agentkommission               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Månedlig agentkommission             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Rentesats                            |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Annulleret buy-handel                |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Annulleret sell-handel               |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Deal entry enum (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Indgang i position                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Udgang fra position                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Vending af position                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Luk med modsatrettet position        |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal reason enum (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Beskrivelse                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Handel placeret fra desktop-terminal |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Handel placeret fra mobilapp         |
| `SUB_DEAL_REASON_WEB`                 | 2     | Handel placeret fra webterminal      |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Handel placeret af Expert Advisor    |
| `SUB_DEAL_REASON_SL`                  | 4     | Handel pga. Stop Loss-aktivering     |
| `SUB_DEAL_REASON_TP`                  | 5     | Handel pga. Take Profit-aktivering   |
| `SUB_DEAL_REASON_SO`                  | 6     | Handel pga. Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Handel pga. rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Handel pga. variation margin         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Handel pga. split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Handel pga. corporate action         |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Order time type enum (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Order filling type enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Order reason enum (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordre placeret fra desktop-terminal  |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordre placeret fra mobilapp          |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordre placeret fra webterminal       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordre placeret af Expert Advisor     |
| `SUB_ORDER_REASON_SL`        | 5     | Ordre udløst af Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Ordre udløst af Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Ordre udløst af Stop Out             |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Position type enum (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy-position                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell-position                        |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Position reason enum (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position fra desktop-terminal        |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Position fra mobilapp                |
| `SUB_POSITION_REASON_WEB`      | 3     | Position fra webterminal             |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Position fra Expert Advisor          |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-felter (delvis liste):**

| Felt                       | Type     | Beskrivelse                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Deal-ticket-nummer                       |
| `order_ticket`             | `uint64` | Ordre-ticket-nummer                      |
| `symbol`                   | `string` | Handelssymbol                            |
| `type`                     | `enum`   | Transaktionstype                         |
| `order_type`               | `enum`   | Ordretype (market, limit, stop, osv.)    |
| `order_state`              | `enum`   | Ordretilstand (started, placed, osv.)    |
| `deal_type`                | `enum`   | Deal-type (buy, sell)                    |
| `order_time_type`          | `enum`   | Ordre-tidstype (GTC, DAY, osv.)          |
| `price`                    | `double` | Pris                                     |
| `price_stop_loss`          | `double` | Stop loss-pris                           |
| `price_take_profit`        | `double` | Take profit-pris                         |
| `volume`                   | `double` | Volumen                                  |
| `position_ticket`          | `uint64` | Positions-ticket                         |

**MqlTradeRequest-felter:**

| Felt          | Type     | Beskrivelse                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Type af handelsoperation                 |
| `magic`       | `uint64` | Expert Advisor-ID                        |
| `order`       | `uint64` | Ordre-ticket                             |
| `symbol`      | `string` | Handelssymbol                            |
| `volume`      | `double` | Anmodet volumen                          |
| `price`       | `double` | Pris                                     |

**MqlTradeResult-felter:**

| Felt                           | Type     | Beskrivelse                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Intern returkode                         |
| `trade_return_code`            | `uint32` | Returkode for operation                  |
| `deal_ticket`                  | `uint64` | Deal-ticket                              |
| `order_ticket`                 | `uint64` | Ordre-ticket                             |
| `deal_volume`                  | `double` | Deal-volumen                             |
| `deal_price`                   | `double` | Deal-pris                                |
| `current_bid`                  | `double` | Aktuel Bid-pris                          |
| `current_ask`                  | `double` | Aktuel Ask-pris                          |
| `broker_comment_to_operation`  | `string` | Broker-kommentar                         |
| `terminal_dispatch_request_id` | `uint32` | Terminal-anmodnings-ID                   |
| `return_code_external`         | `int32`  | Ekstern (broker) returkode               |

---


## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-streaming-metoder har indbygget beskyttelse mod forbigående gRPC-errors med automatisk genopkobling via `execute_stream_with_reconnect`.
* **Async generator:** Metoden returnerer en async generator - brug `async for` til at forbruge data.
* **Mest detaljeret:** Dette er den mest omfattende transaktions-stream - inkluderer fulde request/result-data.
* **Ingen parametre:** Abonnerer på ALLE handelstransaktioner automatisk.
* **Hændelsesdrevet:** Opdateringer ankommer øjeblikkeligt, når transaktioner indtræffer (ikke periodisk).
* **Komplet livscyklus:** Følger ordreplacering, -ændring, -udførelse og -annullering.
* **Inkluderer fejl:** Modtager hændelser for både vellykkede og mislykkede transaktioner.
* **Resource-intensiv:** Mest detaljerede stream - brug `on_trade`, hvis du ikke har brug for dette detaljeringsniveau.

---

## 🔗 Anvendelseseksempler

### 1) Grundlæggende transaktionsovervågning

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

            print(f"\n[TRANSAKTIONSHÆNDELSE]")
            print(f"   Type: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Ordre: #{tx.order_ticket}")
            print(f"   Handel: #{tx.deal_ticket}")
            print(f"   Position: #{tx.position_ticket}")
            print(f"   Pris: {tx.price}")
            print(f"   Volumen: {tx.volume}")
            print(f"   Ordretilstand: {tx.order_state}")

            # Vis anmodning hvis tilgængelig
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Anmodning:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Volumen: {req.volume}")
                print(f"     Pris: {req.price}")

            # Vis resultat hvis tilgængelig
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Resultat:")
                print(f"     Returkode: {res.trade_return_code}")
                print(f"     Kommentar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nStopper transaktionsovervågning...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Komplet transaktionsrevisionslog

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

                # Skriv til revisionslog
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

                print(f"[{timestamp}] Loggede transaktion: "
                      f"Ordre #{tx.order_ticket}, Handel #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nStopper revisionslog...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Sporing af ordrelivscyklus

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

    order_states = {}  # order_ticket -> liste af tilstande

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Følg ordretilstandsændringer
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIVSCYKLUS] Ordre #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tilstand: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Pris: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopper livscyklus-sporing...")
        print(f"\nSporede {len(order_states)} ordrer")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Overvågning af mislykkede transaktioner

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
            # Tjek for mislykkede transaktioner
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Ikke DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[MISLYKKET TRANSAKTION #{failed_count}]")
                print(f"   Returkode: {res.trade_return_code}")
                print(f"   Kommentar: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Ordre: #{tx.order_ticket}")
                print(f"   Anmodet volumen: {tx.volume}")
                print(f"   Pris: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Oprindelig anmodning:")
                    print(f"     Action: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volumen: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nStopper overvågning. Totalt mislykkede: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Indsamler af transaktionsstatistik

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

            # Tjek succes/fejl
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Udskriv statistik
        print("\n" + "=" * 70)
        print("RAPPORT OVER TRANSAKTIONSSTATISTIK")
        print("=" * 70)
        print(f"Transaktioner i alt: {stats['total_transactions']:>6,}")
        print(f"Vellykkede:          {stats['successful']:>6,}")
        print(f"Mislykkede:          {stats['failed']:>6,}")

        print("\nEfter type:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nEfter tilstand:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Tilstand {state}: {count:>6,}")

        print("\nEfter symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Indsaml statistik i 5 minutter
asyncio.run(collect_transaction_stats(300))
```

### 6) Realtids-handelsjournal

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

            # Opret journalpost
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

            # Tilføj resultatinfo hvis tilgængelig
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Tilføj kontosaldo
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Vis post
            print(f"\n{'=' * 70}")
            print(f"JOURNALPOST #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Tid:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Type:       {entry['type']}")
            print(f"Ordre:      #{entry['order_ticket']}")
            print(f"Handel:     #{entry['deal_ticket']}")
            print(f"Position:   #{entry['position_ticket']}")
            print(f"Pris:       {entry['price']}")
            print(f"Volumen:    {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Tilstand:   {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Egenkapital: ${entry['equity']:.2f}")

            # Gem journal periodisk
            if len(journal_entries) % 10 == 0:
                print(f"\n[GEMT] {len(journal_entries)} poster til journal")

    except KeyboardInterrupt:
        print(f"\n\nStopper journal. Poster i alt: {len(journal_entries)}")

        # Eksportér journal
        with open('trade_journal.txt', 'w') as f:
            f.write("HANDELSJOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Post #{i}\n")
                f.write(f"  Tid: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Ordre: #{entry['order_ticket']}\n")
                f.write(f"  Pris: {entry['price']}\n")
                f.write("\n")

        print(f"Journal eksporteret til trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Se også

* [OnTrade](./on_trade.md) - Enklere handelshændelses-stream (mindre detaljeret)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Send handelsordrer
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verificér ordre før afsendelse
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hent historiske ordrer
