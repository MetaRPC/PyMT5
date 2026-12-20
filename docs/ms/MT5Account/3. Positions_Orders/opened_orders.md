# Dapatkan Order dan Posisi yang Kini Terbuka

> **Permintaan:** petikan lengkap semua order dan posisi yang kini terbuka dengan butiran penuh.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.opened_orders(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrif Proto:** `OpenedOrders` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan butiran menyeluruh semua pending order dan posisi terbuka.
* **Mengapa anda memerlukannya.** Gambaran lengkap keadaan trading semasa dengan butiran order/posisi penuh.
* **Bila hendak menggunakannya.** Gunakan ini untuk butiran penuh. Gunakan `positions_total()` untuk bilangan sahaja, `opened_orders_tickets()` untuk ID ticket sahaja.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan maklumat terperinci tentang order dan posisi semasa:

* Dapatkan semua pending order (Buy Limit, Sell Stop, dll.)
* Dapatkan semua posisi terbuka (Buy/Sell dengan P/L)
* Pantau keadaan trading semasa
* Laksanakan logik pengurusan posisi
* Paparkan order/posisi semasa dalam UI
* Kira jumlah pendedahan

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [opened_orders - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Tandatangan kaedah

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Mesej permintaan:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                             | Keterangan                                              |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Mod isihan untuk order (mengikut masa atau ID ticket) |
| `deadline`    | `datetime` (pilihan)              | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)    |
| `cancellation_event` | `asyncio.Event` (pilihan)  | Peristiwa untuk membatalkan operasi              |

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dengan mod isihan dan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Isihan lalai (mengikut masa buka menaik)
data = await account.opened_orders()
```

---

## ⬆️ Output - `OpenedOrdersData`

| Medan             | Jenis                       | Jenis Python              | Keterangan                               |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Senarai pending order                    |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Senarai posisi terbuka                   |

**Nilai pulangan:** Kaedah mengembalikan objek `OpenedOrdersData` dengan kedua-dua senarai boleh diakses sebagai atribut.

### `OpenedOrderInfo` (item bagi `opened_orders`) — pending order

| Medan                  | Jenis                         | Keterangan                                             |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Indeks berasaskan sifar dalam senarai hasil            |
| `ticket`               | `uint64`                      | Ticket order (id unik)                                 |
| `price_current`        | `double`                      | Harga pasaran semasa                                   |
| `price_open`           | `double`                      | Harga diminta/buka bagi order                          |
| `stop_limit`           | `double`                      | Harga pencetus Stop Limit                              |
| `stop_loss`            | `double`                      | Harga Stop Loss                                        |
| `take_profit`          | `double`                      | Harga Take Profit                                      |
| `volume_current`       | `double`                      | Volum baki (belum diisi) dalam lots                    |
| `volume_initial`       | `double`                      | Volum awal dalam lots                                  |
| `magic_number`         | `int64`                       | Nombor magic Expert Advisor                            |
| `reason`               | `int32`                       | Kod sebab penciptaan order                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Jenis order (buy/sell/limit/stop/…)                    |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Keadaan order (placed/filled/…)                        |
| `time_expiration`      | `Timestamp`                   | Masa luput (masa pelayan)                              |
| `time_setup`           | `Timestamp`                   | Masa penempatan (masa pelayan)                         |
| `time_done`            | `Timestamp`                   | Masa pelaksanaan/pembatalan (masa pelayan)             |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Dasar pengisian                                        |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Dasar luput                                            |
| `position_id`          | `int64`                       | ID posisi yang order ini milik                         |
| `position_by_id`       | `int64`                       | ID posisi bertentangan (untuk close-by)                |
| `symbol`               | `string`                      | Simbol trading                                         |
| `external_id`          | `string`                      | ID luaran sebelah broker                               |
| `comment`              | `string`                      | Komen order                                            |
| `account_login`        | `int64`                       | Login akaun (pemilik)                                  |
| `time_expiration_utc`  | `Timestamp`                   | Masa luput (UTC)                                       |
| `time_setup_utc`       | `Timestamp`                   | Masa penempatan (UTC)                                  |
| `time_done_utc`        | `Timestamp`                   | Masa pelaksanaan/pembatalan (UTC)                      |

### `PositionInfo` (item bagi `position_infos`) — posisi terbuka

| Medan                   | Jenis                       | Keterangan                                  |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Indeks berasaskan sifar dalam senarai hasil |
| `ticket`                | `uint64`                    | Ticket posisi (id unik)                     |
| `open_time`             | `Timestamp`                 | Masa buka posisi (masa pelayan)             |
| `volume`                | `double`                    | Volum posisi dalam lots                     |
| `price_open`            | `double`                    | Harga buka                                  |
| `stop_loss`             | `double`                    | Harga Stop Loss                             |
| `take_profit`           | `double`                    | Harga Take Profit                           |
| `price_current`         | `double`                    | Harga pasaran semasa                        |
| `swap`                  | `double`                    | Swap terkumpul                              |
| `profit`                | `double`                    | Keuntungan/kerugian terapung semasa         |
| `last_update_time`      | `Timestamp`                 | Masa kemas kini terakhir (masa pelayan)     |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Jenis posisi (buy/sell)                     |
| `magic_number`          | `int64`                     | Nombor magic Expert Advisor                 |
| `identifier`            | `int64`                     | Pengecam posisi                             |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Sebab posisi dibuka                         |
| `symbol`                | `string`                    | Simbol trading                              |
| `comment`               | `string`                    | Komen posisi                                |
| `external_id`           | `string`                    | ID luaran sebelah broker                    |
| `position_commission`   | `double`                    | Komisen untuk posisi                        |
| `account_login`         | `int64`                     | Login akaun (pemilik)                       |
| `open_time_utc`         | `Timestamp`                 | Masa buka posisi (UTC)                      |
| `last_update_time_utc`  | `Timestamp`                 | Masa kemas kini terakhir (UTC)              |

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, anda boleh menggunakan enum daripada modul account_helper_pb2. Kaedah ini menggunakan **7 enum** dengan **40 pemalar keseluruhan**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Isih mengikut masa buka (terlama dahulu) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Isih mengikut masa buka (terbaharu dahulu) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Isih mengikut ID ticket (menaik) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Isih mengikut ID ticket (menurun) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (untuk medan `OpenedOrderInfo.type`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order Buy pasaran (posisi panjang) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order Sell pasaran (posisi pendek) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order untuk tutup melalui posisi bertentangan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis order
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Order Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (untuk medan `OpenedOrderInfo.state`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order disemak, tetapi belum diterima oleh broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order diterima |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order dibatalkan oleh klien |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order dilaksana sebahagian |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order dilaksana sepenuhnya |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order ditolak |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order luput |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order sedang didaftarkan (meletakkan ke sistem trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order sedang diubah suai (menukar parameter) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order sedang dipadam (memadam dari sistem trading) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak keadaan order
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} aktif")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (untuk medan `OpenedOrderInfo.type_filling`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - isi sepenuhnya atau batal |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - isi volum yang tersedia |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mod pelaksanaan Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - letak order dalam buku |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis pengisian
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} menggunakan Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (untuk medan `OpenedOrderInfo.type_time`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (sehingga akhir hari) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (sehingga akhir hari yang ditetapkan) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis masa
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} ialah GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (untuk medan `PositionInfo.type`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Posisi Buy (panjang) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Posisi Sell (pendek) |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis posisi
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Posisi panjang: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (untuk medan `PositionInfo.reason`)

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Posisi dibuka secara manual oleh klien |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Posisi dibuka melalui aplikasi mudah alih |
| `BMT5_POSITION_REASON_WEB` | 2 | Posisi dibuka melalui platform web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Posisi dibuka oleh Expert Advisor |
| `ORDER_REASON_SL` | 4 | Posisi ditutup oleh Stop Loss |
| `ORDER_REASON_TP` | 5 | Posisi ditutup oleh Take Profit |
| `ORDER_REASON_SO` | 6 | Posisi ditutup oleh Stop Out |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak sebab posisi
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Posisi {pos.ticket} dibuka oleh EA")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Tamat masa lalai:** Jika `deadline` ialah `None`, kaedah akan menunggu tanpa had (atau sehingga tamat masa pelayan).
* **Dua senarai berasingan:** Order dan posisi dikembalikan dalam senarai berasingan - semak kedua-duanya.
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan kaedah ini.
* **Butiran penuh:** Kaedah ini mengembalikan maklumat order/posisi yang lengkap - gunakan `opened_orders_tickets()` untuk muatan yang lebih ringan.
* **Keselamatan thread:** Semua kaedah async selamat dipanggil serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. Untuk kawalan eksplisit (cth., dalam senario streaming), hantar `id_=uuid4()` kepada konstruktor.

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

        print(f"Pending order: {len(data.opened_orders)}")
        print(f"Posisi terbuka: {len(data.position_infos)}")

        # Tunjukkan posisi
        for pos in data.position_infos:
            print(f"Posisi #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Tunjukkan order
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kira order dan posisi secara berasingan

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Dapatkan ringkasan order dan posisi terbuka"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending order: {summary['orders_count']}")
    print(f"[OK] Posisi terbuka: {summary['positions_count']}")
    print(f"[OK] Jumlah: {summary['total_count']}")

    return summary

# Penggunaan:
summary = await get_opened_summary(account)
```

### 3) Kira jumlah P/L terapung

```python
async def get_total_profit(account: MT5Account) -> float:
    """Kira jumlah keuntungan/kerugian terapung daripada semua posisi"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Jumlah P/L terapung: ${total_profit:+.2f}")
    return total_profit

# Penggunaan:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Akaun dalam kerugian: ${profit:.2f}")
```

### 4) Cari posisi mengikut simbol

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

    print(f"[OK] Dijumpai {len(positions)} posisi untuk {symbol}")
    return positions

# Penggunaan:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Paparkan posisi dengan butiran

```python
async def display_positions(account: MT5Account):
    """Paparkan semua posisi dengan output terformat"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Tiada posisi terbuka")
        return

    print(f"\n{'='*80}")
    print(f"POSISI TERBUKA ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Simbol':<10} {'Volum':<8} {'Harga':<10} {'Semasa':<10} {'Keuntungan':<12}")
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

### 6) Pantau order/posisi baharu

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Pantau perubahan dalam order/posisi"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Kumpulkan semua ticket semasa
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Kesan item baharu
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} baharu: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} ditutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_opened(account, interval=5.0)
```

### 7) Dapatkan posisi diisih mengikut keuntungan

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Dapatkan posisi dengan prestasi paling teruk"""
    data = await account.opened_orders()

    # Isih mengikut keuntungan (paling teruk dahulu)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n{limit} posisi paling teruk:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Penggunaan:
worst = await get_worst_positions(account, limit=5)
```

### 8) Semak sama ada simbol mempunyai posisi terbuka

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Semak sama ada simbol mempunyai posisi terbuka"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Posisi dijumpai untuk {symbol}")
    else:
        print(f"[INFO] Tiada posisi untuk {symbol}")

    return has_pos

# Penggunaan:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Boleh buka posisi EURUSD baharu")
```

---

## Corak biasa

### Carian posisi pantas

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Cari posisi tertentu mengikut ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Kira pendedahan mengikut simbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Kira jumlah volum setiap simbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Lihat juga

* [positions_total](./positions_total.md) - Dapatkan bilangan sahaja (lebih pantas)
* [opened_orders_tickets](./opened_orders_tickets.md) - Dapatkan ID ticket sahaja
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup sejarah
* [order_history](./order_history.md) - Dapatkan order sejarah
