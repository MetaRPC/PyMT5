# Stream handelshændelser

> **Anmodning:** abonner på alle handelsrelaterede hændelser: ordrer, handler, positioner.

**API-information:**

* **Python API:** `MT5Account.on_trade(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnTrade` (defineret i `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Lav-niveau-klient (genereret):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonnerer på alle handelsrelaterede hændelser: ordrer, handler, positioner.

        Yields:
            OnTradeData: Data for handelshændelse.
        """
```

**Request message:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Kun det væsentlige

* **Hvad det er.** Realtids-stream af al handelsaktivitet på kontoen.
* **Hvorfor du har brug for det.** Overvåg handler, registrér positionsændringer, følg ordreudførelse.
* **Hændelsesdrevet.** Opdateringer udløses øjeblikkeligt, når handelshændelser indtræffer.

---

## 🎯 Formål

Brug det til at:

* Overvåge al handelsaktivitet i realtid
* Registrere, hvornår positioner åbnes eller lukkes
* Følge afventende ordrers livscyklus
* Bygge logningssystemer til handelshændelser
* Implementere handelsnotifikationer
* Synkronisere lokal tilstand med MT5


---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere streaming (valgfri)    |

---

## ⬆️ Output - Async Generator

Returnerer en async generator, der yielder `OnTradeData`-objekter.

**OnTradeData-felter:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Hændelsestype                        |
| `event_data`                  | `OnTradeEventData`        | Detaljeret hændelsesinformation      |
| `account_info`                | `OnEventAccountInfo`      | Aktuel kontotilstand                 |
| `terminal_instance_guid_id`   | `str`                     | Terminal-instans-identifikator       |

**OnTradeEventData-felter (alle er repeated/lister):**

| Felt                          | Type                              | Beskrivelse                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nye afventende ordrer oprettet       |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Afventende ordrer fjernet            |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordrer med tilstandsændringer        |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nye positioner åbnet                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Positioner lukket                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Positioner ændret                    |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nye historiske ordrer                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Historiske ordrer fjernet            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Historiske ordrer opdateret        |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nye handler i historik               |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Handler fjernet fra historik         |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Handler opdateret i historik        |

**Struktur- og ENUM-anvendelse:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Event group type enum (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Bruges i feltet `OnTradeData.type`:

| Name           | Value | Beskrivelse                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Ordre-profit-hændelse                |
| `OrderUpdate`  | 1     | Ordre-opdateringshændelse            |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums brugt i indlejrede strukturer:**

Følgende enums bruges af de indlejrede message-typer inde i `OnTradeEventData`:

| Indlejret struktur            | Brugt i felter                                    | Enums brugt                                                                                                     |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position åbnet fra desktop-terminal  |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Position åbnet fra mobilapp          |
| `SUB_POSITION_REASON_WEB`      | 2     | Position åbnet fra webterminal       |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Position åbnet af Expert Advisor     |
| `SUB_POSITION_REASON_SL`       | 4     | Position lukket af Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | Position lukket af Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | Position lukket af Stop Out          |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Deal type enum (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Beskrivelse                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy-handel                           |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Sell-handel                          |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Yderligere gebyr                     |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korrektion                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Kommission                           |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Deal entry type enum (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Indgang i marked                     |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Udgang fra marked                    |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Vending                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Luk med modsatrettet position        |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal reason enum (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Beskrivelse                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Handel fra desktop-terminal          |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Handel fra mobilapp                  |
| `SUB_DEAL_REASON_WEB`                | 2     | Handel fra webterminal               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Handel af Expert Advisor             |
| `SUB_DEAL_REASON_SL`                 | 4     | Handel af Stop Loss                  |
| `SUB_DEAL_REASON_TP`                 | 5     | Handel af Take Profit                |
| `SUB_DEAL_REASON_SO`                 | 6     | Handel af Stop Out                   |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Handel af rollover                   |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Handel af variation margin           |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Handel af split                      |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Handel af corporate action           |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-streaming-metoder har indbygget beskyttelse mod forbigående gRPC-errors med automatisk genopkobling via `execute_stream_with_reconnect`.
* **Async generator:** Metoden returnerer en async generator - brug `async for` til at forbruge data.
* **Ingen parametre:** Denne stream abonnerer på ALLE handelshændelser automatisk.
* **Omfattende:** Følger ordrer, positioner og handler (både aktive og historiske).
* **Hændelsesdrevet:** Opdateringer ankommer øjeblikkeligt, når hændelser indtræffer (ikke periodisk).
* **Flere lister:** Hver opdatering kan indeholde flere typer hændelser samtidigt.
* **Resource-håndtering:** Annuller altid streams, når du er færdig, for at frigøre resources.

---

## 🔗 Anvendelseseksempler

### 1) Overvåg alle handelshændelser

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

            # Nye positioner
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NY POSITION] #{pos.index}")

            # Lukkede positioner
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[LUKKET POSITION] #{pos.index}")

            # Opdaterede positioner
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[OPDATERET POSITION] #{pos.index}")

            # Nye afventende ordrer
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NY ORDRE] #{order.index}")

            # Fjernede afventende ordrer
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[FJERNET ORDRE] #{order.index}")

            # Kontoinfo
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[KONTO] Saldo: ${acc.balance:.2f}, "
                      f"Egenkapital: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Stopper handelsovervågning...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger for handelshændelser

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

            # Log nye positioner
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Log lukkede positioner
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Log opdaterede positioner
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Log nye afventende ordrer
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Log ordretilstandsændringer
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Log nye handler
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totalt loggede hændelser: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopper logger. Totale hændelser: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Sporing af åbnede/lukkede positioner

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

            # Følg nye positioner
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[ÅBNET] Position #{pos.index}")
                print(f"   Aktive: {len(active_positions)}, "
                      f"Totalt åbnet: {total_opened}")

            # Følg lukkede positioner
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[LUKKET] Position #{pos.index}")
                print(f"   Aktive: {len(active_positions)}, "
                      f"Totalt lukket: {total_closed}")

            # Vis aktuel tilstand
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Aktuel tilstand:")
                print(f"   Aktive positioner: {len(active_positions)}")
                print(f"   Totalt åbnet: {total_opened}")
                print(f"   Totalt lukket: {total_closed}")
                print(f"   Win rate: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nStopper sporing...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Realtids-handelsnotifikationer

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

            # Notificér om nye positioner
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFIKATION] {count} ny(e) position(er) åbnet")

                if trade_data.account_info:
                    print(f"   Aktuel saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Aktuel egenkapital: ${trade_data.account_info.equity:.2f}")

            # Notificér om lukkede positioner
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFIKATION] {count} position(er) lukket")

                if trade_data.account_info:
                    print(f"   Aktuel saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Total profit: ${trade_data.account_info.profit:.2f}")

            # Notificér om afventende ordrer
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFIKATION] {count} afventende ordre(r) oprettet")

            # Notificér om ordreudførelse
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFIKATION] {count} afventende ordre(r) udført/annulleret")

    except KeyboardInterrupt:
        print("\nStopper notifikationer...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Indsamler af handelsstatistik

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

        # Udskriv endelig statistik
        print("\n" + "=" * 60)
        print("RAPPORT OVER HANDELSSTATISTIK")
        print("=" * 60)
        print(f"Positioner åbnet:     {stats['positions_opened']:>6,}")
        print(f"Positioner lukket:    {stats['positions_closed']:>6,}")
        print(f"Positioner ændret:    {stats['positions_modified']:>6,}")
        print(f"Ordrer oprettet:      {stats['orders_created']:>6,}")
        print(f"Ordrer fjernet:       {stats['orders_removed']:>6,}")
        print(f"Handler udført:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Indsaml statistik i 5 minutter
asyncio.run(collect_trade_statistics(300))
```

### 6) Realtids-handelssynkronisering

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> positionsdata
        self.orders = {}     # index -> ordredata

    async def sync_trades(self, account):
        """Synkronisér lokal tilstand med MT5-konto"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synkronisér positioner
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Tilføjede position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Fjernede position #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Opdatér positionsdata
                    print(f"[SYNC] Opdaterede position #{pos.index}")

            # Synkronisér ordrer
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Tilføjede ordre #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Fjernede ordre #{order.index}")

            # Vis aktuel tilstand
            print(f"\n[STATE] Lokal tilstand: {len(self.positions)} positioner, "
                  f"{len(self.orders)} ordrer\n")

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
        print("\nStopper synkronisering...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OnTradeTransaction](./on_trade_transaction.md) - Mere detaljerede transaktionshændelser
* [OnPositionProfit](./on_position_profit.md) - Stream positions-profit-opdateringer
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent øjebliksbillede af aktuelle positioner
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hent historiske ordrer
