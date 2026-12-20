# Pobieranie historii zleceń

> **Żądanie:** historyczne dane zleceń w określonym zakresie czasu z obsługą paginacji.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.order_history(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja proto:** `OrderHistory` (zdefiniowana w `mt5-term-api-account-helper.proto`)
* **Enumy w tej metodzie:** 8 enumów z łączną liczbą 66 stałych (1 wejściowy, 7 wyjściowych)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Klient niskiego poziomu (generowany):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz historyczne zlecenia i transakcje w zakresie czasu z sortowaniem i paginacją.
* **Dlaczego jest potrzebne.** Analizuj historię handlu, obliczaj statystyki, audytuj zlecenia.
* **Kiedy używać.** Używaj tego do historii zleceń. Użyj `positions_history()` dla zamkniętych pozycji.

---

## 🎯 Cel

Użyj tego, aby pobrać historyczne dane handlowe:

* Pobierz wcześniejsze zlecenia i transakcje w zakresie dat
* Analizuj wyniki handlowe
* Obliczaj statystyki zysku/straty
* Audytuj aktywność handlową
* Eksportuj historię handlu
* Obsługa paginacji dla dużych zbiorów danych

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Sygnatura metody

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Wiadomość żądania:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Dane wejściowe

| Parameter       | Type                                 | Description                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (wymagane)                | Czas początkowy zapytania historii (czas serwera)    |
| `to_dt`         | `datetime` (wymagane)                | Czas końcowy zapytania historii (czas serwera)       |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Tryb sortowania (według czasu lub identyfikatora ticketu) |
| `page_number`   | `int` (opcjonalnie)                  | Numer strony dla paginacji (domyślnie 0)             |
| `items_per_page`| `int` (opcjonalnie)                  | Elementy na stronę (domyślnie 0 = wszystkie)         |
| `deadline`      | `datetime` (opcjonalnie)             | Termin dla wywołania gRPC (data i czas UTC)          |
| `cancellation_event` | `asyncio.Event` (opcjonalnie)   | Zdarzenie anulujące operację                         |

**Użycie:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz historię z ostatnich 7 dni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Dane wyjściowe - `OrdersHistoryData`

| Field           | Type                    | Python Type           | Description                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Całkowita liczba rekordów (wszystkie strony) |
| `pageNumber`    | `int32`                 | `int`                 | Numer bieżącej strony                    |
| `itemsPerPage`  | `int32`                 | `int`                 | Elementy na stronę                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista historycznych rekordów zleceń/transakcji |
| `next_page_token` | `string`              | `str`                 | Kursor następnej strony (pusty, jeśli ostatnia) |

**Każdy HistoryData zawiera:**

| Field           | Type               | Description                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeks w zestawie wyników                            |
| `history_order` | `OrderHistoryData` | Szczegóły zlecenia (jeśli dotyczy)                   |
| `history_deal`  | `DealHistoryData`  | Szczegóły transakcji (jeśli dotyczy)                 |

**Pola OrderHistoryData:**

- `ticket` (uint64) - Numer ticketu zlecenia
- `setup_time` (Timestamp) - Czas złożenia zlecenia
- `done_time` (Timestamp) - Czas realizacji zlecenia
- `state` (BMT5_ENUM_ORDER_STATE) - Stan zlecenia
- `price_current` (double) - Bieżąca cena
- `price_open` (double) - Cena otwarcia zlecenia
- `stop_limit` (double) - Cena Stop Limit
- `stop_loss` (double) - Poziom Stop Loss
- `take_profit` (double) - Poziom Take Profit
- `volume_current` (double) - Bieżący wolumen
- `volume_initial` (double) - Początkowy wolumen
- `magic_number` (int64) - ID Expert Advisora
- `type` (BMT5_ENUM_ORDER_TYPE) - Typ zlecenia
- `time_expiration` (Timestamp) - Czas wygaśnięcia zlecenia
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Typ realizacji
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Czas życia zlecenia
- `position_id` (uint64) - Ticket pozycji
- `symbol` (string) - Nazwa symbolu
- `external_id` (string) - Zewnętrzny ID
- `comment` (string) - Komentarz zlecenia
- `account_login` (int64) - Login konta
- `setup_time_utc` (Timestamp) - Czas złożenia zlecenia (UTC)
- `done_time_utc` (Timestamp) - Czas realizacji zlecenia (UTC)
- `time_expiration_utc` (Timestamp) - Czas wygaśnięcia zlecenia (UTC)

**Pola DealHistoryData:**

- `ticket` (uint64) - Numer ticketu transakcji
- `profit` (double) - Zysk transakcji
- `commission` (double) - Prowizja
- `fee` (double) - Dodatkowa opłata
- `price` (double) - Cena transakcji
- `stop_loss` (double) - Poziom Stop Loss w momencie transakcji
- `take_profit` (double) - Poziom Take Profit w momencie transakcji
- `swap` (double) - Swap
- `volume` (double) - Wolumen transakcji
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Typ wejścia
- `time` (Timestamp) - Czas transakcji
- `type` (BMT5_ENUM_DEAL_TYPE) - Typ transakcji
- `reason` (BMT5_ENUM_DEAL_REASON) - Powód transakcji
- `position_id` (uint64) - ID pozycji
- `comment` (string) - Komentarz transakcji
- `symbol` (string) - Nazwa symbolu
- `external_id` (string) - Zewnętrzny ID
- `account_login` (int64) - Login konta
- `time_utc` (Timestamp) - Czas transakcji (UTC)
- `order` (uint64) - Ticket zlecenia, które wygenerowało transakcję
- `magic` (int64) - Numer magiczny Expert Advisora

---

## 🧱 Powiązane enumy (z proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sortuj według czasu otwarcia rosnąco |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sortuj według czasu otwarcia malejąco |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sortuj według czasu zamknięcia rosnąco |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sortuj według czasu zamknięcia malejąco |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sortuj według identyfikatora ticketu rosnąco |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sortuj według identyfikatora ticketu malejąco |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `OrderHistoryData` do wskazania stanu zlecenia.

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

# Sprawdź stan zlecenia w historii
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Zlecenie {item.history_order.ticket} zostało zrealizowane")
```

### `BMT5_ENUM_ORDER_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `OrderHistoryData` do wskazania typu zlecenia.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Zlecenie Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Zlecenie Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Zlecenie oczekujące Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Zlecenie oczekujące Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Zlecenie oczekujące Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Zlecenie oczekujące Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Zlecenie oczekujące Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Zlecenie oczekujące Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Zamknięcie przez przeciwną pozycję |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtruj zlecenia kupna
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Zlecenie kupna: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `OrderHistoryData` do wskazania typu realizacji zlecenia.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ realizacji
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Zlecenie FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `OrderHistoryData` do wskazania czasu życia zlecenia.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ czasu
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Zlecenie GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `DealHistoryData` do wskazania typu wejścia transakcji.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entry in |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Entry out |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Reverse |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź typ wejścia transakcji
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Transakcja wejścia: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `DealHistoryData` do wskazania typu transakcji.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Additional charge |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Correction |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Additional commission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Daily commission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Monthly commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Daily agent commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Monthly agent commission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Interest rate |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Canceled buy deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Canceled sell deal |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividend |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Franked dividend |
| `BMT5_DEAL_TAX` | 17 | Tax |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtruj transakcje kupna/sprzedaży
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Transakcja kupna: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operacja na saldzie: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `DealHistoryData` do wskazania powodu transakcji.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Transakcja złożona ręcznie |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Transakcja złożona z urządzenia mobilnego |
| `BMT5_DEAL_REASON_WEB` | 2 | Transakcja złożona z platformy web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Transakcja złożona przez eksperta |
| `BMT5_DEAL_REASON_SL` | 4 | Transakcja z powodu Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Transakcja z powodu Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Transakcja z powodu Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Transakcja z powodu rolowania |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Transakcja z powodu depozytu zmiennego |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Transakcja z powodu splitu |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Transakcja z powodu akcji korporacyjnej |

**Użycie:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sprawdź powód transakcji
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Transakcja Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Transakcja EA: {item.history_deal.ticket}")
```

---

## 🧩 Uwagi i wskazówki

* **Czas serwera:** parametry `from_dt` i `to_dt` używają czasu serwera, a nie UTC.
* **Paginacja:** użyj `page_number` i `items_per_page` dla dużych zbiorów danych. Ustaw `items_per_page=0`, aby pobrać wszystkie wyniki.
* **Całkowita liczba:** pole `arrayTotal` pokazuje łączną liczbę rekordów na wszystkich stronach.
* **Automatyczne ponowne połączenie:** wbudowana ochrona przed przejściowymi błędami gRPC.
* **Wymagane połączenie:** najpierw wywołaj `connect_by_host_port()` lub `connect_by_server_name()`.
* **Bezpieczeństwo wątków:** można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. 
  Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.
  
---

## 🔗 Przykłady użycia

### 1) Pobierz historię z ostatnich 7 dni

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
        # Ostatnie 7 dni
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Łączna liczba rekordów: {data.arrayTotal}")
        print(f"Zwrócono: {len(data.history_data)} rekordów")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Transakcja #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pobierz historię z paginacją

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Pobierz wszystkie rekordy historii za pomocą paginacji"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Strona {page + 1}: {len(data.history_data)} rekordów")

        all_records.extend(data.history_data)

        # Sprawdź, czy pobrano wszystkie rekordy
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Łącznie pobranych rekordów: {len(all_records)}")
    return all_records

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Oblicz całkowity zysk za okres

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Oblicz całkowity zysk za okres"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Pobierz wszystkie
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Całkowity zysk ({from_dt.date()} do {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Użycie:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Pobierz dzisiejszą historię handlu

```python
async def get_today_history(account: MT5Account):
    """Pobierz wszystkie dzisiejsze transakcje"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nDzisiejsza aktywność handlowa:")
    print(f"Łączna liczba rekordów: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Użycie:
await get_today_history(account)
```

### 5) Eksportuj historię do CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Eksportuj historię zleceń do pliku CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Czas', 'Symbol', 'Typ', 'Wolumen',
            'Cena', 'Zysk', 'Prowizja', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Wyeksportowano {data.arrayTotal} rekordów do {filename}")

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Pobierz transakcje wygrane i przegrane

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizuj transakcje wygrane i przegrane"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nStatystyki handlowe:")
    print(f"  Łączna liczba transakcji: {total_trades}")
    print(f"  Wygrane: {wins} ({win_rate:.1f}%)")
    print(f"  Przegrane: {losses}")
    print(f"  Zysk z wygranych: ${total_win_profit:.2f}")
    print(f"  Strata z przegranych: ${total_loss_profit:.2f}")
    print(f"  Zysk netto: ${result['net_profit']:+.2f}")

    return result

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Typowe wzorce

### Pobierz historię dla konkretnego symbolu

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtruj historię według symbolu"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Oblicz dzienny zysk

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Oblicz zysk na dzień"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Zobacz także

* [positions_history](./positions_history.md) - Pobierz historyczne zamknięte pozycje
* [opened_orders](./opened_orders.md) - Pobierz aktualnie otwarte zlecenia
* [positions_total](./positions_total.md) - Pobierz liczbę otwartych pozycji
