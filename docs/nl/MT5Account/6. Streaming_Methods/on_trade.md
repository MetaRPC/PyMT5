# Stream van handelsevents

> **Verzoek:** abonneren op alle handelsgerelateerde events: orders, deals, posities.

**API-informatie:**

* **Python API:** `MT5Account.on_trade(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definitie:** `OnTrade` (gedefinieerd in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Low-level client (gegenereerd):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonneert op alle handelsgerelateerde events: orders, deals, posities.

        Yields:
            OnTradeData: handelsevent-gegevens.
        """
```

**Verzoekbericht:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Alleen het essentiële

* **Wat het is.** Realtime stream van alle handelsactiviteit op het account.
* **Waarom je het nodig hebt.** Trades monitoren, positiewijzigingen detecteren, orderuitvoering volgen.
* **Event-gedreven.** Updates worden onmiddellijk geactiveerd wanneer er handelsevents optreden.

---

## 🎯 Doel

Gebruik het om:

* Alle handelsactiviteit in realtime te monitoren
* Te detecteren wanneer posities worden geopend of gesloten
* De levenscyclus van pending orders te volgen
* Loggingsystemen voor handelsevents te bouwen
* Handelsmeldingen te implementeren
* De lokale status te synchroniseren met MT5


---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om de streaming te annuleren (optioneel) |

---

## ⬆️ Uitvoer - Async generator

Geeft een async generator terug die `OnTradeData`-objecten yield't.

**OnTradeData-velden:**

| Veld                          | Type                      | Beschrijving                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Eventtype                            |
| `event_data`                  | `OnTradeEventData`        | Gedetailleerde event-informatie      |
| `account_info`                | `OnEventAccountInfo`      | Huidige accountstatus                |
| `terminal_instance_guid_id`   | `str`                     | Identifier van de terminalinstantie  |

**OnTradeEventData-velden (allemaal repeated/lijsten):**

| Veld                          | Type                              | Beschrijving                         |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nieuw aangemaakte pending orders      |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Verwijderde pending orders            |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Orders met statuswijzigingen          |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nieuw geopende posities               |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Gesloten posities                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Gewijzigde posities                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nieuwe historische orders             |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Verwijderde historische orders        |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Bijgewerkte historische orders      |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nieuwe deals in de historie           |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Uit de historie verwijderde deals     |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Bijgewerkte deals in de historie     |

