# Strumieniowanie zdarzeń transakcji handlowych

> **Żądanie:** subskrybuj zdarzenia transakcji handlowych w czasie rzeczywistym (szczegółowy ślad audytu).

**Informacje o API:**

* **API Python:** `MT5Account.on_trade_transaction(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.SubscriptionService`
* **Definicja proto:** `OnTradeTransaction` (zdefiniowana w `mt5-term-api-subscriptions.proto`)

### RPC

* **Usługa:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Klient niskiego poziomu (generowany):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subskrybuje zdarzenia transakcji handlowych w czasie rzeczywistym.

        Yields:
            OnTradeTransactionData: Dane transakcji handlowej.
        """
```

**Wiadomość żądania:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Tylko najważniejsze

* **Co to jest.** Strumień w czasie rzeczywistym szczegółowych zdarzeń transakcji handlowych (najbardziej wyczerpujący).
* **Dlaczego jest potrzebne.** Kompletny ślad audytu, szczegółowe rejestrowanie transakcji, weryfikacja transakcji.
* **Sterowane zdarzeniami.** Aktualizacje wyzwalane natychmiast przy każdym zdarzeniu transakcji.

---

## 🎯 Cel

Użyj tego, aby:

* Budować kompletne dzienniki audytu handlu
* Śledzić szczegółowy cykl życia transakcji
* Szczegółowo monitorować zmiany stanu zleceń
* Weryfikować realizację transakcji
* Debugować operacje handlowe
* Implementować logikę opartą na transakcjach
* Tworzyć szczegółowe dzienniki handlowe

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące strumieniowanie (opcjonalnie) |

---

## ⬆️ Dane wyjściowe - Generator asynchroniczny

Zwraca generator asynchroniczny, który produkuje obiekty `OnTradeTransactionData`.

**Pola OnTradeTransactionData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Typ transakcji                       |
| `trade_transaction`           | `MqlTradeTransaction`     | Szczegółowe informacje o transakcji  |
| `trade_request`               | `MqlTradeRequest`         | Oryginalne żądanie transakcji        |
| `trade_result`                | `MqlTradeResult`          | Wynik realizacji transakcji          |
| `account_info`                | `OnEventAccountInfo`      | Bieżący stan konta                   |
| `terminal_instance_guid_id`   | `str`                     | Identyfikator instancji terminala    |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum typu transakcji (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Transakcja Buy                       |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Transakcja Sell                      |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operacja na saldzie                  |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operacja kredytowa                   |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Dodatkowa opłata                     |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korekta                              |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Prowizja                             |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Prowizja dzienna                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Prowizja miesięczna                  |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Dzienna prowizja agenta              |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Miesięczna prowizja agenta           |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Stopa procentowa                     |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Anulowana transakcja Buy             |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Anulowana transakcja Sell            |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum wejścia transakcji (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Wejście w pozycję                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Wyjście z pozycji                    |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Odwrócenie pozycji                   |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum powodu transakcji (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Transakcja złożona z terminala desktopowego |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Transakcja złożona z aplikacji mobilnej |
| `SUB_DEAL_REASON_WEB`                 | 2     | Transakcja złożona z terminala web   |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Transakcja złożona przez Expert Advisora |
| `SUB_DEAL_REASON_SL`                  | 4     | Transakcja z powodu aktywacji Stop Loss |
| `SUB_DEAL_REASON_TP`                  | 5     | Transakcja z powodu aktywacji Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Transakcja z powodu Stop Out         |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Transakcja z powodu rolowania        |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Transakcja z powodu depozytu zmiennego |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Transakcja z powodu splitu           |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Transakcja z powodu akcji korporacyjnej |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Pozycja z terminala desktopowego     |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Pozycja z aplikacji mobilnej         |
| `SUB_POSITION_REASON_WEB`      | 3     | Pozycja z terminala web              |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Pozycja z Expert Advisora            |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Pola MqlTradeTransaction (lista częściowa):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Numer ticketu transakcji                 |
| `order_ticket`             | `uint64` | Numer ticketu zlecenia                   |
| `symbol`                   | `string` | Symbol handlowy                          |
| `type`                     | `enum`   | Typ transakcji                           |
| `order_type`               | `enum`   | Typ zlecenia (market, limit, stop itp.)  |
| `order_state`              | `enum`   | Stan zlecenia (started, placed itp.)     |
| `deal_type`                | `enum`   | Typ transakcji (buy, sell)               |
| `order_time_type`          | `enum`   | Typ czasu zlecenia (GTC, DAY itp.)       |
| `price`                    | `double` | Cena                                     |
| `price_stop_loss`          | `double` | Cena Stop Loss                           |
| `price_take_profit`        | `double` | Cena Take Profit                         |
| `volume`                   | `double` | Wolumen                                  |
| `position_ticket`          | `uint64` | Ticket pozycji                           |

**Pola MqlTradeRequest:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Typ operacji handlowej                   |
| `magic`       | `uint64` | ID Expert Advisora                       |
| `order`       | `uint64` | Ticket zlecenia                          |
| `symbol`      | `string` | Symbol handlowy                          |
| `volume`      | `double` | Żądany wolumen                           |
| `price`       | `double` | Cena                                     |

**Pola MqlTradeResult:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Wewnętrzny kod zwrotny                   |
| `trade_return_code`            | `uint32` | Kod zwrotny operacji                     |
| `deal_ticket`                  | `uint64` | Ticket transakcji                        |
| `order_ticket`                 | `uint64` | Ticket zlecenia                          |
| `deal_volume`                  | `double` | Wolumen transakcji                       |
| `deal_price`                   | `double` | Cena transakcji                          |
| `current_bid`                  | `double` | Bieżąca cena Bid                         |
| `current_ask`                  | `double` | Bieżąca cena Ask                         |
| `broker_comment_to_operation`  | `string` | Komentarz brokera                        |
| `terminal_dispatch_request_id` | `uint32` | ID żądania terminala                     |
| `return_code_external`         | `int32`  | Zewnętrzny (brokera) kod zwrotny         |

---


## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody strumieniowania `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_stream_with_reconnect`.
* **Generator asynchroniczny:** metoda zwraca generator asynchroniczny - użyj `async for`, aby konsumować dane.
* **Najbardziej szczegółowe:** to najbardziej wyczerpujący strumień transakcji - zawiera pełne dane żądania/wyniku.
* **Brak parametrów:** subskrybuje automatycznie WSZYSTKIE transakcje handlowe.
* **Sterowane zdarzeniami:** aktualizacje przychodzą natychmiast, gdy wystąpią transakcje (nieokresowo).
* **Pełny cykl życia:** śledzi złożenie, modyfikację, realizację i anulowanie zlecenia.
* **Uwzględnia niepowodzenia:** odbiera zdarzenia zarówno dla udanych, jak i nieudanych transakcji.
* **Zasobochłonne:** najbardziej szczegółowy strumień - użyj `on_trade`, jeśli nie potrzebujesz tego poziomu szczegółowości.

---

## 🔗 Przykłady użycia

### 1) Podstawowy monitor transakcji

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

            print(f"\n[ZDARZENIE TRANSAKCJI]")
            print(f"   Typ: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Zlecenie: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Pozycja: #{tx.position_ticket}")
            print(f"   Cena: {tx.price}")
            print(f"   Wolumen: {tx.volume}")
            print(f"   Stan zlecenia: {tx.order_state}")

            # Pokaż żądanie, jeśli dostępne
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Żądanie:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Wolumen: {req.volume}")
                print(f"     Cena: {req.price}")

            # Pokaż wynik, jeśli dostępny
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Wynik:")
                print(f"     Kod zwrotny: {res.trade_return_code}")
                print(f"     Komentarz: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie monitora transakcji...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Kompletny dziennik audytu transakcji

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

                # Zapisz do dziennika audytu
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

                print(f"[{timestamp}] Zarejestrowano transakcję: "
                      f"Zlecenie #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie dziennika audytu...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Śledzenie cyklu życia zleceń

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

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Śledź zmiany stanu zlecenia
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Zlecenie #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stan: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Cena: {state['price']}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie śledzenia cyklu życia...")
        print(f"\nŚledzono {len(order_states)} zleceń")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor nieudanych transakcji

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
            # Sprawdź nieudane transakcje
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Nie DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[NIEUDANA TRANSAKCJA #{failed_count}]")
                print(f"   Kod zwrotny: {res.trade_return_code}")
                print(f"   Komentarz: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Zlecenie: #{tx.order_ticket}")
                print(f"   Żądany wolumen: {tx.volume}")
                print(f"   Cena: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Żądanie oryginalne:")
                    print(f"     Akcja: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Wolumen: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nZatrzymywanie monitora. Łącznie nieudanych: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Kolektor statystyk transakcji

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

            # Sprawdź powodzenie/niepowodzenie
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Wydrukuj statystyki
        print("\n" + "=" * 70)
        print("RAPORT STATYSTYK TRANSAKCJI")
        print("=" * 70)
        print(f"Łącznie transakcji:  {stats['total_transactions']:>6,}")
        print(f"Udane:               {stats['successful']:>6,}")
        print(f"Nieudane:            {stats['failed']:>6,}")

        print("\nWedług typu:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Typ {tx_type}: {count:>6,}")

        print("\nWedług stanu:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Stan {state}: {count:>6,}")

        print("\nWedług symbolu:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Zbieraj statystyki przez 5 minut
asyncio.run(collect_transaction_stats(300))
```

### 6) Dziennik handlowy w czasie rzeczywistym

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

            # Utwórz wpis w dzienniku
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

            # Dodaj informacje o wyniku, jeśli dostępne
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Dodaj saldo konta
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Wyświetl wpis
            print(f"\n{'=' * 70}")
            print(f"WPIS DZIENNIKA #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Czas:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Typ:        {entry['type']}")
            print(f"Zlecenie:   #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Pozycja:    #{entry['position_ticket']}")
            print(f"Cena:       {entry['price']}")
            print(f"Wolumen:    {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Stan:       {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Zapisuj dziennik okresowo
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} wpisów w dzienniku")

    except KeyboardInterrupt:
        print(f"\n\nZatrzymywanie dziennika. Łącznie wpisów: {len(journal_entries)}")

        # Eksportuj dziennik
        with open('trade_journal.txt', 'w') as f:
            f.write("DZIENNIK HANDLOWY\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Wpis #{i}\n")
                f.write(f"  Czas: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Zlecenie: #{entry['order_ticket']}\n")
                f.write(f"  Cena: {entry['price']}\n")
                f.write("\n")

        print(f"Dziennik wyeksportowany do trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Zobacz także

* [OnTrade](./on_trade.md) - Prostszy strumień zdarzeń handlowych (mniej szczegółowy)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Wysyłaj zlecenia handlowe
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Zweryfikuj zlecenie przed wysłaniem
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Pobierz historyczne zlecenia