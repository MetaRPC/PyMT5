# Strumieniowanie zdarzeń handlowych

> **Żądanie:** subskrybuj wszystkie zdarzenia związane z handlem: zlecenia, transakcje, pozycje.

**Informacje o API:**

* **API Python:** `MT5Account.on_trade(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.SubscriptionService`
* **Definicja proto:** `OnTrade` (zdefiniowana w `mt5-term-api-subscriptions.proto`)

### RPC

* **Usługa:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Klient niskiego poziomu (generowany):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subskrybuje wszystkie zdarzenia związane z handlem: zlecenia, transakcje, pozycje.

        Yields:
            OnTradeData: Dane zdarzenia handlowego.
        """
```

**Wiadomość żądania:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Tylko najważniejsze

* **Co to jest.** Strumień w czasie rzeczywistym całej aktywności handlowej na koncie.
* **Dlaczego jest potrzebne.** Monitoruj transakcje, wykrywaj zmiany pozycji, śledź realizację zleceń.
* **Sterowane zdarzeniami.** Aktualizacje wyzwalane natychmiast, gdy wystąpią zdarzenia handlowe.

---

## 🎯 Cel

Użyj tego, aby:

* Monitorować całą aktywność handlową w czasie rzeczywistym
* Wykrywać, kiedy pozycje są otwierane lub zamykane
* Śledzić cykl życia zleceń oczekujących
* Budować systemy rejestrowania zdarzeń handlowych
* Implementować powiadomienia handlowe
* Synchronizować stan lokalny z MT5


---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące strumieniowanie (opcjonalnie) |

---

## ⬆️ Dane wyjściowe - Generator asynchroniczny

Zwraca generator asynchroniczny, który produkuje obiekty `OnTradeData`.

**Pola OnTradeData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Typ zdarzenia                        |
| `event_data`                  | `OnTradeEventData`        | Szczegółowe informacje o zdarzeniu   |
| `account_info`                | `OnEventAccountInfo`      | Bieżący stan konta                   |
| `terminal_instance_guid_id`   | `str`                     | Identyfikator instancji terminala    |

**Pola OnTradeEventData (wszystkie to listy/repeated):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nowo utworzone zlecenia oczekujące   |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Usunięte zlecenia oczekujące         |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Zlecenia ze zmianami stanu           |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nowo otwarte pozycje                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Zamknięte pozycje                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Zmodyfikowane pozycje                |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nowe zlecenia historyczne            |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Usunięte zlecenia historyczne        |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Zaktualizowane zlecenia historyczne |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nowe transakcje w historii           |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Transakcje usunięte z historii       |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Transakcje zaktualizowane w historii |

**Struktura i użycie ENUMów:**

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

**Enum typu grupy zdarzeń (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Używane w polu `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Zdarzenie zysku zlecenia             |
| `OrderUpdate`  | 1     | Zdarzenie aktualizacji zlecenia      |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enumy używane w strukturach zagnieżdżonych:**

Następujące enumy są używane przez zagnieżdżone typy wiadomości wewnątrz `OnTradeEventData`:

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum typu pozycji (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Pozycja Buy                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Pozycja Sell                         |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum powodu pozycji (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Pozycja otwarta z terminala desktopowego|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Pozycja otwarta z aplikacji mobilnej |
| `SUB_POSITION_REASON_WEB`      | 2     | Pozycja otwarta z terminala web      |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Pozycja otwarta przez Expert Advisora|
| `SUB_POSITION_REASON_SL`       | 4     | Pozycja zamknięta przez Stop Loss    |
| `SUB_POSITION_REASON_TP`       | 5     | Pozycja zamknięta przez Take Profit  |
| `SUB_POSITION_REASON_SO`       | 6     | Pozycja zamknięta przez Stop Out     |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum typu zlecenia (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Zlecenie Market Buy                  |
| `SUB_ORDER_TYPE_SELL`             | 1     | Zlecenie Market Sell                 |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Zlecenie oczekujące Buy Limit        |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Zlecenie oczekujące Sell Limit       |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Zlecenie oczekujące Buy Stop         |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Zlecenie oczekujące Sell Stop        |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Zlecenie oczekujące Buy Stop Limit   |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Zlecenie oczekujące Sell Stop Limit  |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum stanu zlecenia (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Zlecenie sprawdzone, ale jeszcze nie zaakceptowane |
| `SUB_ORDER_STATE_PLACED`          | 1     | Zlecenie zaakceptowane               |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Zlecenie anulowane przez klienta     |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Zlecenie częściowo zrealizowane      |
| `SUB_ORDER_STATE_FILLED`          | 4     | Zlecenie w pełni zrealizowane        |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Zlecenie odrzucone                   |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Zlecenie wygasłe                     |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Zlecenie w trakcie rejestracji       |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Zlecenie w trakcie modyfikacji       |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Zlecenie w trakcie usuwania          |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum typu transakcji (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Transakcja Buy                       |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Transakcja Sell                      |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operacja na saldzie                  |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operacja kredytowa                   |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Dodatkowa opłata                     |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korekta                              |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Prowizja                             |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum typu czasu zlecenia (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum typu realizacji zlecenia (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum powodu zlecenia (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Zlecenie złożone z terminala desktopowego |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Zlecenie złożone z aplikacji mobilnej|
| `SUB_ORDER_REASON_WEB`       | 3     | Zlecenie złożone z terminala web     |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Zlecenie złożone przez Expert Advisora|
| `SUB_ORDER_REASON_SL`        | 5     | Zlecenie wyzwolone przez Stop Loss   |
| `SUB_ORDER_REASON_TP`        | 6     | Zlecenie wyzwolone przez Take Profit |
| `SUB_ORDER_REASON_SO`        | 7     | Zlecenie wyzwolone przez Stop Out    |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum typu wejścia transakcji (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Wejście na rynek                     |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Wyjście z rynku                      |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Odwrócenie                           |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum powodu transakcji (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Transakcja z terminala desktopowego  |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Transakcja z aplikacji mobilnej      |
| `SUB_DEAL_REASON_WEB`                | 2     | Transakcja z terminala web           |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Transakcja przez Expert Advisora     |
| `SUB_DEAL_REASON_SL`                 | 4     | Transakcja przez Stop Loss           |
| `SUB_DEAL_REASON_TP`                 | 5     | Transakcja przez Take Profit         |
| `SUB_DEAL_REASON_SO`                 | 6     | Transakcja przez Stop Out            |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Transakcja przez rollover            |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Transakcja przez depozyt zmienny     |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Transakcja przez split               |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Transakcja przez akcję korporacyjną  |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody strumieniowania `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_stream_with_reconnect`.
* **Generator asynchroniczny:** metoda zwraca generator asynchroniczny - użyj `async for`, aby konsumować dane.
* **Brak parametrów:** ten strumień subskrybuje automatycznie WSZYSTKIE zdarzenia handlowe.
* **Kompleksowe:** śledzi zlecenia, pozycje i transakcje (zarówno aktywne, jak i historyczne).
* **Sterowane zdarzeniami:** aktualizacje przychodzą natychmiast, gdy wystąpią zdarzenia (nieokresowo).
* **Wiele list:** każda aktualizacja może zawierać jednocześnie wiele typów zdarzeń.
* **Zarządzanie zasobami:** zawsze anuluj strumienie po zakończeniu, aby zwolnić zasoby.

---

## 🔗 Przykłady użycia

### 1) Monitoruj wszystkie zdarzenia handlowe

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

            # Nowe pozycje
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NOWA POZYCJA] #{pos.index}")

            # Zamknięte pozycje
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[ZAMKNIĘTA POZYCJA] #{pos.index}")

            # Zaktualizowane pozycje
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[ZAKTUALIZOWANA POZYCJA] #{pos.index}")

            # Nowe zlecenia oczekujące
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NOWE ZLECENIE] #{order.index}")

            # Usunięte zlecenia oczekujące
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[USUNIĘTE ZLECENIE] #{order.index}")

            # Informacje o koncie
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Zatrzymywanie monitora handlu...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Rejestrator zdarzeń handlowych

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

            # Zarejestruj nowe pozycje
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NOWA_POZYCJA | Indeks: {pos.index}")

            # Zarejestruj zamknięte pozycje
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ZAMKNIĘTA_POZYCJA | Indeks: {pos.index}")

            # Zarejestruj zaktualizowane pozycje
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ZAKTUALIZOWANA_POZYCJA | Indeks: {pos.index}")

            # Zarejestruj nowe zlecenia oczekujące
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NOWE_ZLECENIE | Indeks: {order.index}")

            # Zarejestruj zmiany stanu zleceń
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ZMIANA_STANU_ZLECENIA | Indeks: {order.index}")

            # Zarejestruj nowe transakcje
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NOWA_TRANSAKCJA | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Łącznie zarejestrowanych zdarzeń: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nZatrzymywanie rejestratora. Łącznie zdarzeń: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Śledzenie otwierania/zamykania pozycji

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

            # Śledź nowe pozycje
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Pozycja #{pos.index}")
                print(f"   Aktywne: {len(active_positions)}, "
                      f"Łącznie otwartych: {total_opened}")

            # Śledź zamknięte pozycje
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Pozycja #{pos.index}")
                print(f"   Aktywne: {len(active_positions)}, "
                      f"Łącznie zamkniętych: {total_closed}")

            # Pokaż bieżący stan
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Bieżący stan:")
                print(f"   Aktywne pozycje: {len(active_positions)}")
                print(f"   Łącznie otwartych: {total_opened}")
                print(f"   Łącznie zamkniętych: {total_closed}")
                print(f"   Współczynnik wygranych: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nZatrzymywanie śledzenia...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Powiadomienia handlowe w czasie rzeczywistym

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

            # Powiadom o nowych pozycjach
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] otwarto {count} nową(e) pozycję(e)")

                if trade_data.account_info:
                    print(f"   Bieżące saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Bieżące equity: ${trade_data.account_info.equity:.2f}")

            # Powiadom o zamkniętych pozycjach
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] zamknięto {count} pozycję(e)")

                if trade_data.account_info:
                    print(f"   Bieżące saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Całkowity zysk: ${trade_data.account_info.profit:.2f}")

            # Powiadom o zleceniach oczekujących
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] utworzono {count} zlecenie(a) oczekujące")

            # Powiadom o realizacji zleceń
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] wykonano/anulowano {count} zlecenie(a) oczekujące")

    except KeyboardInterrupt:
        print("\nZatrzymywanie powiadomień...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Kolektor statystyk handlowych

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

        # Wydrukuj końcowe statystyki
        print("\n" + "=" * 60)
        print("RAPORT STATYSTYK HANDLOWYCH")
        print("=" * 60)
        print(f"Pozycje otwarte:       {stats['positions_opened']:>6,}")
        print(f"Pozycje zamknięte:     {stats['positions_closed']:>6,}")
        print(f"Pozycje zmodyfikowane: {stats['positions_modified']:>6,}")
        print(f"Zlecenia utworzone:    {stats['orders_created']:>6,}")
        print(f"Zlecenia usunięte:     {stats['orders_removed']:>6,}")
        print(f"Transakcje wykonane:   {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Zbieraj statystyki przez 5 minut
asyncio.run(collect_trade_statistics(300))
```

### 6) Synchronizator handlu w czasie rzeczywistym

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Synchronizuj stan lokalny z kontem MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synchronizuj pozycje
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Dodano pozycję #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Usunięto pozycję #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Zaktualizuj dane pozycji
                    print(f"[SYNC] Zaktualizowano pozycję #{pos.index}")

            # Synchronizuj zlecenia
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Dodano zlecenie #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Usunięto zlecenie #{order.index}")

            # Pokaż bieżący stan
            print(f"\n[STATE] Stan lokalny: {len(self.positions)} pozycji, "
                  f"{len(self.orders)} zleceń\n")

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
        print("\nZatrzymywanie synchronizatora...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zobacz także

* [OnTradeTransaction](./on_trade_transaction.md) - Bardziej szczegółowe zdarzenia transakcji
* [OnPositionProfit](./on_position_profit.md) - Strumieniuj aktualizacje zysku pozycji
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pobierz migawkę bieżących pozycji
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Pobierz historyczne zlecenia
