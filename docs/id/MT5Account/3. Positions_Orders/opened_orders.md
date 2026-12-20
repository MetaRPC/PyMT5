# Dapatkan Order dan Posisi yang Sedang Terbuka

> **Permintaan:** snapshot lengkap dari semua order dan posisi yang sedang terbuka dengan detail lengkap.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.opened_orders(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi Proto:** `OpenedOrders` (didefinisikan di `mt5-term-api-account-helper.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Klien tingkat rendah (dihasilkan):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Yang penting saja

* **Apa itu.** Dapatkan detail komprehensif dari semua order tertunda dan posisi terbuka.
* **Mengapa Anda membutuhkannya.** Ikhtisar lengkap keadaan trading saat ini dengan detail order/posisi lengkap.
* **Kapan menggunakannya.** Gunakan ini untuk detail lengkap. Gunakan `positions_total()` untuk hanya jumlah, `opened_orders_tickets()` untuk hanya ID ticket.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan informasi rinci tentang order dan posisi saat ini:

* Dapatkan semua order tertunda (Buy Limit, Sell Stop, dll.)
* Dapatkan semua posisi terbuka (Buy/Sell dengan P/L)
* Pantau keadaan trading saat ini
* Terapkan logika manajemen posisi
* Tampilkan order/posisi saat ini di UI
* Hitung total eksposur

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [opened_orders - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Signature Metode

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Pesan permintaan:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Pesan balasan:**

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

## 🔽 Input

| Parameter     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Mode urutan untuk order (berdasarkan waktu atau ID ticket) |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (UTC datetime)           |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                   |

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dengan mode urutan dan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Urutan default (berdasarkan waktu buka menaik)
data = await account.opened_orders()
```

---

## ⬆️ Output - `OpenedOrdersData`

| Field             | Type                        | Python Type               | Description                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Daftar order tertunda                    |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Daftar posisi terbuka                    |

**Nilai yang dikembalikan:** Metode ini mengembalikan objek `OpenedOrdersData` dengan kedua daftar dapat diakses sebagai atribut.

### `OpenedOrderInfo` (item dari `opened_orders`) — order tertunda

| Field                  | Type                          | Description                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Indeks berbasis nol dalam daftar hasil                 |
| `ticket`               | `uint64`                      | Ticket order (id unik)                                 |
| `price_current`        | `double`                      | Harga pasar saat ini                                   |
| `price_open`           | `double`                      | Harga permintaan/buka dari order                       |
| `stop_limit`           | `double`                      | Harga pemicu stop-limit                                |
| `stop_loss`            | `double`                      | Harga Stop Loss                                        |
| `take_profit`          | `double`                      | Harga Take Profit                                      |
| `volume_current`       | `double`                      | Volume tersisa (belum terisi) dalam lot                |
| `volume_initial`       | `double`                      | Volume awal dalam lot                                  |
| `magic_number`         | `int64`                       | Magic number Expert Advisor                            |
| `reason`               | `int32`                       | Kode alasan pembuatan order                            |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Tipe order (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | State order (ditempatkan/terisi/…)                     |
| `time_expiration`      | `Timestamp`                   | Waktu kedaluwarsa (waktu server)                       |
| `time_setup`           | `Timestamp`                   | Waktu penempatan (waktu server)                        |
| `time_done`            | `Timestamp`                   | Waktu eksekusi/pembatalan (waktu server)               |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Kebijakan pengisian                                    |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Kebijakan kedaluwarsa                                  |
| `position_id`          | `int64`                       | Id posisi tempat order ini berada                      |
| `position_by_id`       | `int64`                       | Id posisi berlawanan (untuk close-by)                  |
| `symbol`               | `string`                      | Simbol trading                                         |
| `external_id`          | `string`                      | Id eksternal sisi broker                               |
| `comment`              | `string`                      | Komentar order                                         |
| `account_login`        | `int64`                       | Login akun (pemilik)                                   |
| `time_expiration_utc`  | `Timestamp`                   | Waktu kedaluwarsa (UTC)                                |
| `time_setup_utc`       | `Timestamp`                   | Waktu penempatan (UTC)                                 |
| `time_done_utc`        | `Timestamp`                   | Waktu eksekusi/pembatalan (UTC)                        |

### `PositionInfo` (item dari `position_infos`) — posisi terbuka

| Field                   | Type                        | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Indeks berbasis nol dalam daftar hasil      |
| `ticket`                | `uint64`                    | Ticket posisi (id unik)                     |
| `open_time`             | `Timestamp`                 | Waktu buka posisi (waktu server)            |
| `volume`                | `double`                    | Volume posisi dalam lot                     |
| `price_open`            | `double`                    | Harga buka                                  |
| `stop_loss`             | `double`                    | Harga Stop Loss                             |
| `take_profit`           | `double`                    | Harga Take Profit                           |
| `price_current`         | `double`                    | Harga pasar saat ini                        |
| `swap`                  | `double`                    | Swap terakumulasi                           |
| `profit`                | `double`                    | Keuntungan/kerugian mengambang saat ini     |
| `last_update_time`      | `Timestamp`                 | Waktu pembaruan terakhir (waktu server)     |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Tipe posisi (buy/sell)                      |
| `magic_number`          | `int64`                     | Magic number Expert Advisor                 |
| `identifier`            | `int64`                     | Identifier posisi                           |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Alasan posisi dibuka                        |
| `symbol`                | `string`                    | Simbol trading                              |
| `comment`               | `string`                    | Komentar posisi                             |
| `external_id`           | `string`                    | Id eksternal sisi broker                    |
| `position_commission`   | `double`                    | Komisi untuk posisi                         |
| `account_login`         | `int64`                     | Login akun (pemilik)                        |
| `open_time_utc`         | `Timestamp`                 | Waktu buka posisi (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | Waktu pembaruan terakhir (UTC)              |

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, Anda dapat menggunakan enum dari modul account_helper_pb2. Metode ini menggunakan **7 enum** dengan **40 konstanta total**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Urutkan berdasarkan waktu buka (terlama dulu) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Urutkan berdasarkan waktu buka (terbaru dulu) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Urutkan berdasarkan ID ticket (menaik) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Urutkan berdasarkan ID ticket (menurun) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (untuk field `OpenedOrderInfo.type`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order Market Buy (posisi long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order Market Sell (posisi short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Order tertunda Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Order tertunda Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Order tertunda Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Order tertunda Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order untuk menutup dengan posisi berlawanan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa tipe order
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (untuk field `OpenedOrderInfo.state`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order diperiksa, tetapi belum diterima oleh broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order diterima |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order dibatalkan oleh klien |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order sebagian dieksekusi |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order sepenuhnya dieksekusi |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order ditolak |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order kedaluwarsa |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order sedang didaftarkan (ditempatkan ke sistem trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order sedang dimodifikasi (mengubah parameter) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order sedang dihapus (menghapus dari sistem trading) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa state order
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} aktif")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (untuk field `OpenedOrderInfo.type_filling`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - isi sepenuhnya atau batalkan |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - isi volume yang tersedia |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mode eksekusi Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - tempatkan order di book |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa tipe pengisian
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} menggunakan Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (untuk field `OpenedOrderInfo.type_time`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (sampai akhir hari) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (sampai akhir hari yang ditentukan) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa tipe waktu
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} adalah GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (untuk field `PositionInfo.type`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Posisi Buy (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Posisi Sell (short) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa tipe posisi
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Posisi long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (untuk field `PositionInfo.reason`)

Didefinisikan di `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Posisi dibuka secara manual oleh klien |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Posisi dibuka via aplikasi mobile |
| `BMT5_POSITION_REASON_WEB` | 2 | Posisi dibuka via platform web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Posisi dibuka oleh Expert Advisor |
| `ORDER_REASON_SL` | 4 | Posisi ditutup oleh Stop Loss |
| `ORDER_REASON_TP` | 5 | Posisi ditutup oleh Take Profit |
| `ORDER_REASON_SO` | 6 | Posisi ditutup oleh Stop Out |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Periksa alasan posisi
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Posisi {pos.ticket} dibuka oleh EA")
```

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki proteksi bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Dua daftar terpisah:** Order dan posisi dikembalikan dalam daftar terpisah - periksa keduanya.
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan metode ini.
* **Detail lengkap:** Metode ini mengembalikan informasi order/posisi lengkap - gunakan `opened_orders_tickets()` untuk payload lebih ringan.
* **Keamanan thread:** Semua metode async aman untuk dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instance terminal dibuat otomatis oleh server jika tidak disediakan. Untuk kontrol eksplisit (mis. dalam skenario streaming), berikan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan semua order dan posisi terbuka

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

        print(f"Order tertunda: {len(data.opened_orders)}")
        print(f"Posisi terbuka: {len(data.position_infos)}")

        # Tampilkan posisi
        for pos in data.position_infos:
            print(f"Posisi #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Tampilkan order
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hitung order dan posisi secara terpisah

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Dapatkan ringkasan order dan posisi terbuka"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Order tertunda: {summary['orders_count']}")
    print(f"[OK] Posisi terbuka: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Penggunaan:
summary = await get_opened_summary(account)
```

### 3) Hitung total P/L mengambang

```python
async def get_total_profit(account: MT5Account) -> float:
    """Hitung total keuntungan/kerugian mengambang dari semua posisi"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total P/L mengambang: ${total_profit:+.2f}")
    return total_profit

# Penggunaan:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Akun dalam kerugian: ${profit:.2f}")
```

### 4) Temukan posisi berdasarkan simbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Dapatkan semua posisi terbuka untuk simbol tertentu"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Ditemukan {len(positions)} posisi untuk {symbol}")
    return positions

# Penggunaan:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Tampilkan posisi dengan detail

```python
async def display_positions(account: MT5Account):
    """Tampilkan semua posisi dengan output terformat"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Tidak ada posisi terbuka")
        return

    print(f"\n{'='*80}")
    print(f"POSISI TERBUKA ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Tiket':<12} {'Simbol':<10} {'Volume':<8} {'Harga':<10} {'Terkini':<10} {'Keuntungan':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Penggunaan:
await display_positions(account)
```

### 6) Pantau order/posisi baru

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Pantau perubahan pada order/posisi"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Kumpulkan semua ticket saat ini
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Deteksi item baru
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} baru: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} tertutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_opened(account, interval=5.0)
```

### 7) Dapatkan posisi diurutkan berdasarkan keuntungan

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Dapatkan posisi dengan performa terburuk"""
    data = await account.opened_orders()

    # Urutkan berdasarkan keuntungan (terburuk dulu)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n{limit} posisi terburuk:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Penggunaan:
worst = await get_worst_positions(account, limit=5)
```

### 8) Periksa apakah simbol memiliki posisi terbuka

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Periksa apakah simbol memiliki posisi terbuka"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Posisi ditemukan untuk {symbol}")
    else:
        print(f"[INFO] Tidak ada posisi untuk {symbol}")

    return has_pos

# Penggunaan:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Dapat membuka posisi EURUSD baru")
```

---

## Pola Umum

### Pencarian posisi cepat

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Temukan posisi tertentu berdasarkan ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Hitung eksposur berdasarkan simbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Hitung total volume per simbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Lihat juga

* [positions_total](./positions_total.md) - Dapatkan hanya jumlah (lebih cepat)
* [opened_orders_tickets](./opened_orders_tickets.md) - Dapatkan hanya ID ticket
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup historis
* [order_history](./order_history.md) - Dapatkan order historis
