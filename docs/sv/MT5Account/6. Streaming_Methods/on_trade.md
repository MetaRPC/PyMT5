# Strömma handelshändelser

> **Begäran:** prenumerera på alla handelsrelaterade händelser: ordrar, affärer, positioner.

**API-information:**

* **Python-API:** `MT5Account.on_trade(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnTrade` (definierad i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjänst:** `mt5_term_api.SubscriptionService`
* **Metod:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Klient på låg nivå (genererad):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Prenumererar på alla handelsrelaterade händelser: ordrar, affärer, positioner.

        Yields:
            OnTradeData: data för handelshändelse.
        """
```

**Begäranmeddelande:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Bara det väsentliga

* **Vad det är.** Realtidsström av all handelsaktivitet på kontot.
* **Varför du behöver det.** Övervaka affärer, upptäck positionsändringar, följ orderutförande.
* **Händelsedriven.** Uppdateringar utlöses omedelbart när handelshändelser inträffar.

---

## 🎯 Syfte

Använd det för att:

* Övervaka all handelsaktivitet i realtid
* Upptäck när positioner öppnas eller stängs
* Följ väntande ordrars livscykel
* Bygg system för loggning av handelshändelser
* Implementera handelsnotiser
* Synkronisera lokalt tillstånd med MT5


---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta strömning (valfri)   |

---

## ⬆️ Utdata - Asynkron generator

Returnerar en asynkron generator som producerar `OnTradeData`-objekt.

**OnTradeData-fält:**

| Fält                          | Typ                       | Beskrivning                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Händelsetyp                          |
| `event_data`                  | `OnTradeEventData`        | Detaljerad händelseinformation       |
| `account_info`                | `OnEventAccountInfo`      | Kontots aktuella tillstånd           |
| `terminal_instance_guid_id`   | `str`                     | Identifierare för terminalinstansen  |

**OnTradeEventData-fält (alla är repeated/listor):**

| Fält                          | Typ                               | Beskrivning                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nya väntande ordrar skapade          |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Väntande ordrar borttagna            |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordrar med tillståndsändringar       |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nya positioner öppnade               |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Positioner stängda                   |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Positioner modifierade               |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nya historiska ordrar                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Historiska ordrar borttagna          |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Historiska ordrar uppdaterade      |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nya affärer i historiken             |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Affärer borttagna från historiken    |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Affärer uppdaterade i historiken    |

**Struktur och användning av ENUM:er:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Typ av händelsegrupp
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Använder: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Använder: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Använder: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Använder: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Använder: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Använder: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Använder: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Använder: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum för händelsegruppstyp (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Används i fältet `OnTradeData.type`:

| Namn           | Värde | Beskrivning                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Händelse för ordervinst              |
| `OrderUpdate`  | 1     | Händelse för orderuppdatering        |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums som används i nästlade strukturer:**

Följande enums används av de nästlade meddelandetyperna inuti `OnTradeEventData`:

| Nästlad struktur              | Används i fält                                    | Använda enums                                                                                                   |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum för positionstyp (SUB_ENUM_POSITION_TYPE):**

| Namn                       | Värde | Beskrivning                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Köpposition                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Säljposition                         |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum för positionsorsak (SUB_ENUM_POSITION_REASON):**

| Namn                           | Värde | Beskrivning                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position öppnad från skrivbordsterminalen|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Position öppnad från mobilappen      |
| `SUB_POSITION_REASON_WEB`      | 2     | Position öppnad från webbterminalen  |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Position öppnad av Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | Position stängd av Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | Position stängd av Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | Position stängd av Stop Out          |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum för ordertyp (SUB_ENUM_ORDER_TYPE):**

| Namn                              | Värde | Beskrivning                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Marknadsorder köp                    |
| `SUB_ORDER_TYPE_SELL`             | 1     | Marknadsorder sälj                   |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Väntande Buy Limit-order             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Väntande Sell Limit-order            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Väntande Buy Stop-order              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Väntande Sell Stop-order             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Väntande Buy Stop Limit-order        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Väntande Sell Stop Limit-order       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum för orderstatus (SUB_ENUM_ORDER_STATE):**

| Namn                              | Värde | Beskrivning                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order kontrollerad, men ännu inte accepterad |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order accepterad                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order avbruten av klient             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order delvis utförd                  |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order helt utförd                    |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order avvisad                        |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order utgången                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order registreras                    |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order modifieras                     |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order tas bort                       |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum för affärstyp (SUB_ENUM_DEAL_TYPE):**

| Namn                                  | Värde | Beskrivning                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Köpaffär                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Säljaffär                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Ytterligare avgift                   |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korrigering                          |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Courtage                             |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum för orderns tidstyp (SUB_ENUM_ORDER_TYPE_TIME):**

| Namn                           | Värde | Beskrivning                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Giltig tills den annulleras          |
| `SUB_ORDER_TIME_DAY`           | 1     | Giltig till aktuell handelsdag       |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Giltig till angivet datum            |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Giltig till angiven dag              |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum för orderns fyllnadstyp (SUB_ENUM_ORDER_TYPE_FILLING):**

| Namn                         | Värde | Beskrivning                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum för orderorsak (SUB_ENUM_ORDER_REASON):**

| Namn                         | Värde | Beskrivning                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order lagd från skrivbordsterminalen |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order lagd från mobilappen           |
| `SUB_ORDER_REASON_WEB`       | 3     | Order lagd från webbterminalen       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order lagd av Expert Advisor         |
| `SUB_ORDER_REASON_SL`        | 5     | Order utlöst av Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Order utlöst av Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Order utlöst av Stop Out             |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum för affärens inträdestyp (SUB_ENUM_DEAL_ENTRY):**

| Namn                       | Värde | Beskrivning                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Inträde på marknaden                 |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Utträde från marknaden               |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Vändning                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum för affärsorsak (SUB_ENUM_DEAL_REASON):**

| Namn                                 | Värde | Beskrivning                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Affär från skrivbordsterminalen      |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Affär från mobilappen                |
| `SUB_DEAL_REASON_WEB`                | 2     | Affär från webbterminalen            |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Affär av Expert Advisor              |
| `SUB_DEAL_REASON_SL`                 | 4     | Affär av Stop Loss                   |
| `SUB_DEAL_REASON_TP`                 | 5     | Affär av Take Profit                 |
| `SUB_DEAL_REASON_SO`                 | 6     | Affär av Stop Out                    |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Affär av rollover                    |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Affär av variationsmarginal          |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Affär av split                       |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Affär av företagshändelse            |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OnTrade - Hur det fungerar](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla strömmande `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_stream_with_reconnect`.
* **Asynkron generator:** metoden returnerar en asynkron generator - använd `async for` för att konsumera data.
* **Inga parametrar:** denna ström prenumererar på ALLA handelshändelser automatiskt.
* **Omfattande:** följer ordrar, positioner och affärer (både aktiva och historiska).
* **Händelsedriven:** uppdateringar kommer omedelbart när händelser inträffar (inte periodiskt).
* **Flera listor:** varje uppdatering kan innehålla flera typer av händelser samtidigt.
* **Resurshantering:** avbryt alltid strömmar när du är klar för att frigöra resurser.

---

## 🔗 Användningsexempel

### 1) Övervaka alla handelshändelser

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

            # Nya positioner
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NY POSITION] #{pos.index}")

            # Stängda positioner
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[STÄNGD POSITION] #{pos.index}")

            # Uppdaterade positioner
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPPDATERAD POSITION] #{pos.index}")

            # Nya väntande ordrar
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NY ORDER] #{order.index}")

            # Borttagna väntande ordrar
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[BORTTAGEN ORDER] #{order.index}")

            # Kontoinformation
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Stoppar handelsmonitorn...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logg för handelshändelser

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

            # Logga nya positioner
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NY_POSITION | Index: {pos.index}")

            # Logga stängda positioner
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] STÄNGD_POSITION | Index: {pos.index}")

            # Logga uppdaterade positioner
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPPDATERAD_POSITION | Index: {pos.index}")

            # Logga nya väntande ordrar
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NY_ORDER | Index: {order.index}")

            # Logga ändringar i orderns tillstånd
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDERTILLSTÅNDSÄNDRING | Index: {order.index}")

            # Logga nya affärer
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NY_AFFÄR | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totalt loggade händelser: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStoppar loggaren. Totalt händelser: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Spårare för öppning/stängning av positioner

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

            # Följ nya positioner
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   Aktiva: {len(active_positions)}, "
                      f"Totalt öppnade: {total_opened}")

            # Följ stängda positioner
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Position #{pos.index}")
                print(f"   Aktiva: {len(active_positions)}, "
                      f"Totalt stängda: {total_closed}")

            # Visa aktuellt tillstånd
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Aktuellt tillstånd:")
                print(f"   Aktiva positioner: {len(active_positions)}")
                print(f"   Totalt öppnade: {total_opened}")
                print(f"   Totalt stängda: {total_closed}")
                print(f"   Vinstfrekvens: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nStoppar spåraren...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Handelsnotiser i realtid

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

            # Notifiera om nya positioner
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} ny(a) position(er) öppnade")

                if trade_data.account_info:
                    print(f"   Aktuellt saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Aktuellt equity: ${trade_data.account_info.equity:.2f}")

            # Notifiera om stängda positioner
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} position(er) stängda")

                if trade_data.account_info:
                    print(f"   Aktuellt saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Total vinst: ${trade_data.account_info.profit:.2f}")

            # Notifiera om väntande ordrar
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} väntande order(ordrar) skapade")

            # Notifiera om orderutförande
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} väntande order(ordrar) utförda/avbrutna")

    except KeyboardInterrupt:
        print("\nStoppar notiser...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Insamlare av handelsstatistik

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

        # Skriv ut slutlig statistik
        print("\n" + "=" * 60)
        print("HANDELSSTATISTIKRAPPORT")
        print("=" * 60)
        print(f"Positioner öppnade:     {stats['positions_opened']:>6,}")
        print(f"Positioner stängda:     {stats['positions_closed']:>6,}")
        print(f"Positioner modifierade: {stats['positions_modified']:>6,}")
        print(f"Ordrar skapade:         {stats['orders_created']:>6,}")
        print(f"Ordrar borttagna:       {stats['orders_removed']:>6,}")
        print(f"Affärer utförda:        {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Samla in statistik i 5 minuter
asyncio.run(collect_trade_statistics(300))
```

### 6) Handelssynkroniserare i realtid

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> positionsdata
        self.orders = {}     # index -> orderdata

    async def sync_trades(self, account):
        """Synkronisera lokalt tillstånd med MT5-kontot"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synkronisera positioner
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Lade till position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Tog bort position #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Uppdatera positionsdata
                    print(f"[SYNC] Uppdaterade position #{pos.index}")

            # Synkronisera ordrar
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Lade till order #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Tog bort order #{order.index}")

            # Visa aktuellt tillstånd
            print(f"\n[STATE] Lokalt tillstånd: {len(self.positions)} positioner, "
                  f"{len(self.orders)} ordrar\n")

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
        print("\nStoppar synkroniseraren...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se även

* [OnTradeTransaction](./on_trade_transaction.md) - Mer detaljerade transaktionshändelser
* [OnPositionProfit](./on_position_profit.md) - Strömma uppdateringar av positioners vinst
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hämta ögonblicksbild av aktuella positioner
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hämta historiska ordrar
