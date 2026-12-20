# Mendapatkan Order Historis

> **Permintaan:** data order historis dalam rentang waktu tertentu dengan dukungan paginasi.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.order_history(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi Proto:** `OrderHistory` (didefinisikan di `mt5-term-api-account-helper.proto`)
* **Enum dalam metode ini:** 8 enum dengan total 66 konstanta (1 input, 7 output)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Klien tingkat rendah (dihasilkan):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Yang penting saja

* **Apa itu.** Mendapatkan order dan Deal historis dalam rentang waktu dengan pengurutan dan paginasi.
* **Mengapa Anda membutuhkannya.** Menganalisis riwayat trading, menghitung statistik, mengaudit order.
* **Kapan menggunakannya.** Gunakan ini untuk riwayat order. Gunakan `positions_history()` untuk posisi yang telah ditutup.

---

## 🎯 Tujuan

Gunakan untuk mengambil data trading historis:

* Mendapatkan order dan Deal masa lalu dalam rentang tanggal
* Menganalisis performa trading
* Menghitung statistik keuntungan/kerugian
* Mengaudit aktivitas trading
* Mengekspor riwayat trading
* Dukungan paginasi untuk dataset besar

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris beserta contoh, lihat:
**-> [order_history - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Signature Metode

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

**Pesan permintaan:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Pesan balasan:**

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

## 🔽 Input

| Parameter       | Type                                 | Description                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (wajib)                   | Waktu mulai untuk query riwayat (waktu server)       |
| `to_dt`         | `datetime` (wajib)                   | Waktu akhir untuk query riwayat (waktu server)       |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Mode pengurutan (berdasarkan waktu atau ID tiket) |
| `page_number`   | `int` (opsional)                     | Nomor halaman untuk paginasi (default 0)             |
| `items_per_page`| `int` (opsional)                     | Item per halaman (default 0 = semua)                 |
| `deadline`      | `datetime` (opsional)                | Deadline untuk panggilan gRPC (datetime UTC)         |
| `cancellation_event` | `asyncio.Event` (opsional)      | Event untuk membatalkan operasi                      |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Mendapatkan riwayat 7 hari terakhir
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

## ⬆️ Output - `OrdersHistoryData`

| Field           | Type                    | Python Type           | Description                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Jumlah total record (semua halaman)      |
| `pageNumber`    | `int32`                 | `int`                 | Nomor halaman saat ini                   |
| `itemsPerPage`  | `int32`                 | `int`                 | Item per halaman                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Daftar record order/Deal historis        |
| `next_page_token` | `string`              | `str`                 | Kursor untuk halaman berikutnya (kosong jika terakhir) |

**Setiap HistoryData berisi:**

| Field           | Type               | Description                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeks dalam set hasil                               |
| `history_order` | `OrderHistoryData` | Detail order (jika berlaku)                          |
| `history_deal`  | `DealHistoryData`  | Detail Deal (jika berlaku)                           |

**Field OrderHistoryData:**

- `ticket` (uint64) - Nomor tiket order
- `setup_time` (Timestamp) - Waktu penyiapan order
- `done_time` (Timestamp) - Waktu eksekusi order
- `state` (BMT5_ENUM_ORDER_STATE) - State order
- `price_current` (double) - Harga saat ini
- `price_open` (double) - Harga buka order
- `stop_limit` (double) - Harga stop limit
- `stop_loss` (double) - Level Stop Loss
- `take_profit` (double) - Level Take Profit
- `volume_current` (double) - Volume saat ini
- `volume_initial` (double) - Volume awal
- `magic_number` (int64) - ID Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Tipe order
- `time_expiration` (Timestamp) - Waktu kedaluwarsa order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Tipe filling
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Masa berlaku order
- `position_id` (uint64) - Tiket posisi
- `symbol` (string) - Nama simbol
- `external_id` (string) - ID eksternal
- `comment` (string) - Komentar order
- `account_login` (int64) - Login akun
- `setup_time_utc` (Timestamp) - Waktu penyiapan order (UTC)
- `done_time_utc` (Timestamp) - Waktu eksekusi order (UTC)
- `time_expiration_utc` (Timestamp) - Waktu kedaluwarsa order (UTC)

**Field DealHistoryData:**

- `ticket` (uint64) - Nomor tiket Deal
- `profit` (double) - Keuntungan Deal
- `commission` (double) - Komisi
- `fee` (double) - Biaya tambahan
- `price` (double) - Harga Deal
- `stop_loss` (double) - Level Stop Loss pada saat Deal
- `take_profit` (double) - Level Take Profit pada saat Deal
- `swap` (double) - Swap
- `volume` (double) - Volume Deal
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Tipe entry
- `time` (Timestamp) - Waktu Deal
- `type` (BMT5_ENUM_DEAL_TYPE) - Tipe Deal
- `reason` (BMT5_ENUM_DEAL_REASON) - Alasan Deal
- `position_id` (uint64) - ID posisi
- `comment` (string) - Komentar Deal
- `symbol` (string) - Nama simbol
- `external_id` (string) - ID eksternal
- `account_login` (int64) - Login akun
- `time_utc` (Timestamp) - Waktu Deal (UTC)
- `order` (uint64) - Tiket order yang menghasilkan Deal
- `magic` (int64) - Magic number Expert Advisor

---

## 🧱 Enum terkait (dari proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Urutkan berdasarkan waktu buka menaik |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Urutkan berdasarkan waktu buka menurun |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Urutkan berdasarkan waktu tutup menaik |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Urutkan berdasarkan waktu tutup menurun |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Urutkan berdasarkan ID tiket menaik |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Urutkan berdasarkan ID tiket menurun |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan state order.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order diperiksa, tetapi belum diterima oleh broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order diterima |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order dibatalkan oleh klien |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order dieksekusi sebagian |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order dieksekusi penuh |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order ditolak |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order kedaluwarsa |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order sedang didaftarkan (memasukkan ke sistem trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order sedang dimodifikasi (mengubah parameternya) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order sedang dihapus (menghapus dari sistem trading) |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memeriksa state order dalam riwayat
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} telah di-fill")
```

### `BMT5_ENUM_ORDER_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan tipe order.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Order tertunda Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Order tertunda Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Order tertunda Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Order tertunda Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Order tertunda Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Order tertunda Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Tutup dengan posisi berlawanan |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memfilter order Buy
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Order Buy: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan tipe filling order.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memeriksa tipe filling
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan masa berlaku order.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Berlaku sampai dibatalkan |
| `BMT5_ORDER_TIME_DAY` | 1 | Berlaku sampai hari trading berjalan |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Berlaku sampai tanggal tertentu |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Berlaku sampai hari tertentu |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memeriksa tipe waktu
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan tipe entry Deal.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entry masuk |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Entry keluar |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Balik arah |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Tutup dengan |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memeriksa tipe entry Deal
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Deal entry masuk: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan tipe Deal.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kredit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Biaya tambahan |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Koreksi |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Komisi tambahan |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Komisi harian |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Komisi bulanan |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Komisi agen harian |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Komisi agen bulanan |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Suku bunga |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Deal Buy yang dibatalkan |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Deal Sell yang dibatalkan |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividen |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividen franked |
| `BMT5_DEAL_TAX` | 17 | Pajak |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memfilter Deal buy/sell
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Deal Buy: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operasi saldo: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Didefinisikan di `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan alasan Deal.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Deal ditempatkan secara manual |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Deal ditempatkan dari mobile |
| `BMT5_DEAL_REASON_WEB` | 2 | Deal ditempatkan dari web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Deal ditempatkan oleh expert |
| `BMT5_DEAL_REASON_SL` | 4 | Deal ditempatkan karena Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Deal ditempatkan karena Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Deal ditempatkan karena Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Deal karena rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Deal karena variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Deal karena split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Deal karena aksi korporasi |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Memeriksa alasan Deal
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Deal Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Deal EA: {item.history_deal.ticket}")
```

---

## 🧩 Catatan & Tips

* **Waktu server:** Parameter `from_dt` dan `to_dt` menggunakan waktu server, bukan UTC.
* **Paginasi:** Gunakan `page_number` dan `items_per_page` untuk dataset besar. Setel `items_per_page=0` untuk mendapatkan semua hasil.
* **Jumlah total:** Field `arrayTotal` menunjukkan total record di semua halaman.
* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien.
* **Koneksi diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` terlebih dahulu.
* **Thread safety:** Aman dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instance terminal dihasilkan otomatis oleh server jika tidak disediakan. 
  Untuk kontrol eksplisit (mis., dalam skenario streaming), teruskan `id_=uuid4()` ke konstruktor.
  
---

## 🔗 Contoh penggunaan

### 1) Mendapatkan riwayat 7 hari terakhir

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
        # 7 hari terakhir
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total record: {data.arrayTotal}")
        print(f"Dikembalikan: {len(data.history_data)} record")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Mendapatkan riwayat dengan paginasi

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Mendapatkan semua record riwayat menggunakan paginasi"""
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

        print(f"[OK] Halaman {page + 1}: {len(data.history_data)} record")

        all_records.extend(data.history_data)

        # Periksa apakah kita sudah mendapat semua record
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total record yang diambil: {len(all_records)}")
    return all_records

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Menghitung total keuntungan untuk suatu periode

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Menghitung total keuntungan untuk rentang waktu"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Mendapatkan semua
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total keuntungan ({from_dt.date()} sampai {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Penggunaan:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Mendapatkan riwayat trading hari ini

```python
async def get_today_history(account: MT5Account):
    """Mendapatkan semua trade dari hari ini"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nAktivitas trading hari ini:")
    print(f"Total record: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Penggunaan:
await get_today_history(account)
```

### 5) Mengekspor riwayat ke CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Mengekspor riwayat order ke file CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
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

    print(f"[OK] Mengekspor {data.arrayTotal} record ke {filename}")

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Mendapatkan trade menang vs kalah

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Menganalisis trade menang vs kalah"""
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

    print(f"\nStatistik Trading:")
    print(f"  Total trade: {total_trades}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Keuntungan menang: ${total_win_profit:.2f}")
    print(f"  Keuntungan kalah: ${total_loss_profit:.2f}")
    print(f"  Keuntungan bersih: ${result['net_profit']:+.2f}")

    return result

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Pola Umum

### Mendapatkan riwayat untuk simbol tertentu

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Memfilter riwayat berdasarkan simbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Menghitung keuntungan harian

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Menghitung keuntungan per hari"""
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

## 📚 Lihat juga

* [positions_history](./positions_history.md) - Mendapatkan posisi tertutup historis
* [opened_orders](./opened_orders.md) - Mendapatkan order yang sedang terbuka
* [positions_total](./positions_total.md) - Mendapatkan jumlah posisi terbuka