**Structuur en gebruik van ENUMs:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Type van de eventgroep
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Gebruikt: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Gebruikt: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Gebruikt: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Gebruikt: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Gebruikt: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Gebruikt: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Gebruikt: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Gebruikt: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum voor het type eventgroep (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Wordt gebruikt in het veld `OnTradeData.type`:

| Naam           | Waarde | Beschrijving                         |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Order-winstevent                     |
| `OrderUpdate`  | 1     | Order-updateevent                    |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums gebruikt in geneste structuren:**

De volgende enums worden gebruikt door de geneste berichttypen binnen `OnTradeEventData`:

| Geneste structuur             | Gebruikt in velden                                | Gebruikte enums                                                                                                 |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Positie geopend vanaf de desktopterminal |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Positie geopend vanaf de mobiele app |
| `SUB_POSITION_REASON_WEB`      | 2     | Positie geopend vanaf de webterminal |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Positie geopend door een Expert Advisor |
| `SUB_POSITION_REASON_SL`       | 4     | Positie gesloten door Stop Loss      |
| `SUB_POSITION_REASON_TP`       | 5     | Positie gesloten door Take Profit    |
| `SUB_POSITION_REASON_SO`       | 6     | Positie gesloten door Stop Out       |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum voor dealtype (SUB_ENUM_DEAL_TYPE):**

| Naam                                  | Waarde | Beschrijving                         |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy-deal                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Sell-deal                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldo-operatie                       |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Krediet-operatie                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Aanvullende kosten                   |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Correctie                            |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Commissie                            |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Enum voor het entry-type van de deal (SUB_ENUM_DEAL_ENTRY):**

| Naam                       | Waarde | Beschrijving                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Instap in de markt                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Uitstap uit de markt                 |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Positie omkeren                      |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum voor de reden van de deal (SUB_ENUM_DEAL_REASON):**

| Naam                                 | Waarde | Beschrijving                         |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal vanaf de desktopterminal        |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal vanaf de mobiele app            |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal vanaf de webterminal            |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal door een Expert Advisor         |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal door Stop Loss                  |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal door Take Profit                |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal door Stop Out                   |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal door rollover                   |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal door variation margin           |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal door split                      |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal door corporate action           |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle streaming-methoden van `MT5Account` hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_stream_with_reconnect`.
* **Async generator:** de methode geeft een async generator terug - gebruik `async for` om gegevens te consumeren.
* **Geen parameters:** deze stream abonneert automatisch op ALLE handelsevents.
* **Uitgebreid:** volgt orders, posities en deals (zowel actief als historisch).
* **Event-gedreven:** updates arriveren onmiddellijk wanneer events optreden (niet periodiek).
* **Meerdere lijsten:** elke update kan tegelijk meerdere soorten events bevatten.
* **Resourcebeheer:** annuleer streams altijd wanneer je klaar bent om resources vrij te geven.

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle handelsevents monitoren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Nieuwe posities
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NIEUWE POSITIE] #{pos.index}")

            # Gesloten posities
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[GESLOTEN POSITIE] #{pos.index}")

            # Bijgewerkte posities
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[BIJGEWERKTE POSITIE] #{pos.index}")

            # Nieuwe pending orders
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NIEUWE ORDER] #{order.index}")

            # Verwijderde pending orders
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[VERWIJDERDE ORDER] #{order.index}")

            # Accountinformatie
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Handelsmonitor stoppen...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger voor handelsevents

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Nieuwe posities loggen
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_POSITIE | Index: {pos.index}")

            # Gesloten posities loggen
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] GESLOTEN_POSITIE | Index: {pos.index}")

            # Bijgewerkte posities loggen
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] BIJGEWERKTE_POSITIE | Index: {pos.index}")

            # Nieuwe pending orders loggen
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_ORDER | Index: {order.index}")

            # Orderstatuswijzigingen loggen
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATUSWIJZIGING | Index: {order.index}")

            # Nieuwe deals loggen
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totaal aantal gelogde events: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nLogger stoppen. Totaal aantal events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Tracker voor geopende/gesloten posities

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Nieuwe posities bijhouden
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Positie #{pos.index}")
                print(f"   Actief: {len(active_positions)}, "
                      f"Totaal geopend: {total_opened}")

            # Gesloten posities bijhouden
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Positie #{pos.index}")
                print(f"   Actief: {len(active_positions)}, "
                      f"Totaal gesloten: {total_closed}")

            # De huidige status tonen
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Huidige status:")
                print(f"   Actieve posities: {len(active_positions)}")
                print(f"   Totaal geopend: {total_opened}")
                print(f"   Totaal gesloten: {total_closed}")
                print(f"   Winstratio: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nTracker stoppen...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Realtime handelsmeldingen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Melden bij nieuwe posities
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} nieuwe positie(s) geopend")

                if trade_data.account_info:
                    print(f"   Huidig saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Huidige equity: ${trade_data.account_info.equity:.2f}")

            # Melden bij gesloten posities
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} positie(s) gesloten")

                if trade_data.account_info:
                    print(f"   Huidig saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Totale winst: ${trade_data.account_info.profit:.2f}")

            # Melden bij pending orders
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} pending order(s) aangemaakt")

            # Melden bij orderuitvoering
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} pending order(s) uitgevoerd/geannuleerd")

    except KeyboardInterrupt:
        print("\nMeldingen stoppen...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Verzamelaar van handelsstatistieken

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # De eindstatistieken afdrukken
        print("\n" + "=" * 60)
        print("HANDELSSTATISTIEKENRAPPORT")
        print("=" * 60)
        print(f"Posities geopend:     {stats['positions_opened']:>6,}")
        print(f"Posities gesloten:    {stats['positions_closed']:>6,}")
        print(f"Posities gewijzigd:   {stats['positions_modified']:>6,}")
        print(f"Orders aangemaakt:    {stats['orders_created']:>6,}")
        print(f"Orders verwijderd:    {stats['orders_removed']:>6,}")
        print(f"Deals uitgevoerd:     {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Statistieken 5 minuten lang verzamelen
asyncio.run(collect_trade_statistics(300))
```

### 6) Realtime handelssynchronisator

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """De lokale status synchroniseren met het MT5-account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Posities synchroniseren
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Positie toegevoegd #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Positie verwijderd #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # De positiegegevens bijwerken
                    print(f"[SYNC] Positie bijgewerkt #{pos.index}")

            # Orders synchroniseren
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Order toegevoegd #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Order verwijderd #{order.index}")

            # De huidige status tonen
            print(f"\n[STATE] Lokale status: {len(self.positions)} posities, "
                  f"{len(self.orders)} orders\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nSynchronisator stoppen...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zie ook

* [OnTradeTransaction](./on_trade_transaction.md) - Meer gedetailleerde transactie-events
* [OnPositionProfit](./on_position_profit.md) - Positiewinst-updates streamen
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Momentopname van de huidige posities ophalen
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Historische orders ophalen
