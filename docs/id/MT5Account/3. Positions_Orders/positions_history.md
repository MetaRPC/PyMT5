# Mendapatkan Posisi Tertutup Historis

> **Permintaan:** posisi tertutup historis dalam rentang waktu dengan dukungan pengurutan dan paginasi.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.positions_history(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi Proto:** `PositionsHistory` (didefinisikan di `mt5-term-api-account-helper.proto`)
* **Enum dalam metode ini:** 2 enum dengan total 13 konstanta (1 input, 1 output)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Klien tingkat rendah (dihasilkan):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Yang penting saja

* **Apa itu.** Mendapatkan posisi tertutup historis yang difilter berdasarkan rentang waktu buka.
* **Mengapa Anda membutuhkannya.** Menganalisis performa trading, menghitung statistik pada posisi tertutup.
* **Kapan menggunakannya.** Gunakan ini untuk posisi tertutup. Gunakan `order_history()` untuk riwayat order/Deal.

---

## 🎯 Tujuan

Gunakan untuk mengambil posisi tertutup historis:

* Mendapatkan posisi tertutup dalam rentang tanggal
* Menganalisis performa posisi
* Menghitung keuntungan/kerugian per posisi
* Meninjau trade yang telah ditutup
* Memfilter berdasarkan waktu buka
* Dukungan paginasi untuk dataset besar

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris beserta contoh, lihat:
**-> [positions_history - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Signature Metode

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

**Pesan permintaan:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Pesan balasan:**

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

| Parameter       | Type                                        | Description                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, wajib) | Mode pengurutan untuk posisi                 |
| `open_from`     | `datetime` (opsional)                       | Awal filter waktu buka (UTC)                         |
| `open_to`       | `datetime` (opsional)                       | Akhir filter waktu buka (UTC)                        |
| `page`          | `int` (opsional)                            | Nomor halaman untuk paginasi (default 0)             |
| `size`          | `int` (opsional)                            | Item per halaman (default 0 = semua)                 |
| `deadline`      | `datetime` (opsional)                       | Deadline untuk panggilan gRPC (datetime UTC)         |
| `cancellation_event` | `asyncio.Event` (opsional)             | Event untuk membatalkan operasi                      |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Mendapatkan posisi yang dibuka dalam 7 hari terakhir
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

| Field               | Type                           | Python Type                  | Description                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Daftar record posisi historis            |
| `total_count`       | `int32`                        | `int`                        | Total posisi yang cocok di semua halaman |
| `next_page_token`   | `string`                       | `str`                        | Kursor untuk halaman berikutnya (kosong jika terakhir) |

**Setiap PositionHistoryInfo berisi:**

| Field              | Type               | Description                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeks dalam set hasil                               |
| `position_ticket`  | `uint64`           | ID tiket posisi                                      |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Tipe order (BUY, SELL, dll.)          |
| `open_time`        | `Timestamp`        | Waktu buka posisi (waktu server)                     |
| `open_time_utc`    | `Timestamp`        | Waktu buka posisi (UTC)                              |
| `close_time`       | `Timestamp`        | Waktu tutup posisi (waktu server)                    |
| `close_time_utc`   | `Timestamp`        | Waktu tutup posisi (UTC)                             |
| `volume`           | `double`           | Volume posisi dalam lots                             |
| `open_price`       | `double`           | Harga buka                                           |
| `close_price`      | `double`           | Harga tutup                                          |
| `stop_loss`        | `double`           | Level Stop Loss                                      |
| `take_profit`      | `double`           | Level Take Profit                                    |
| `market_value`     | `double`           | Nilai pasar                                          |
| `commission`       | `double`           | Komisi yang dibebankan                               |
| `fee`              | `double`           | Biaya tambahan                                       |
| `profit`           | `double`           | Keuntungan/kerugian posisi                           |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Komentar                                             |
| `symbol`           | `string`           | Nama simbol                                          |
| `magic`            | `int64`            | Magic number (identifier EA)                         |

---

## 🧱 Enum terkait (dari proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Urutkan berdasarkan waktu buka menaik |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Urutkan berdasarkan waktu buka menurun |
| `AH_POSITION_TICKET_ASC` | 2 | Urutkan berdasarkan ID tiket menaik |
| `AH_POSITION_TICKET_DESC` | 3 | Urutkan berdasarkan ID tiket menurun |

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

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `PositionHistoryInfo` untuk menunjukkan tipe order.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Order Market Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Order Market Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Order tertunda Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Order tertunda Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Order tertunda Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Order tertunda Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Order tertunda Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Order tertunda Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Tutup dengan posisi berlawanan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memfilter posisi Buy
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Posisi Buy: {pos.position_ticket}")
```

---

## 🧩 Catatan & Tips

* **Filter berdasarkan waktu buka:** `open_from` dan `open_to` memfilter posisi berdasarkan kapan posisi dibuka, bukan ditutup.
* **Paginasi:** Gunakan `page` dan `size` untuk dataset besar. Setel `size=0` untuk mendapatkan semua hasil.
* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien.
* **Koneksi diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` terlebih dahulu.
* **Thread safety:** Aman dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instance terminal dihasilkan otomatis oleh server jika tidak disediakan. Untuk kontrol eksplisit (mis., dalam skenario streaming), teruskan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Mendapatkan posisi tertutup 30 hari terakhir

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

### 2) Menghitung total keuntungan dari posisi tertutup

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Menghitung total keuntungan dari posisi tertutup"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Mendapatkan semua
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistik posisi tertutup:")
    print(f"  Total posisi: {len(data.history_positions)}")
    print(f"  Keuntungan kotor: ${total_profit:+.2f}")
    print(f"  Komisi: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Keuntungan bersih: ${net_profit:+.2f}")

    return net_profit

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Menganalisis win rate

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Menganalisis performa posisi tertutup"""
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
    print(f"  Total: {total}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Rata-rata Menang: ${avg_win:.2f}")
    print(f"  Rata-rata Kalah: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Mendapatkan posisi terbaik dan terburuk

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Mendapatkan posisi dengan performa terbaik dan terburuk"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Urutkan berdasarkan keuntungan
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

### 5) Mendapatkan posisi berdasarkan simbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Mendapatkan posisi tertutup untuk simbol tertentu"""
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

    print(f"\n{symbol} posisi tertutup: {len(symbol_positions)}")
    print(f"Total keuntungan: ${total_profit:+.2f}")

    return symbol_positions

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Mengekspor ke CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Mengekspor posisi tertutup ke CSV"""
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

    print(f"[OK] Mengekspor {len(data.history_positions)} posisi ke {filename}")

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Pola Umum

### Menghitung keuntungan harian

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Menghitung keuntungan per hari dari posisi tertutup"""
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

### Mendapatkan posisi dengan paginasi

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Mendapatkan semua posisi menggunakan paginasi"""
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

* [order_history](./order_history.md) - Mendapatkan order dan Deal historis
* [opened_orders](./opened_orders.md) - Mendapatkan posisi yang sedang terbuka
* [positions_total](./positions_total.md) - Mendapatkan jumlah posisi terbuka
