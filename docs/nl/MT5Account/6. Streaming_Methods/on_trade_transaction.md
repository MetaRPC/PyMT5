# Stream van handelstransactie-events

> **Verzoek:** abonneren op realtime handelstransactie-events (gedetailleerde audit trail).

**API-informatie:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definitie:** `OnTradeTransaction` (gedefinieerd in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Low-level client (gegenereerd):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonneert op realtime handelstransactie-events.

        Yields:
            OnTradeTransactionData: handelstransactiegegevens.
        """
```

**Verzoekbericht:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Alleen het essentiële

* **Wat het is.** Realtime stream van gedetailleerde handelstransactie-events (het meest uitgebreid).
* **Waarom je het nodig hebt.** Volledige audit trail, gedetailleerde transactielogging, tradeverificatie.
* **Event-gedreven.** Updates worden onmiddellijk geactiveerd bij elk transactie-event.

---

## 🎯 Doel

Gebruik het om:

* Volledige trade-audit-logs te bouwen
* De gedetailleerde levenscyclus van transacties te volgen
* Orderstatuswijzigingen in detail te monitoren
* Tradeuitvoering te verifiëren
* Handelsoperaties te debuggen
* Transactie-gebaseerde logica te implementeren
* Gedetailleerde handelsdagboeken te maken

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om de streaming te annuleren (optioneel) |

---

## ⬆️ Uitvoer - Async generator

Geeft een async generator terug die `OnTradeTransactionData`-objecten yield't.

**OnTradeTransactionData-velden:**

| Veld                          | Type                      | Beschrijving                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transactietype                       |
| `trade_transaction`           | `MqlTradeTransaction`     | Gedetailleerde transactie-informatie |
| `trade_request`               | `MqlTradeRequest`         | Oorspronkelijk trade-request         |
| `trade_result`                | `MqlTradeResult`          | Resultaat van de tradeuitvoering     |
| `account_info`                | `OnEventAccountInfo`      | Huidige accountstatus                |
| `terminal_instance_guid_id`   | `str`                     | Identifier van de terminalinstantie  |

**Enum voor ordertype (SUB_ENUM_ORDER_TYPE):**

| Naam                              | Waarde | Beschrijving                         |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Market buy-order                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Market sell-order                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy limit pending order              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell limit pending order             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy stop pending order               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell stop pending order              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy stop limit pending order         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell stop limit pending order        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum voor orderstatus (SUB_ENUM_ORDER_STATE):**

| Naam                              | Waarde | Beschrijving                         |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order gecontroleerd, maar nog niet geaccepteerd |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order geaccepteerd                   |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order geannuleerd door de client     |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order gedeeltelijk uitgevoerd        |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order volledig uitgevoerd            |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order afgewezen                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order vervallen                      |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order wordt geregistreerd            |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order wordt gewijzigd                |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order wordt verwijderd               |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum voor dealtype (SUB_ENUM_DEAL_TYPE):**

| Naam                                      | Waarde | Beschrijving                         |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Buy-deal                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Sell-deal                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldo-operatie                       |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Krediet-operatie                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Aanvullende kosten                   |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Correctie                            |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Commissie                            |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Dagelijkse commissie                 |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Maandelijkse commissie               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Dagelijkse agentcommissie            |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Maandelijkse agentcommissie          |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Rente                                |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Geannuleerde buy-deal                |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Geannuleerde sell-deal               |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum voor deal-entry (SUB_ENUM_DEAL_ENTRY):**

| Naam                       | Waarde | Beschrijving                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Instap in een positie                |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Uitstap uit een positie              |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Omkering van een positie             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum voor de reden van de deal (SUB_ENUM_DEAL_REASON):**

| Naam                                  | Waarde | Beschrijving                         |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Deal geplaatst vanaf de desktopterminal |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Deal geplaatst vanaf de mobiele app  |
| `SUB_DEAL_REASON_WEB`                 | 2     | Deal geplaatst vanaf de webterminal  |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Deal geplaatst door een Expert Advisor |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal door activering van Stop Loss   |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal door activering van Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal door Stop Out                   |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal door rollover                   |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal door variation margin           |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal door split                      |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal door corporate action           |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum voor het tijdstype van de order (SUB_ENUM_ORDER_TYPE_TIME):**

| Naam                           | Waarde | Beschrijving                         |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum voor het fill-type van de order (SUB_ENUM_ORDER_TYPE_FILLING):**

| Naam                         | Waarde | Beschrijving                         |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum voor de reden van de order (SUB_ENUM_ORDER_REASON):**

| Naam                         | Waarde | Beschrijving                         |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order geplaatst vanaf de desktopterminal |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order geplaatst vanaf de mobiele app |
| `SUB_ORDER_REASON_WEB`       | 3     | Order geplaatst vanaf de webterminal |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order geplaatst door een Expert Advisor |
| `SUB_ORDER_REASON_SL`        | 5     | Order geactiveerd door Stop Loss     |
| `SUB_ORDER_REASON_TP`        | 6     | Order geactiveerd door Take Profit   |
| `SUB_ORDER_REASON_SO`        | 7     | Order geactiveerd door Stop Out      |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum voor positietype (SUB_ENUM_POSITION_TYPE):**

| Naam                       | Waarde | Beschrijving                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy-positie                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell-positie                         |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum voor de reden van de positie (SUB_ENUM_POSITION_REASON):**

| Naam                           | Waarde | Beschrijving                         |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Positie vanaf de desktopterminal     |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Positie vanaf de mobiele app         |
| `SUB_POSITION_REASON_WEB`      | 3     | Positie vanaf de webterminal         |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Positie vanaf een Expert Advisor     |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-velden (gedeeltelijke lijst):**

| Veld                       | Type     | Beschrijving                             |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Ticketnummer van de deal                 |
| `order_ticket`             | `uint64` | Ticketnummer van de order                |
| `symbol`                   | `string` | Handelssymbool                           |
| `type`                     | `enum`   | Transactietype                           |
| `order_type`               | `enum`   | Ordertype (market, limit, stop, enz.)    |
| `order_state`              | `enum`   | Orderstatus (started, placed, enz.)      |
| `deal_type`                | `enum`   | Dealtype (buy, sell)                     |
| `order_time_type`          | `enum`   | Tijdstype van de order (GTC, DAY, enz.)  |
| `price`                    | `double` | Prijs                                    |
| `price_stop_loss`          | `double` | Stop loss-prijs                          |
| `price_take_profit`        | `double` | Take profit-prijs                        |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Positie-ticket                           |

**MqlTradeRequest-velden:**

| Veld          | Type     | Beschrijving                             |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Type handelsoperatie                     |
| `magic`       | `uint64` | Expert Advisor-ID                        |
| `order`       | `uint64` | Order-ticket                             |
| `symbol`      | `string` | Handelssymbool                           |
| `volume`      | `double` | Aangevraagd volume                       |
| `price`       | `double` | Prijs                                    |

**MqlTradeResult-velden:**

| Veld                           | Type     | Beschrijving                             |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Interne returncode                       |
| `trade_return_code`            | `uint32` | Returncode van de operatie               |
| `deal_ticket`                  | `uint64` | Deal-ticket                              |
| `order_ticket`                 | `uint64` | Order-ticket                             |
| `deal_volume`                  | `double` | Dealvolume                               |
| `deal_price`                   | `double` | Dealprijs                                |
| `current_bid`                  | `double` | Huidige Bid-prijs                        |
| `current_ask`                  | `double` | Huidige Ask-prijs                        |
| `broker_comment_to_operation`  | `string` | Broker-commentaar                        |
| `terminal_dispatch_request_id` | `uint32` | Terminal-verzoek-ID                      |
| `return_code_external`         | `int32`  | Externe (broker-)returncode              |

---


## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle streaming-methoden van `MT5Account` hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_stream_with_reconnect`.
* **Async generator:** de methode geeft een async generator terug - gebruik `async for` om gegevens te consumeren.
* **Meest gedetailleerd:** dit is de meest uitgebreide transactiestream - bevat de volledige verzoek-/resultaatgegevens.
* **Geen parameters:** abonneert automatisch op ALLE handelstransacties.
* **Event-gedreven:** updates arriveren onmiddellijk wanneer transacties optreden (niet periodiek).
* **Volledige levenscyclus:** volgt het plaatsen, wijzigen, uitvoeren en annuleren van orders.
* **Inclusief mislukkingen:** ontvangt events voor zowel geslaagde als mislukte transacties.
* **Resource-intensief:** de meest gedetailleerde stream - gebruik `on_trade` als je dit detailniveau niet nodig hebt.

---

## 🔗 Gebruiksvoorbeelden

### 1) Basis-transactiemonitor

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

            print(f"\n[TRANSACTIE-EVENT]")
            print(f"   Type: {tx.type}")
            print(f"   Symbool: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Positie: #{tx.position_ticket}")
            print(f"   Prijs: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   Orderstatus: {tx.order_state}")

            # Het verzoek tonen indien beschikbaar
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Verzoek:")
                print(f"     Symbool: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Prijs: {req.price}")

            # Het resultaat tonen indien beschikbaar
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Resultaat:")
                print(f"     Returncode: {res.trade_return_code}")
                print(f"     Commentaar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nTransactiemonitor stoppen...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Volledige transactie-audit-log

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

                # Naar de audit-log schrijven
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

                print(f"[{timestamp}] Transactie gelogd: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nAudit-log stoppen...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Tracker voor de levenscyclus van orders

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

    order_states = {}  # order_ticket -> lijst met statussen

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # De orderstatuswijzigingen bijhouden
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Status: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Prijs: {state['price']}")

    except KeyboardInterrupt:
        print("\nLevenscyclustracker stoppen...")
        print(f"\n{len(order_states)} orders bijgehouden")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor voor mislukte transacties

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
            # Op mislukte transacties controleren
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Niet DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[MISLUKTE TRANSACTIE #{failed_count}]")
                print(f"   Returncode: {res.trade_return_code}")
                print(f"   Commentaar: {res.broker_comment_to_operation}")
                print(f"   Symbool: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Aangevraagd volume: {tx.volume}")
                print(f"   Prijs: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Oorspronkelijk verzoek:")
                    print(f"     Action: {req.action}")
                    print(f"     Symbool: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nMonitor stoppen. Totaal mislukt: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Verzamelaar van transactiestatistieken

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

            # Succes/mislukking controleren
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # De statistieken afdrukken
        print("\n" + "=" * 70)
        print("TRANSACTIE-STATISTIEKENRAPPORT")
        print("=" * 70)
        print(f"Totaal aantal transacties: {stats['total_transactions']:>6,}")
        print(f"Geslaagd:                  {stats['successful']:>6,}")
        print(f"Mislukt:                   {stats['failed']:>6,}")

        print("\nPer type:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nPer status:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Status {state}: {count:>6,}")

        print("\nPer symbool:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Statistieken 5 minuten lang verzamelen
asyncio.run(collect_transaction_stats(300))
```

### 6) Realtime handelsdagboek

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

            # Een dagboekregel aanmaken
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

            # Resultaatinformatie toevoegen indien beschikbaar
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Het accountsaldo toevoegen
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # De regel tonen
            print(f"\n{'=' * 70}")
            print(f"DAGBOEKREGEL #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Tijd:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbool:    {entry['symbol']}")
            print(f"Type:       {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Positie:    #{entry['position_ticket']}")
            print(f"Prijs:      {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Status:     {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Het dagboek periodiek opslaan
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} regels naar het dagboek")

    except KeyboardInterrupt:
        print(f"\n\nDagboek stoppen. Totaal aantal regels: {len(journal_entries)}")

        # Het dagboek exporteren
        with open('trade_journal.txt', 'w') as f:
            f.write("HANDELSDAGBOEK\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Regel #{i}\n")
                f.write(f"  Tijd: {entry['timestamp']}\n")
                f.write(f"  Symbool: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Prijs: {entry['price']}\n")
                f.write("\n")

        print(f"Dagboek geëxporteerd naar trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Zie ook

* [OnTrade](./on_trade.md) - Eenvoudigere handelsevent-stream (minder gedetailleerd)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Handelsorders verzenden
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Order verifiëren vóór het verzenden
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Historische orders ophalen
