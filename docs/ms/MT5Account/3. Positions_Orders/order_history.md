# Dapatkan Order Sejarah

> **Permintaan:** data order sejarah dalam julat masa yang ditentukan dengan sokongan penomboran halaman.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.order_history(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrif Proto:** `OrderHistory` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)
* **Enum dalam kaedah ini:** 8 enum dengan 66 pemalar keseluruhan (1 input, 7 output)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan order dan dagangan sejarah dalam julat masa dengan isihan dan penomboran halaman.
* **Mengapa anda memerlukannya.** Analisis sejarah trading, kira statistik, audit order.
* **Bila hendak menggunakannya.** Gunakan ini untuk sejarah order. Gunakan `positions_history()` untuk posisi tertutup.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan semula data trading sejarah:

* Dapatkan order dan dagangan lepas dalam julat tarikh
* Analisis prestasi trading
* Kira statistik keuntungan/kerugian
* Audit aktiviti trading
* Eksport sejarah trading
* Sokongan penomboran halaman untuk set data besar

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [order_history - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Tandatangan kaedah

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

**Mesej permintaan:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Mesej balasan:**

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

| Parameter       | Jenis                                | Keterangan                                           |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (diperlukan)              | Masa mula untuk pertanyaan sejarah (masa pelayan)    |
| `to_dt`         | `datetime` (diperlukan)              | Masa tamat untuk pertanyaan sejarah (masa pelayan)   |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Mod isihan (mengikut masa atau ID ticket)      |
| `page_number`   | `int` (pilihan)                      | Nombor halaman untuk penomboran halaman (lalai 0)    |
| `items_per_page`| `int` (pilihan)                      | Item setiap halaman (lalai 0 = semua)                |
| `deadline`      | `datetime` (pilihan)                 | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)  |
| `cancellation_event` | `asyncio.Event` (pilihan)       | Peristiwa untuk membatalkan operasi                  |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan sejarah 7 hari terakhir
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

| Medan           | Jenis                   | Jenis Python          | Keterangan                               |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Jumlah bilangan rekod (semua halaman)    |
| `pageNumber`    | `int32`                 | `int`                 | Nombor halaman semasa                    |
| `itemsPerPage`  | `int32`                 | `int`                 | Item setiap halaman                      |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Senarai rekod order/dagangan sejarah     |
| `next_page_token` | `string`              | `str`                 | Kursor untuk halaman seterusnya (kosong jika terakhir) |

**Setiap HistoryData mengandungi:**

| Medan           | Jenis              | Keterangan                                           |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeks dalam set hasil                               |
| `history_order` | `OrderHistoryData` | Butiran order (jika berkenaan)                       |
| `history_deal`  | `DealHistoryData`  | Butiran dagangan (jika berkenaan)                    |

**Medan OrderHistoryData:**

- `ticket` (uint64) - Nombor ticket order
- `setup_time` (Timestamp) - Masa penetapan order
- `done_time` (Timestamp) - Masa pelaksanaan order
- `state` (BMT5_ENUM_ORDER_STATE) - Keadaan order
- `price_current` (double) - Harga semasa
- `price_open` (double) - Harga buka order
- `stop_limit` (double) - Harga Stop Limit
- `stop_loss` (double) - Tahap Stop Loss
- `take_profit` (double) - Tahap Take Profit
- `volume_current` (double) - Volum semasa
- `volume_initial` (double) - Volum awal
- `magic_number` (int64) - ID Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Jenis order
- `time_expiration` (Timestamp) - Masa luput order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Jenis pengisian
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Jangka hayat order
- `position_id` (uint64) - Ticket posisi
- `symbol` (string) - Nama simbol
- `external_id` (string) - ID luaran
- `comment` (string) - Komen order
- `account_login` (int64) - Login akaun
- `setup_time_utc` (Timestamp) - Masa penetapan order (UTC)
- `done_time_utc` (Timestamp) - Masa pelaksanaan order (UTC)
- `time_expiration_utc` (Timestamp) - Masa luput order (UTC)

**Medan DealHistoryData:**

- `ticket` (uint64) - Nombor ticket dagangan
- `profit` (double) - Keuntungan dagangan
- `commission` (double) - Komisen
- `fee` (double) - Yuran tambahan
- `price` (double) - Harga dagangan
- `stop_loss` (double) - Tahap Stop Loss pada masa dagangan
- `take_profit` (double) - Tahap Take Profit pada masa dagangan
- `swap` (double) - Swap
- `volume` (double) - Volum dagangan
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Jenis kemasukan
- `time` (Timestamp) - Masa dagangan
- `type` (BMT5_ENUM_DEAL_TYPE) - Jenis dagangan
- `reason` (BMT5_ENUM_DEAL_REASON) - Sebab dagangan
- `position_id` (uint64) - ID posisi
- `comment` (string) - Komen dagangan
- `symbol` (string) - Nama simbol
- `external_id` (string) - ID luaran
- `account_login` (int64) - Login akaun
- `time_utc` (Timestamp) - Masa dagangan (UTC)
- `order` (uint64) - Ticket order yang menjana dagangan
- `magic` (int64) - Nombor magic Expert Advisor

---

