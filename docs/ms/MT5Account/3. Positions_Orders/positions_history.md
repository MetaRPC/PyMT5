# Dapatkan Posisi Tertutup Sejarah

> **Permintaan:** posisi tertutup sejarah dalam julat masa dengan sokongan isihan dan penomboran halaman.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.positions_history(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrif Proto:** `PositionsHistory` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)
* **Enum dalam kaedah ini:** 2 enum dengan 13 pemalar keseluruhan (1 input, 1 output)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan posisi tertutup sejarah ditapis mengikut julat masa buka.
* **Mengapa anda memerlukannya.** Analisis prestasi trading, kira statistik tentang posisi tertutup.
* **Bila hendak menggunakannya.** Gunakan ini untuk posisi tertutup. Gunakan `order_history()` untuk sejarah order/dagangan.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan semula posisi tertutup sejarah:

* Dapatkan posisi tertutup dalam julat tarikh
* Analisis prestasi posisi
* Kira keuntungan/kerugian mengikut posisi
* Semak semula dagangan tertutup
* Tapis mengikut masa buka
* Sokongan penomboran halaman untuk set data besar

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [positions_history - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Tandatangan kaedah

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

**Mesej permintaan:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Mesej balasan:**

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

## 🔽 Input

| Parameter       | Jenis                                       | Keterangan                                           |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, diperlukan) | Mod isihan untuk posisi                 |
| `open_from`     | `datetime` (pilihan)                        | Mula penapis masa buka (UTC)                         |
| `open_to`       | `datetime` (pilihan)                        | Tamat penapis masa buka (UTC)                        |
| `page`          | `int` (pilihan)                             | Nombor halaman untuk penomboran halaman (lalai 0)    |
| `size`          | `int` (pilihan)                             | Item setiap halaman (lalai 0 = semua)                |
| `deadline`      | `datetime` (pilihan)                        | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)  |
| `cancellation_event` | `asyncio.Event` (pilihan)              | Peristiwa untuk membatalkan operasi                  |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan posisi yang dibuka dalam 7 hari terakhir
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

## ⬆️ Output - `PositionsHistoryData`

| Medan               | Jenis                          | Jenis Python                 | Keterangan                               |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Senarai rekod posisi sejarah             |
| `total_count`       | `int32`                        | `int`                        | Jumlah posisi sepadan merentas semua halaman |
| `next_page_token`   | `string`                       | `str`                        | Kursor untuk halaman seterusnya (kosong jika terakhir) |

**Setiap PositionHistoryInfo mengandungi:**

| Medan              | Jenis              | Keterangan                                           |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeks dalam set hasil                               |
| `position_ticket`  | `uint64`           | ID ticket posisi                                     |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Jenis order (BUY, SELL, dll.)        |
| `open_time`        | `Timestamp`        | Masa buka posisi (masa pelayan)                      |
| `open_time_utc`    | `Timestamp`        | Masa buka posisi (UTC)                               |
| `close_time`       | `Timestamp`        | Masa tutup posisi (masa pelayan)                     |
| `close_time_utc`   | `Timestamp`        | Masa tutup posisi (UTC)                              |
| `volume`           | `double`           | Volum posisi dalam lots                              |
| `open_price`       | `double`           | Harga buka                                           |
| `close_price`      | `double`           | Harga tutup                                          |
| `stop_loss`        | `double`           | Tahap Stop Loss                                      |
| `take_profit`      | `double`           | Tahap Take Profit                                    |
| `market_value`     | `double`           | Nilai pasaran                                        |
| `commission`       | `double`           | Komisen dikenakan                                    |
| `fee`              | `double`           | Yuran tambahan                                       |
| `profit`           | `double`           | Keuntungan/kerugian posisi                           |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Komen                                                |
| `symbol`           | `string`           | Nama simbol                                          |
| `magic`            | `int64`            | Nombor Magic (pengecam EA)                           |

---

## 🧱 Enum berkaitan (daripada proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Isih mengikut masa buka menaik |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Isih mengikut masa buka menurun |
| `AH_POSITION_TICKET_ASC` | 2 | Isih mengikut ID ticket menaik |
| `AH_POSITION_TICKET_DESC` | 3 | Isih mengikut ID ticket menurun |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `PositionHistoryInfo` untuk menunjukkan jenis order.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Order Buy pasaran |
| `AH_ORDER_TYPE_SELL` | 1 | Order Sell pasaran |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Tutup melalui posisi bertentangan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tapis posisi buy
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Posisi buy: {pos.position_ticket}")
```

---

## 🧩 Nota & Petua

* **Tapis mengikut masa buka:** `open_from` dan `open_to` menapis posisi mengikut masa ia dibuka, bukan ditutup.
* **Penomboran halaman:** Gunakan `page` dan `size` untuk set data besar. Tetapkan `size=0` untuk mendapatkan semua hasil.
* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap ralat gRPC sementara.
* **Sambungan diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` dahulu.
* **Keselamatan thread:** Selamat dipanggil serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. Untuk kawalan eksplisit (cth., dalam senario streaming), hantar `id_=uuid4()` kepada konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan posisi tertutup 30 hari terakhir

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
        # 30 hari terakhir
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Posisi tertutup: {len(data.history_positions)}")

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

### 2) Kira jumlah keuntungan daripada posisi tertutup

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Kira jumlah keuntungan daripada posisi tertutup"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Dapatkan semua
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistik posisi tertutup:")
    print(f"  Jumlah posisi: {len(data.history_positions)}")
    print(f"  Keuntungan kasar: ${total_profit:+.2f}")
    print(f"  Komisen: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Keuntungan bersih: ${net_profit:+.2f}")

    return net_profit

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analisis kadar kemenangan

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analisis prestasi posisi tertutup"""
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

    print(f"\nAnalisis Posisi:")
    print(f"  Jumlah: {total}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Purata Menang: ${avg_win:.2f}")
    print(f"  Purata Kalah: ${avg_loss:.2f}")
    print(f"  Faktor Keuntungan: {result['profit_factor']:.2f}")

    return result

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Dapatkan posisi terbaik dan terburuk

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Dapatkan posisi berprestasi terbaik dan terburuk"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Isih mengikut keuntungan
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n{limit} posisi terbaik:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n{limit} posisi terburuk:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Dapatkan posisi mengikut simbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Dapatkan posisi tertutup untuk simbol tertentu"""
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

    print(f"\nPosisi tertutup {symbol}: {len(symbol_positions)}")
    print(f"Jumlah keuntungan: ${total_profit:+.2f}")

    return symbol_positions

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Eksport ke CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksport posisi tertutup ke CSV"""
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

    print(f"[OK] Dieksport {len(data.history_positions)} posisi ke {filename}")

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Corak biasa

### Kira keuntungan harian

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Kira keuntungan setiap hari daripada posisi tertutup"""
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

### Dapatkan posisi dengan penomboran halaman

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Dapatkan semua posisi menggunakan penomboran halaman"""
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

## 📚 Lihat juga

* [order_history](./order_history.md) - Dapatkan order dan dagangan sejarah
* [opened_orders](./opened_orders.md) - Dapatkan posisi yang kini terbuka
* [positions_total](./positions_total.md) - Dapatkan bilangan posisi terbuka
