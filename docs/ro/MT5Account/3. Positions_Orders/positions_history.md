# Istoricul pozițiilor închise

> Consultă pozițiile închise într-un interval, cu opțiuni de sortare și paginare.

**Date despre API:**

* **API de nivel jos:** `MT5Account.positions_history(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `PositionsHistory` (definit în `mt5-term-api-account-helper.proto`)
* **Enumerări:** Două enumerări cu 13 constante în total (una în cerere și una în răspuns).

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Client generat de nivel jos:** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează pozițiile închise, filtrate după intervalul de deschidere.
* **De ce e utilă.** Poți analiza performanța și calcula statistici pentru pozițiile închise.
* **Când o folosești.** Pentru istoricul pozițiilor. Pentru ordine și execuții, folosește `order_history()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* obține pozițiile închise din intervalul ales;
* analiza performanța pozițiilor;
* calcula profitul sau pierderea fiecărei poziții;
* consulta tranzacțiile încheiate;
* filtra după ora deschiderii;
* pagina rezultatele când istoricul este mare.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [positions_history— cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Semnătura metodei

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

**Mesajul cererii:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru       | Tip                                         | Descriere                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type` | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enumerare, obligatoriu) | Ordinea de sortare a pozițiilor |
| `open_from` | `datetime` (opțional) | Începutul intervalului de deschidere, în UTC |
| `open_to` | `datetime` (opțional) | Sfârșitul intervalului de deschidere, în UTC |
| `page` | `int` (opțional) | Numărul paginii (implicit 0) |
| `size` | `int` (opțional) | Numărul de elemente pe pagină (implicit 0, pentru toate rezultatele) |
| `deadline`      | `datetime` (opțional)                       | Termen-limită pentru apelul gRPC (dată și oră în UTC)            |
| `cancellation_event` | `asyncio.Event` (opțional)             | Eveniment pentru anularea operațiunii                        |

**Utilizare:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește pozițiile deschise în ultimele 7 zile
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

## ⬆️ Rezultat - `PositionsHistoryData`

| Câmp                | Tip                            | Tip în Python                  | Descriere                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista înregistrărilor istorice ale pozițiilor |
| `total_count`       | `int32`                        | `int`                        | Numărul total de poziții care corespund filtrului, pe toate paginile |
| `next_page_token`   | `string`                       | `str`                        | Cursorul paginii următoare, gol la ultima pagină |

**Câmpurile fiecărei înregistrări PositionHistoryInfo:**

| Câmp               | Tip                | Descriere                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indexul în lista de rezultate |
| `position_ticket`  | `uint64`           | Identificatorul poziției |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Tipul ordinului (BUY, SELL etc.) |
| `open_time`        | `Timestamp`        | Ora deschiderii, în fusul serverului |
| `open_time_utc`    | `Timestamp`        | Ora deschiderii, în UTC |
| `close_time`       | `Timestamp`        | Ora închiderii, în fusul serverului |
| `close_time_utc`   | `Timestamp`        | Ora închiderii, în UTC |
| `volume`           | `double`           | Volumul poziției, în loturi |
| `open_price`       | `double`           | Prețul de deschidere |
| `close_price`      | `double`           | Prețul de închidere |
| `stop_loss`        | `double`           | Nivelul Stop Loss |
| `take_profit`      | `double`           | Nivelul Take Profit |
| `market_value`     | `double`           | Valoarea de piață |
| `commission`       | `double`           | Comisionul perceput |
| `fee`              | `double`           | Taxe suplimentare |
| `profit`           | `double`           | Profitul sau pierderea poziției |
| `swap`             | `double`           | Swap acumulat |
| `comment`          | `string`           | Comentariu |
| `symbol`           | `string`           | Numele instrumentului |
| `magic`            | `int64`            | Numărul magic al robotului Expert Advisor |

---

## 🧱 Enumerări din definițiile Protobuf

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | De la cea mai veche la cea mai recentă deschidere |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | De la cea mai recentă la cea mai veche deschidere |
| `AH_POSITION_TICKET_ASC` | 2 | După identificator, în ordine crescătoare |
| `AH_POSITION_TICKET_DESC` | 3 | După identificator, în ordine descrescătoare |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definiție în `mt5-term-api-account-helper.proto`. În `PositionHistoryInfo` indică tipul ordinului.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Ordin de cumpărare la piață |
| `AH_ORDER_TYPE_SELL` | 1 | Ordin de vânzare la piață |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Selectează pozițiile de cumpărare
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Poziție de cumpărare: {pos.position_ticket}")
```

---

## 🧩 Detalii de utilizare

* **Filtrarea temporală:** `open_from` și `open_to` delimitează intervalul în care au fost deschise pozițiile.
* **Paginare:** Folosește `page` și `size` pentru istoricul mare. Setează `size=0` pentru toate rezultatele.
* **Reconectare automată:** Clientul poate restabili conexiunea după erori gRPC temporare.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.
* **UUID:** Serverul generează identificatorul terminalului dacă nu îl transmiți. Pentru a-l stabili explicit, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Citește pozițiile închise care au fost deschise în ultimele 30 de zile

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
        # Intervalul de deschidere: ultimele 30 de zile
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Poziții închise: {len(data.history_positions)}")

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

### 2) Calculează profitul total al pozițiilor închise

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculează profitul total al pozițiilor închise."""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Citește toate rezultatele
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistici pentru pozițiile închise:")
    print(f"  Număr total de poziții: {len(data.history_positions)}")
    print(f"  Profit brut: ${total_profit:+.2f}")
    print(f"  Comision: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Profit net: ${net_profit:+.2f}")

    return net_profit

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analizează rata pozițiilor câștigătoare

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizează performanța pozițiilor închise."""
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

    print(f"\nAnaliza pozițiilor:")
    print(f"  Total: {total}")
    print(f"  Câștigătoare: {wins} ({win_rate:.1f}%)")
    print(f"  Cu pierdere: {losses}")
    print(f"  Câștig mediu: ${avg_win:.2f}")
    print(f"  Pierdere medie: ${avg_loss:.2f}")
    print(f"  Factor de profit: {result['profit_factor']:.2f}")

    return result

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Afișează pozițiile cu cele mai bune și cele mai slabe rezultate

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Identifică pozițiile cu cele mai bune și cele mai slabe rezultate."""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sortează pozițiile după profit
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nCele mai bune {limit} poziții:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nCele mai slabe {limit} poziții:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Selectează pozițiile după instrument

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Citește pozițiile închise pentru instrumentul ales."""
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

    print(f"\nPoziții închise pentru {symbol}: {len(symbol_positions)}")
    print(f"Profit total: ${total_profit:+.2f}")

    return symbol_positions

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Exportă în CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exportă pozițiile închise în format CSV."""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Nr. poziție', 'Simbol', 'Ora deschiderii', 'Ora închiderii',
            'Volum', 'Preț de deschidere', 'Preț de închidere',
            'Profit', 'Comision', 'Swap', 'Total'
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

    print(f"[OK] Am exportat {len(data.history_positions)} poziții în {filename}")

# Exemplu de utilizare:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Situații frecvente

### Calculul profitului pe zile

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculează profitul pe zile din pozițiile închise."""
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

### Citirea pozițiilor pe pagini

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Parcurge toate paginile de rezultate."""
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

## 📚 Vezi și

* [order_history](./order_history.md) — consultă ordinele și execuțiile din istoric.
* [opened_orders](./opened_orders.md) — consultă pozițiile deschise.
* [positions_total](./positions_total.md) — numără pozițiile deschise.
