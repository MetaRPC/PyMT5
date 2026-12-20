# Streamování obchodních událostí

> **Požadavek:** přihlásit se k odběru všech událostí souvisejících s obchodováním: pokynů, obchodů, pozic.

**Informace o API:**

* **Python API:** `MT5Account.on_trade(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.SubscriptionService`
* **Definice proto:** `OnTrade` (definováno v `mt5-term-api-subscriptions.proto`)

### RPC

* **Služba:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Nízkoúrovňový klient (generovaný):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to all trade-related events: orders, deals, positions.

        Yields:
            OnTradeData: Trade event data.
        """
```

**Zpráva požadavku:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Jen to podstatné

* **Co to je.** Stream veškeré obchodní aktivity na účtu v reálném čase.
* **Proč to potřebujete.** Monitorování obchodů, detekce změn pozic, sledování provádění pokynů.
* **Řízeno událostmi.** Aktualizace se spouštějí okamžitě při výskytu obchodních událostí.

---

## 🎯 Účel

Použijte to k:

* Monitorování veškeré obchodní aktivity v reálném čase
* Detekci, kdy jsou pozice otevřeny nebo zavřeny
* Sledování životního cyklu čekajících pokynů
* Sestavení systémů protokolování obchodních událostí
* Implementaci upozornění na obchody
* Synchronizaci lokálního stavu s MT5


---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení streamování (volitelné)   |

---

## ⬆️ Výstup - Async Generator

Vrací async generátor, který poskytuje objekty `OnTradeData`.

**Pole OnTradeData:**

| Pole                          | Typ                       | Popis                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Typ události                         |
| `event_data`                  | `OnTradeEventData`        | Podrobné informace o události        |
| `account_info`                | `OnEventAccountInfo`      | Aktuální stav účtu                   |
| `terminal_instance_guid_id`   | `str`                     | Identifikátor instance terminálu     |

**Pole OnTradeEventData (všechna jsou repeated/seznamy):**

| Pole                          | Typ                               | Popis                                |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nově vytvořené čekající pokyny       |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Odstraněné čekající pokyny           |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Pokyny se změnami stavu              |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nově otevřené pozice                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Zavřené pozice                       |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Upravené pozice                      |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nové historické pokyny               |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Odstraněné historické pokyny         |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Aktualizované historické pokyny    |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nové obchody v historii              |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Obchody odstraněné z historie        |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Aktualizované obchody v historii    |

**Použití struktury a ENUMů:**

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

**Enum typu skupiny událostí (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Používá se v poli `OnTradeData.type`:

| Název          | Hodnota | Popis                                |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Událost zisku pokynu                 |
| `OrderUpdate`  | 1     | Událost aktualizace pokynu           |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enumy použité ve vnořených strukturách:**

Následující enumy používají vnořené typy zpráv uvnitř `OnTradeEventData`:

| Vnořená struktura             | Použito v polích                                  | Použité enumy                                                                                                   |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum typu pozice (SUB_ENUM_POSITION_TYPE):**

| Název                      | Hodnota | Popis                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy pozice                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell pozice                          |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum důvodu pozice (SUB_ENUM_POSITION_REASON):**

| Název                          | Hodnota | Popis                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Pozice otevřena z desktopového terminálu|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Pozice otevřena z mobilní aplikace   |
| `SUB_POSITION_REASON_WEB`      | 2     | Pozice otevřena z webového terminálu |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Pozice otevřena pomocí Expert Advisor |
| `SUB_POSITION_REASON_SL`       | 4     | Pozice zavřena pomocí Stop Loss      |
| `SUB_POSITION_REASON_TP`       | 5     | Pozice zavřena pomocí Take Profit    |
| `SUB_POSITION_REASON_SO`       | 6     | Pozice zavřena pomocí Stop Out       |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum typu pokynu (SUB_ENUM_ORDER_TYPE):**

| Název                             | Hodnota | Popis                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Market buy pokyn                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Market sell pokyn                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy limit čekající pokyn             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell limit čekající pokyn            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy stop čekající pokyn              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell stop čekající pokyn             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy stop limit čekající pokyn        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell stop limit čekající pokyn       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Zavření opačnou pozicí               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum stavu pokynu (SUB_ENUM_ORDER_STATE):**

| Název                             | Hodnota | Popis                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Pokyn zkontrolován, ale dosud nepřijat |
| `SUB_ORDER_STATE_PLACED`          | 1     | Pokyn přijat                         |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Pokyn zrušen klientem                |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Pokyn částečně proveden              |
| `SUB_ORDER_STATE_FILLED`          | 4     | Pokyn plně proveden                  |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Pokyn zamítnut                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Pokyn vypršel                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Pokyn se registruje                  |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Pokyn se upravuje                    |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Pokyn se maže                        |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum typu obchodu (SUB_ENUM_DEAL_TYPE):**

| Název                                 | Hodnota | Popis                                |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy obchod                           |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Sell obchod                          |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operace se zůstatkem                 |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kreditní operace                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Dodatečný poplatek                   |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korekce                              |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Provize                              |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum typu doby platnosti pokynu (SUB_ENUM_ORDER_TYPE_TIME):**

| Název                          | Hodnota | Popis                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum typu plnění pokynu (SUB_ENUM_ORDER_TYPE_FILLING):**

| Název                        | Hodnota | Popis                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum důvodu pokynu (SUB_ENUM_ORDER_REASON):**

| Název                        | Hodnota | Popis                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Pokyn zadán z desktopového terminálu |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Pokyn zadán z mobilní aplikace       |
| `SUB_ORDER_REASON_WEB`       | 3     | Pokyn zadán z webového terminálu     |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Pokyn zadán pomocí Expert Advisor    |
| `SUB_ORDER_REASON_SL`        | 5     | Pokyn spuštěn pomocí Stop Loss       |
| `SUB_ORDER_REASON_TP`        | 6     | Pokyn spuštěn pomocí Take Profit     |
| `SUB_ORDER_REASON_SO`        | 7     | Pokyn spuštěn pomocí Stop Out        |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum typu vstupu obchodu (SUB_ENUM_DEAL_ENTRY):**

| Název                      | Hodnota | Popis                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Vstup na trh                         |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Výstup z trhu                        |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Obrácení                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Zavření opačnou pozicí               |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum důvodu obchodu (SUB_ENUM_DEAL_REASON):**

| Název                                | Hodnota | Popis                                |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Obchod z desktopového terminálu      |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Obchod z mobilní aplikace            |
| `SUB_DEAL_REASON_WEB`                | 2     | Obchod z webového terminálu          |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Obchod pomocí Expert Advisor         |
| `SUB_DEAL_REASON_SL`                 | 4     | Obchod pomocí Stop Loss              |
| `SUB_DEAL_REASON_TP`                 | 5     | Obchod pomocí Take Profit            |
| `SUB_DEAL_REASON_SO`                 | 6     | Obchod pomocí Stop Out               |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Obchod pomocí rolloveru              |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Obchod pomocí variační marže         |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Obchod pomocí splitu                 |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Obchod pomocí korporátní akce        |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny streamovací metody `MT5Account` mají vestavěnou ochranu proti přechodným gRPC chybám s automatickým opětovným připojením přes `execute_stream_with_reconnect`.
* **Async generator:** Metoda vrací async generátor - k získávání dat použijte `async for`.
* **Žádné parametry:** Tento stream se automaticky přihlašuje k odběru VŠECH obchodních událostí.
* **Komplexní:** Sleduje pokyny, pozice a obchody (jak aktivní, tak historické).
* **Řízeno událostmi:** Aktualizace přicházejí okamžitě při výskytu událostí (nikoli periodicky).
* **Více seznamů:** Každá aktualizace může obsahovat více typů událostí současně.
* **Správa zdrojů:** Streamy po dokončení vždy zrušte, abyste uvolnili zdroje.

---

## 🔗 Příklady použití

### 1) Monitorování všech obchodních událostí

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

            # Nové pozice
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NOVÁ POZICE] #{pos.index}")

            # Zavřené pozice
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[ZAVŘENÁ POZICE] #{pos.index}")

            # Upravené pozice
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPRAVENÁ POZICE] #{pos.index}")

            # Nové čekající pokyny
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NOVÝ POKYN] #{order.index}")

            # Odstraněné čekající pokyny
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ODSTRANĚNÝ POKYN] #{order.index}")

            # Informace o účtu
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ÚČET] Zůstatek: ${acc.balance:.2f}, "
                      f"Vlastní kapitál: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Zastavuji monitor obchodů...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Zapisovač obchodních událostí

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

            # Zaznamenat nové pozice
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Zaznamenat zavřené pozice
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Zaznamenat upravené pozice
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Zaznamenat nové čekající pokyny
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Zaznamenat změny stavu pokynů
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Zaznamenat nové obchody
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Celkem zaznamenaných událostí: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nZastavuji zapisovač. Celkem událostí: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Sledování otevření/zavření pozic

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

            # Sledovat nové pozice
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OTEVŘENO] Pozice #{pos.index}")
                print(f"   Aktivní: {len(active_positions)}, "
                      f"Celkem otevřeno: {total_opened}")

            # Sledovat zavřené pozice
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[ZAVŘENO] Pozice #{pos.index}")
                print(f"   Aktivní: {len(active_positions)}, "
                      f"Celkem zavřeno: {total_closed}")

            # Zobrazit aktuální stav
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATISTIKY] Aktuální stav:")
                print(f"   Aktivní pozice: {len(active_positions)}")
                print(f"   Celkem otevřeno: {total_opened}")
                print(f"   Celkem zavřeno: {total_closed}")
                print(f"   Míra výher: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nZastavuji sledování...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Upozornění na obchody v reálném čase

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

            # Upozornit na nové pozice
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[UPOZORNĚNÍ] otevřeno nových pozic: {count}")

                if trade_data.account_info:
                    print(f"   Aktuální zůstatek: ${trade_data.account_info.balance:.2f}")
                    print(f"   Aktuální vlastní kapitál: ${trade_data.account_info.equity:.2f}")

            # Upozornit na zavřené pozice
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[UPOZORNĚNÍ] zavřeno pozic: {count}")

                if trade_data.account_info:
                    print(f"   Aktuální zůstatek: ${trade_data.account_info.balance:.2f}")
                    print(f"   Celkový zisk: ${trade_data.account_info.profit:.2f}")

            # Upozornit na čekající pokyny
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[UPOZORNĚNÍ] vytvořeno čekajících pokynů: {count}")

            # Upozornit na provedení pokynu
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[UPOZORNĚNÍ] provedeno/zrušeno čekajících pokynů: {count}")

    except KeyboardInterrupt:
        print("\nZastavuji upozornění...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Sběrač obchodních statistik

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

        # Vypsat finální statistiky
        print("\n" + "=" * 60)
        print("ZPRÁVA O OBCHODNÍCH STATISTIKÁCH")
        print("=" * 60)
        print(f"Otevřených pozic:     {stats['positions_opened']:>6,}")
        print(f"Zavřených pozic:      {stats['positions_closed']:>6,}")
        print(f"Upravených pozic:     {stats['positions_modified']:>6,}")
        print(f"Vytvořených pokynů:   {stats['orders_created']:>6,}")
        print(f"Odstraněných pokynů:  {stats['orders_removed']:>6,}")
        print(f"Provedených obchodů:  {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Sbírat statistiky po dobu 5 minut
asyncio.run(collect_trade_statistics(300))
```

### 6) Synchronizátor obchodů v reálném čase

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Synchronizovat lokální stav s účtem MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synchronizovat pozice
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Přidána pozice #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Odstraněna pozice #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Aktualizovat data pozice
                    print(f"[SYNC] Aktualizována pozice #{pos.index}")

            # Synchronizovat pokyny
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Přidán pokyn #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Odstraněn pokyn #{order.index}")

            # Zobrazit aktuální stav
            print(f"\n[STAV] Lokální stav: {len(self.positions)} pozic, "
                  f"{len(self.orders)} pokynů\n")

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
        print("\nZastavuji synchronizátor...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Viz také

* [OnTradeTransaction](./on_trade_transaction.md) - Podrobnější transakční události
* [OnPositionProfit](./on_position_profit.md) - Streamovat aktualizace zisku pozic
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Získat snímek aktuálních pozic
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Získat historické pokyny