## 🧱 Enum berkaitan (daripada proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Isih mengikut masa buka menaik |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Isih mengikut masa buka menurun |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Isih mengikut masa tutup menaik |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Isih mengikut masa tutup menurun |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Isih mengikut ID ticket menaik |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Isih mengikut ID ticket menurun |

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

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan keadaan order.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order sedang diubah suai (menukar parameternya) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order sedang dipadam (memadam dari sistem trading) |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak keadaan order dalam sejarah
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} telah diisi")
```

### `BMT5_ENUM_ORDER_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan jenis order.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Order Buy pasaran |
| `BMT5_ORDER_TYPE_SELL` | 1 | Order Sell pasaran |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Tutup melalui posisi bertentangan |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tapis order buy
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Order buy: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan jenis pengisian order.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis pengisian
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `OrderHistoryData` untuk menunjukkan jangka hayat order.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis masa
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan jenis kemasukan dagangan.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Kemasukan masuk |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Kemasukan keluar |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Terbalik |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Tutup melalui |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak jenis kemasukan dagangan
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Dagangan kemasukan masuk: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan jenis dagangan.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Baki |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kredit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Caj tambahan |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Pembetulan |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Komisen tambahan |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Komisen harian |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Komisen bulanan |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Komisen ejen harian |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Komisen ejen bulanan |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Kadar faedah |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Dagangan buy dibatalkan |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Dagangan sell dibatalkan |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividen |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividen franked |
| `BMT5_DEAL_TAX` | 17 | Cukai |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tapis dagangan buy/sell
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Dagangan buy: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operasi baki: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`. Digunakan dalam `DealHistoryData` untuk menunjukkan sebab dagangan.

| Pemalar | Nilai | Keterangan |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Dagangan diletakkan secara manual |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Dagangan diletakkan dari mudah alih |
| `BMT5_DEAL_REASON_WEB` | 2 | Dagangan diletakkan dari web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Dagangan diletakkan oleh expert |
| `BMT5_DEAL_REASON_SL` | 4 | Dagangan diletakkan disebabkan Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Dagangan diletakkan disebabkan Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Dagangan diletakkan disebabkan Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Dagangan disebabkan rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Dagangan disebabkan margin variasi |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Dagangan disebabkan split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Dagangan disebabkan tindakan korporat |

**Penggunaan:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Semak sebab dagangan
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Dagangan Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Dagangan EA: {item.history_deal.ticket}")
```

---

## 🧩 Nota & Petua

* **Masa pelayan:** Parameter `from_dt` dan `to_dt` menggunakan masa pelayan, bukan UTC.
* **Penomboran halaman:** Gunakan `page_number` dan `items_per_page` untuk set data besar. Tetapkan `items_per_page=0` untuk mendapatkan semua hasil.
* **Jumlah bilangan:** Medan `arrayTotal` menunjukkan jumlah rekod merentas semua halaman.
* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap ralat gRPC sementara.
* **Sambungan diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` dahulu.
* **Keselamatan thread:** Selamat dipanggil serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. 
  Untuk kawalan eksplisit (cth., dalam senario streaming), hantar `id_=uuid4()` kepada konstruktor.
  
---

## 🔗 Contoh penggunaan

### 1) Dapatkan sejarah 7 hari terakhir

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

        print(f"Jumlah rekod: {data.arrayTotal}")
        print(f"Dikembalikan: {len(data.history_data)} rekod")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Dagangan #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Dapatkan sejarah dengan penomboran halaman

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Dapatkan semua rekod sejarah menggunakan penomboran halaman"""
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

        print(f"[OK] Halaman {page + 1}: {len(data.history_data)} rekod")

        all_records.extend(data.history_data)

        # Semak sama ada kita dapat semua rekod
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Jumlah rekod diperoleh: {len(all_records)}")
    return all_records

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Kira jumlah keuntungan untuk tempoh

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Kira jumlah keuntungan untuk tempoh masa"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Dapatkan semua
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Jumlah keuntungan ({from_dt.date()} hingga {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Penggunaan:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Dapatkan sejarah trading hari ini

```python
async def get_today_history(account: MT5Account):
    """Dapatkan semua dagangan dari hari ini"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nAktiviti trading hari ini:")
    print(f"Jumlah rekod: {data.arrayTotal}")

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

### 5) Eksport sejarah ke CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Eksport sejarah order ke fail CSV"""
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

    print(f"[OK] Dieksport {data.arrayTotal} rekod ke {filename}")

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Dapatkan dagangan menang vs kalah

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analisis dagangan menang vs kalah"""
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
    print(f"  Jumlah dagangan: {total_trades}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Keuntungan menang: ${total_win_profit:.2f}")
    print(f"  Kerugian kalah: ${total_loss_profit:.2f}")
    print(f"  Keuntungan bersih: ${result['net_profit']:+.2f}")

    return result

# Penggunaan:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Corak biasa

### Dapatkan sejarah untuk simbol tertentu

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Tapis sejarah mengikut simbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Kira keuntungan harian

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Kira keuntungan setiap hari"""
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

* [positions_history](./positions_history.md) - Dapatkan posisi tertutup sejarah
* [opened_orders](./opened_orders.md) - Dapatkan order yang kini terbuka
* [positions_total](./positions_total.md) - Dapatkan bilangan posisi terbuka
