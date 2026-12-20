# Získání historických uzavřených pozic

> **Požadavek:** historické uzavřené pozice v časovém rozsahu s podporou řazení a stránkování.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.positions_history(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.AccountHelper`
* **Definice proto:** `PositionsHistory` (definováno v `mt5-term-api-account-helper.proto`)
* **Enumy v této metodě:** 2 enumy s celkem 13 konstantami (1 vstupní, 1 výstupní)

### RPC

* **Služba:** `mt5_term_api.AccountHelper`
* **Metoda:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Nízkoúrovňový klient (generovaný):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání historických uzavřených pozic filtrovaných podle rozsahu času otevření.
* **Proč to potřebujete.** Analýza obchodní výkonnosti, výpočet statistik uzavřených pozic.
* **Kdy to použít.** Použijte pro uzavřené pozice. Pro historii pokynů/obchodů použijte `order_history()`.

---

## 🎯 Účel

Použijte to pro získání historických uzavřených pozic:

* Získání uzavřených pozic v rozsahu dat
* Analýza výkonnosti pozic
* Výpočet zisku/ztráty podle pozice
* Přehled uzavřených obchodů
* Filtrování podle času otevření
* Podpora stránkování pro velké datové sady

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [positions_history - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Signatura metody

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

**Zpráva požadavku:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Zpráva odpovědi:**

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

## 🔽 Vstup

| Parametr        | Typ                                         | Popis                                                |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, povinný) | Režim řazení pozic                       |
| `open_from`     | `datetime` (volitelný)                      | Začátek filtru času otevření (UTC)                   |
| `open_to`       | `datetime` (volitelný)                      | Konec filtru času otevření (UTC)                     |
| `page`          | `int` (volitelný)                           | Číslo stránky pro stránkování (výchozí 0)            |
| `size`          | `int` (volitelný)                           | Položek na stránku (výchozí 0 = vše)                 |
| `deadline`      | `datetime` (volitelný)                      | Deadline pro volání gRPC (datetime v UTC)            |
| `cancellation_event` | `asyncio.Event` (volitelný)            | Událost pro zrušení operace                          |

**Použití:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání pozic otevřených za posledních 7 dní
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

## ⬆️ Výstup - `PositionsHistoryData`

| Pole                | Typ                            | Python typ                   | Popis                                    |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Seznam historických záznamů pozic        |
| `total_count`       | `int32`                        | `int`                        | Celkem odpovídajících pozic napříč všemi stránkami |
| `next_page_token`   | `string`                       | `str`                        | Kurzor pro další stránku (prázdný, pokud poslední) |

**Každý PositionHistoryInfo obsahuje:**

| Pole               | Typ                | Popis                                                |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index v sadě výsledků                                |
| `position_ticket`  | `uint64`           | ID ticketu pozice                                    |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Typ pokynu (BUY, SELL atd.)           |
| `open_time`        | `Timestamp`        | Čas otevření pozice (čas serveru)                    |
| `open_time_utc`    | `Timestamp`        | Čas otevření pozice (UTC)                            |
| `close_time`       | `Timestamp`        | Čas uzavření pozice (čas serveru)                    |
| `close_time_utc`   | `Timestamp`        | Čas uzavření pozice (UTC)                            |
| `volume`           | `double`           | Objem pozice v lotech                                |
| `open_price`       | `double`           | Otevírací cena                                       |
| `close_price`      | `double`           | Uzavírací cena                                       |
| `stop_loss`        | `double`           | Úroveň stop loss                                     |
| `take_profit`      | `double`           | Úroveň take profit                                   |
| `market_value`     | `double`           | Tržní hodnota                                        |
| `commission`       | `double`           | Účtovaná provize                                     |
| `fee`              | `double`           | Dodatečné poplatky                                   |
| `profit`           | `double`           | Zisk/ztráta pozice                                   |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Komentář                                             |
| `symbol`           | `string`           | Název symbolu                                        |
| `magic`            | `int64`            | Magic number (identifikátor EA)                      |

---

## 🧱 Související enumy (z proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definováno v `mt5-term-api-account-helper.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Řadit podle času otevření vzestupně |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Řadit podle času otevření sestupně |
| `AH_POSITION_TICKET_ASC` | 2 | Řadit podle ID ticketu vzestupně |
| `AH_POSITION_TICKET_DESC` | 3 | Řadit podle ID ticketu sestupně |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definováno v `mt5-term-api-account-helper.proto`. Používá se v `PositionHistoryInfo` k označení typu pokynu.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Tržní pokyn Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Tržní pokyn Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Čekající pokyn Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Čekající pokyn Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Čekající pokyn Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Čekající pokyn Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Čekající pokyn Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Čekající pokyn Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Uzavření opačnou pozicí |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrování nákupních pozic
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Nákupní pozice: {pos.position_ticket}")
```

---

## 🧩 Poznámky a tipy

* **Filtrování podle času otevření:** `open_from` a `open_to` filtrují pozice podle doby jejich otevření, nikoli uzavření.
* **Stránkování:** Pro velké datové sady použijte `page` a `size`. Nastavte `size=0` pro získání všech výsledků.
* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC.
* **Vyžadováno připojení:** Nejprve zavolejte `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Bezpečnost pro vlákna:** Lze bezpečně volat souběžně z více asyncio úloh.
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno. Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání uzavřených pozic za posledních 30 dní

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
        # Posledních 30 dní
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Uzavřené pozice: {len(data.history_positions)}")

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

### 2) Výpočet celkového zisku z uzavřených pozic

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Výpočet celkového zisku z uzavřených pozic"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Získat vše
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistiky uzavřených pozic:")
    print(f"  Celkem pozic: {len(data.history_positions)}")
    print(f"  Hrubý zisk: ${total_profit:+.2f}")
    print(f"  Provize: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Čistý zisk: ${net_profit:+.2f}")

    return net_profit

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analýza úspěšnosti

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analýza výkonnosti uzavřených pozic"""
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

    print(f"\nAnalýza pozic:")
    print(f"  Celkem: {total}")
    print(f"  Výhry: {wins} ({win_rate:.1f}%)")
    print(f"  Ztráty: {losses}")
    print(f"  Prům. výhra: ${avg_win:.2f}")
    print(f"  Prům. ztráta: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Získání nejlepších a nejhorších pozic

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Získání pozic s nejlepší a nejhorší výkonností"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Řazení podle zisku
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nNejlepších {limit} pozic:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nNejhorších {limit} pozic:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Získání pozic podle symbolu

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Získání uzavřených pozic pro konkrétní symbol"""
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

    print(f"\n{symbol} uzavřené pozice: {len(symbol_positions)}")
    print(f"Celkový zisk: ${total_profit:+.2f}")

    return symbol_positions

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Export do CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export uzavřených pozic do CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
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

    print(f"[OK] Exportováno {len(data.history_positions)} pozic do {filename}")

# Použití:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Běžné vzory

### Výpočet denního zisku

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Výpočet zisku za den z uzavřených pozic"""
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

### Získání pozic se stránkováním

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Získání všech pozic pomocí stránkování"""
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

## 📚 Viz také

* [order_history](./order_history.md) - Získání historických pokynů a obchodů
* [opened_orders](./opened_orders.md) - Získání aktuálně otevřených pozic
* [positions_total](./positions_total.md) - Získání počtu otevřených pozic
