# Pobieranie historycznych zamkniętych pozycji

> **Żądanie:** historyczne zamknięte pozycje w zakresie czasu z obsługą sortowania i paginacji.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.positions_history(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja proto:** `PositionsHistory` (zdefiniowana w `mt5-term-api-account-helper.proto`)
* **Enumy w tej metodzie:** 2 enumy z łączną liczbą 13 stałych (1 wejściowy, 1 wyjściowy)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Klient niskiego poziomu (generowany):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz historyczne zamknięte pozycje filtrowane według zakresu czasu otwarcia.
* **Dlaczego jest potrzebne.** Analizuj wyniki handlowe, obliczaj statystyki zamkniętych pozycji.
* **Kiedy używać.** Używaj tego do zamkniętych pozycji. Użyj `order_history()` dla historii zleceń/transakcji.

---

## 🎯 Cel

Użyj tego, aby pobrać historyczne zamknięte pozycje:

* Pobierz zamknięte pozycje w zakresie dat
* Analizuj wyniki pozycji
* Obliczaj zysk/stratę według pozycji
* Przeglądaj zamknięte transakcje
* Filtruj według czasu otwarcia
* Obsługa paginacji dla dużych zbiorów danych

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Sygnatura metody

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Wiadomość żądania:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Dane wejściowe

| Parameter       | Type                                        | Description                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, wymagane) | Tryb sortowania pozycji                   |
| `open_from`     | `datetime` (opcjonalnie)                    | Początek filtra czasu otwarcia (UTC)                 |
| `open_to`       | `datetime` (opcjonalnie)                    | Koniec filtra czasu otwarcia (UTC)                   |
| `page`          | `int` (opcjonalnie)                         | Numer strony dla paginacji (domyślnie 0)             |
| `size`          | `int` (opcjonalnie)                         | Elementy na stronę (domyślnie 0 = wszystkie)         |
| `deadline`      | `datetime` (opcjonalnie)                    | Termin dla wywołania gRPC (data i czas UTC)          |
| `cancellation_event` | `asyncio.Event` (opcjonalnie)          | Zdarzenie anulujące operację                         |

**Użycie:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz pozycje otwarte w ciągu ostatnich 7 dni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Dane wyjściowe - `PositionsHistoryData`

| Field               | Type                           | Python Type                  | Description                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista historycznych rekordów pozycji     |
| `total_count`       | `int32`                        | `int`                        | Łączna liczba pasujących pozycji na wszystkich stronach |
| `next_page_token`   | `string`                       | `str`                        | Kursor następnej strony (pusty, jeśli ostatnia) |

**Każdy PositionHistoryInfo zawiera:**

| Field              | Type               | Description                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeks w zestawie wyników                            |
| `position_ticket`  | `uint64`           | Identyfikator ticketu pozycji                        |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Typ zlecenia (BUY, SELL itp.)         |
| `open_time`        | `Timestamp`        | Czas otwarcia pozycji (czas serwera)                 |
| `open_time_utc`    | `Timestamp`        | Czas otwarcia pozycji (UTC)                          |
| `close_time`       | `Timestamp`        | Czas zamknięcia pozycji (czas serwera)               |
| `close_time_utc`   | `Timestamp`        | Czas zamknięcia pozycji (UTC)                        |
| `volume`           | `double`           | Wolumen pozycji w lotach                             |
| `open_price`       | `double`           | Cena otwarcia                                        |
| `close_price`      | `double`           | Cena zamknięcia                                      |
| `stop_loss`        | `double`           | Poziom Stop Loss                                     |
| `take_profit`      | `double`           | Poziom Take Profit                                   |
| `market_value`     | `double`           | Wartość rynkowa                                      |
| `commission`       | `double`           | Pobrana prowizja                                     |
| `fee`              | `double`           | Dodatkowe opłaty                                     |
| `profit`           | `double`           | Zysk/strata pozycji                                  |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Komentarz                                            |
| `symbol`           | `string`           | Nazwa symbolu                                        |
| `magic`            | `int64`            | Numer magiczny (identyfikator EA)                    |

