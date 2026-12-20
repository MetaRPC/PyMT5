# Pobieranie aktualnie otwartych zleceń i pozycji

> **Żądanie:** kompletna migawka wszystkich aktualnie otwartych zleceń i pozycji z pełnymi szczegółami.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.opened_orders(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja proto:** `OpenedOrders` (zdefiniowana w `mt5-term-api-account-helper.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Klient niskiego poziomu (generowany):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz wyczerpujące szczegóły wszystkich zleceń oczekujących i otwartych pozycji.
* **Dlaczego jest potrzebne.** Kompletny przegląd bieżącego stanu handlu z pełnymi szczegółami zleceń/pozycji.
* **Kiedy używać.** Używaj tego do pełnych szczegółów. Użyj `positions_total()`, aby uzyskać tylko liczby, a `opened_orders_tickets()` tylko dla identyfikatorów ticketów.

---

## 🎯 Cel

Użyj tego, aby uzyskać szczegółowe informacje o bieżących zleceniach i pozycjach:

* Pobierz wszystkie zlecenia oczekujące (Buy Limit, Sell Stop itp.)
* Pobierz wszystkie otwarte pozycje (Buy/Sell z P/L)
* Monitoruj bieżący stan handlu
* Zaimplementuj logikę zarządzania pozycjami
* Wyświetlaj bieżące zlecenia/pozycje w interfejsie
* Oblicz całkowitą ekspozycję

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Sygnatura metody

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Wiadomość żądania:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Dane wejściowe

| Parameter     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Tryb sortowania zleceń (według czasu lub identyfikatora ticketu) |
| `deadline`    | `datetime` (opcjonalnie)          | Termin dla wywołania gRPC (data i czas UTC)            |
| `cancellation_event` | `asyncio.Event` (opcjonalnie) | Zdarzenie anulujące operację                      |

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Z trybem sortowania i terminem
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Domyślne sortowanie (według czasu otwarcia rosnąco)
data = await account.opened_orders()
```

---

## ⬆️ Dane wyjściowe - `OpenedOrdersData`

| Field             | Type                        | Python Type               | Description                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista zleceń oczekujących                |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista otwartych pozycji                  |

**Wartość zwracana:** metoda zwraca obiekt `OpenedOrdersData` z obiema listami dostępnymi jako atrybuty.

### `OpenedOrderInfo` (element `opened_orders`) — zlecenie oczekujące

| Field                  | Type                          | Description                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Indeks od zera na liście wyników                       |
| `ticket`               | `uint64`                      | Ticket zlecenia (unikalny identyfikator)               |
| `price_current`        | `double`                      | Bieżąca cena rynkowa                                   |
| `price_open`           | `double`                      | Żądana/otwierająca cena zlecenia                       |
| `stop_limit`           | `double`                      | Cena aktywacji Stop Limit                              |
| `stop_loss`            | `double`                      | Cena Stop Loss                                         |
| `take_profit`          | `double`                      | Cena Take Profit                                       |
| `volume_current`       | `double`                      | Pozostały (niezrealizowany) wolumen w lotach           |
| `volume_initial`       | `double`                      | Początkowy wolumen w lotach                            |
| `magic_number`         | `int64`                       | Numer magiczny Expert Advisora                         |
| `reason`               | `int32`                       | Kod powodu utworzenia zlecenia                         |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Typ zlecenia (buy/sell/limit/stop/…)                   |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Stan zlecenia (placed/filled/…)                        |
| `time_expiration`      | `Timestamp`                   | Czas wygaśnięcia (czas serwera)                        |
| `time_setup`           | `Timestamp`                   | Czas złożenia (czas serwera)                           |
| `time_done`            | `Timestamp`                   | Czas realizacji/anulowania (czas serwera)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Polityka realizacji                                    |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Polityka wygaśnięcia                                   |
| `position_id`          | `int64`                       | Identyfikator pozycji, do której należy to zlecenie    |
| `position_by_id`       | `int64`                       | Identyfikator przeciwnej pozycji (dla close-by)        |
| `symbol`               | `string`                      | Symbol handlowy                                        |
| `external_id`          | `string`                      | Zewnętrzny identyfikator po stronie brokera            |
| `comment`              | `string`                      | Komentarz zlecenia                                     |
| `account_login`        | `int64`                       | Login konta (właściciel)                               |
| `time_expiration_utc`  | `Timestamp`                   | Czas wygaśnięcia (UTC)                                 |
| `time_setup_utc`       | `Timestamp`                   | Czas złożenia (UTC)                                    |
| `time_done_utc`        | `Timestamp`                   | Czas realizacji/anulowania (UTC)                       |

### `PositionInfo` (element `position_infos`) — otwarta pozycja

| Field                   | Type                        | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Indeks od zera na liście wyników            |
| `ticket`                | `uint64`                    | Ticket pozycji (unikalny identyfikator)     |
| `open_time`             | `Timestamp`                 | Czas otwarcia pozycji (czas serwera)        |
| `volume`                | `double`                    | Wolumen pozycji w lotach                    |
| `price_open`            | `double`                    | Cena otwarcia                               |
| `stop_loss`             | `double`                    | Cena Stop Loss                              |
| `take_profit`           | `double`                    | Cena Take Profit                            |
| `price_current`         | `double`                    | Bieżąca cena rynkowa                        |
| `swap`                  | `double`                    | Naliczony swap                              |
| `profit`                | `double`                    | Bieżący pływający zysk/strata               |
| `last_update_time`      | `Timestamp`                 | Czas ostatniej aktualizacji (czas serwera)  |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Typ pozycji (buy/sell)                      |
| `magic_number`          | `int64`                     | Numer magiczny Expert Advisora              |
| `identifier`            | `int64`                     | Identyfikator pozycji                       |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Powód otwarcia pozycji                      |
| `symbol`                | `string`                    | Symbol handlowy                             |
| `comment`               | `string`                    | Komentarz pozycji                           |
| `external_id`           | `string`                    | Zewnętrzny identyfikator po stronie brokera |
| `position_commission`   | `double`                    | Prowizja za pozycję                         |
| `account_login`         | `int64`                     | Login konta (właściciel)                    |
| `open_time_utc`         | `Timestamp`                 | Czas otwarcia pozycji (UTC)                 |
| `last_update_time_utc`  | `Timestamp`                 | Czas ostatniej aktualizacji (UTC)          |

---

## 🧱 Powiązane enumy (z proto)

> **Uwaga:** w kodzie Python możesz użyć enuma z modułu account_helper_pb2. Ta metoda używa **7 enumów** z łączną liczbą **40 stałych**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sortuj według czasu otwarcia (najstarsze pierwsze) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sortuj według czasu otwarcia (najnowsze pierwsze) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sortuj według identyfikatora ticketu (rosnąco) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sortuj według identyfikatora ticketu (malejąco) |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (dla pola `OpenedOrderInfo.type`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Zlecenie Market Buy (pozycja długa) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Zlecenie Market Sell (pozycja krótka) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Zlecenie oczekujące Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Zlecenie oczekujące Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Zlecenie oczekujące Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Zlecenie oczekujące Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Zlecenie Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Zlecenie Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Zlecenie zamknięcia przez przeciwną pozycję |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ zlecenia
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Zlecenie Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (dla pola `OpenedOrderInfo.state`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Zlecenie sprawdzone, ale jeszcze nie zaakceptowane przez brokera |
| `BMT5_ORDER_STATE_PLACED` | 1 | Zlecenie zaakceptowane |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Zlecenie anulowane przez klienta |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Zlecenie częściowo zrealizowane |
| `BMT5_ORDER_STATE_FILLED` | 4 | Zlecenie w pełni zrealizowane |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Zlecenie odrzucone |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Zlecenie wygasłe |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Zlecenie jest rejestrowane (dodawane do systemu handlowego) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Zlecenie jest modyfikowane (zmiana parametrów) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Zlecenie jest usuwane (usuwane z systemu handlowego) |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź stan zlecenia
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Zlecenie {order.ticket} jest aktywne")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (dla pola `OpenedOrderInfo.type_filling`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - zrealizuj w całości lub anuluj |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - zrealizuj dostępny wolumen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Tryb realizacji Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - umieść zlecenie w księdze |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ realizacji
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Zlecenie {order.ticket} używa Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (dla pola `OpenedOrderInfo.type_time`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (do końca dnia) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (do końca określonego dnia) |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ czasu
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Zlecenie {order.ticket} jest GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (dla pola `PositionInfo.type`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Pozycja Buy (długa) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Pozycja Sell (krótka) |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ pozycji
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Pozycja długa: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (dla pola `PositionInfo.reason`)

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Pozycja otwarta ręcznie przez klienta |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Pozycja otwarta przez aplikację mobilną |
| `BMT5_POSITION_REASON_WEB` | 2 | Pozycja otwarta przez platformę web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Pozycja otwarta przez Expert Advisora |
| `ORDER_REASON_SL` | 4 | Pozycja zamknięta przez Stop Loss |
| `ORDER_REASON_TP` | 5 | Pozycja zamknięta przez Take Profit |
| `ORDER_REASON_SO` | 6 | Pozycja zamknięta przez Stop Out |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź powód otwarcia pozycji
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Pozycja {pos.ticket} otwarta przez EA")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Domyślny timeout:** jeśli `deadline` jest `None`, metoda będzie czekać w nieskończoność (lub do upływu limitu czasu serwera).
* **Dwie oddzielne listy:** zlecenia i pozycje są zwracane w osobnych listach - sprawdź obie.
* **Wymagane połączenie:** przed użyciem tej metody musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()`.
* **Pełne szczegóły:** ta metoda zwraca kompletne informacje o zleceniu/pozycji - użyj `opened_orders_tickets()` dla lżejszego ładunku.
* **Bezpieczeństwo wątków:** wszystkie metody asynchroniczne można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Pobierz wszystkie otwarte zlecenia i pozycje

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Zlecenia oczekujące: {len(data.opened_orders)}")
        print(f"Otwarte pozycje: {len(data.position_infos)}")

        # Pokaż pozycje
        for pos in data.position_infos:
            print(f"Pozycja #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Pokaż zlecenia
        for order in data.opened_orders:
            print(f"Zlecenie #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Policz zlecenia i pozycje osobno

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Pobierz podsumowanie otwartych zleceń i pozycji"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Zlecenia oczekujące: {summary['orders_count']}")
    print(f"[OK] Otwarte pozycje: {summary['positions_count']}")
    print(f"[OK] Razem: {summary['total_count']}")

    return summary

# Użycie:
summary = await get_opened_summary(account)
```

### 3) Oblicz całkowity pływający P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Oblicz całkowity pływający zysk/stratę ze wszystkich pozycji"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Całkowity pływający P/L: ${total_profit:+.2f}")
    return total_profit

# Użycie:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Konto na stracie: ${profit:.2f}")
```

### 4) Znajdź pozycje według symbolu

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Pobierz wszystkie otwarte pozycje dla konkretnego symbolu"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Znaleziono {len(positions)} pozycję(e) dla {symbol}")
    return positions

# Użycie:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Wyświetl pozycje ze szczegółami

```python
async def display_positions(account: MT5Account):
    """Wyświetl wszystkie pozycje w sformatowanej postaci"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Brak otwartych pozycji")
        return

    print(f"\n{'='*80}")
    print(f"OTWARTE POZYCJE ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Wolumen':<8} {'Cena':<10} {'Bieżąca':<10} {'Zysk':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'RAZEM:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Użycie:
await display_positions(account)
```

### 6) Monitoruj nowe zlecenia/pozycje

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitoruj zmiany w zleceniach/pozycjach"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Zbierz wszystkie bieżące tickety
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Wykryj nowe elementy
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Nowy {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Zamknięty {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_opened(account, interval=5.0)
```

### 7) Pobierz pozycje posortowane według zysku

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Pobierz pozycje z najgorszym wynikiem"""
    data = await account.opened_orders()

    # Sortuj według zysku (najgorsze pierwsze)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nNajgorsze {limit} pozycji:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Użycie:
worst = await get_worst_positions(account, limit=5)
```

### 8) Sprawdź, czy symbol ma otwartą pozycję

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Sprawdź, czy symbol ma otwartą pozycję"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Znaleziono pozycję dla {symbol}")
    else:
        print(f"[INFO] Brak pozycji dla {symbol}")

    return has_pos

# Użycie:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Można otworzyć nową pozycję EURUSD")
```

---

## Typowe wzorce

### Szybkie wyszukiwanie pozycji

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Znajdź konkretną pozycję po ticketcie"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Oblicz ekspozycję według symbolu

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Oblicz całkowity wolumen na symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Zobacz także

* [positions_total](./positions_total.md) - Pobierz tylko liczbę (szybciej)
* [opened_orders_tickets](./opened_orders_tickets.md) - Pobierz tylko identyfikatory ticketów
* [positions_history](./positions_history.md) - Pobierz historyczne zamknięte pozycje
* [order_history](./order_history.md) - Pobierz historyczne zlecenia