---

## 🧱 Powiązane enumy (z proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sortuj według czasu otwarcia rosnąco |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sortuj według czasu otwarcia malejąco |
| `AH_POSITION_TICKET_ASC` | 2 | Sortuj według identyfikatora ticketu rosnąco |
| `AH_POSITION_TICKET_DESC` | 3 | Sortuj według identyfikatora ticketu malejąco |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Zdefiniowane w `mt5-term-api-account-helper.proto`. Używane w `PositionHistoryInfo` do wskazania typu zlecenia.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Zlecenie Market Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Zlecenie Market Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Zlecenie oczekujące Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Zlecenie oczekujące Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Zlecenie oczekujące Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Zlecenie oczekujące Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Zlecenie oczekujące Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Zlecenie oczekujące Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Zamknięcie przez przeciwną pozycję |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtruj pozycje kupna
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Pozycja kupna: {pos.position_ticket}")
```

---

## 🧩 Uwagi i wskazówki

* **Filtruj według czasu otwarcia:** `open_from` i `open_to` filtrują pozycje według momentu ich otwarcia, a nie zamknięcia.
* **Paginacja:** użyj `page` i `size` dla dużych zbiorów danych. Ustaw `size=0`, aby pobrać wszystkie wyniki.
* **Automatyczne ponowne połączenie:** wbudowana ochrona przed przejściowymi błędami gRPC.
* **Wymagane połączenie:** najpierw wywołaj `connect_by_host_port()` lub `connect_by_server_name()`.
* **Bezpieczeństwo wątków:** można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Pobierz zamknięte pozycje z ostatnich 30 dni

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
        # Ostatnie 30 dni
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Zamknięte pozycje: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Oblicz całkowity zysk z zamkniętych pozycji

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Oblicz całkowity zysk z zamkniętych pozycji"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Pobierz wszystkie
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statystyki zamkniętych pozycji:")
    print(f"  Łączna liczba pozycji: {len(data.history_positions)}")
    print(f"  Zysk brutto: ${total_profit:+.2f}")
    print(f"  Prowizja: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Zysk netto: ${net_profit:+.2f}")

    return net_profit

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analizuj wskaźnik wygranych

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizuj wyniki zamkniętych pozycji"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nAnaliza pozycji:")
    print(f"  Łącznie: {total}")
    print(f"  Wygrane: {wins} ({win_rate:.1f}%)")
    print(f"  Przegrane: {losses}")
    print(f"  Średnia wygrana: ${avg_win:.2f}")
    print(f"  Średnia strata: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Pobierz najlepsze i najgorsze pozycje

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Pobierz pozycje o najlepszych i najgorszych wynikach"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sortuj według zysku
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nNajlepsze {limit} pozycji:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nNajgorsze {limit} pozycji:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Pobierz pozycje według symbolu

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Pobierz zamknięte pozycje dla konkretnego symbolu"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nZamknięte pozycje {symbol}: {len(symbol_positions)}")
    print(f"Całkowity zysk: ${total_profit:+.2f}")

    return symbol_positions

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Eksportuj do CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksportuj zamknięte pozycje do CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Czas otwarcia', 'Czas zamknięcia',
            'Wolumen', 'Cena otwarcia', 'Cena zamknięcia',
            'Zysk', 'Prowizja', 'Swap', 'Razem'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Wyeksportowano {len(data.history_positions)} pozycji do {filename}")

# Użycie:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Typowe wzorce

### Oblicz dzienny zysk

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Oblicz zysk na dzień z zamkniętych pozycji"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Pobierz pozycje z paginacją

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Pobierz wszystkie pozycje za pomocą paginacji"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Zobacz także

* [order_history](./order_history.md) - Pobierz historyczne zlecenia i transakcje
* [opened_orders](./opened_orders.md) - Pobierz aktualnie otwarte pozycje
* [positions_total](./positions_total.md) - Pobierz liczbę otwartych pozycji
