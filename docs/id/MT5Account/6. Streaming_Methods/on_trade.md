# Streaming Event Trade

> **Permintaan:** berlangganan ke semua event terkait trading: order, Deal, posisi.

**Informasi API:**

* **Python API:** `MT5Account.on_trade(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.SubscriptionService`
* **Definisi Proto:** `OnTrade` (didefinisikan di `mt5-term-api-subscriptions.proto`)

### RPC

* **Layanan:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Klien tingkat rendah (dihasilkan):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Berlangganan ke semua event terkait trading: order, Deal, posisi.

        Yields:
            OnTradeData: Data event trading.
        """
```

**Pesan permintaan:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Yang penting saja

* **Apa itu.** Stream real-time dari semua aktivitas trading pada akun.
* **Mengapa Anda membutuhkannya.** Memantau trade, mendeteksi perubahan posisi, melacak eksekusi order.
* **Berbasis event.** Pembaruan dipicu segera saat event trading terjadi.

---

## 🎯 Tujuan

Gunakan untuk:

* Memantau semua aktivitas trading secara real-time
* Mendeteksi kapan posisi dibuka atau ditutup
* Melacak siklus hidup order tertunda
* Membangun sistem pencatatan event trading
* Mengimplementasikan notifikasi trading
* Menyinkronkan state lokal dengan MT5


---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan streaming (opsional)  |

---

## ⬆️ Output - Generator Async

Mengembalikan generator async yang menghasilkan objek `OnTradeData`.

**Field OnTradeData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipe event                           |
| `event_data`                  | `OnTradeEventData`        | Informasi event yang detail          |
| `account_info`                | `OnEventAccountInfo`      | State akun saat ini                  |
| `terminal_instance_guid_id`   | `str`                     | Identifier instance terminal         |

**Field OnTradeEventData (semuanya repeated/list):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Order tertunda baru yang dibuat      |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Order tertunda yang dihapus          |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Order dengan perubahan state         |
| `new_positions`               | `repeated OnTradePositionInfo`    | Posisi baru yang dibuka              |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Posisi yang ditutup                  |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Posisi yang dimodifikasi             |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Order historis baru                  |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Order historis yang dihapus          |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Order historis yang diperbarui     |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Deal baru dalam riwayat              |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Deal yang dihapus dari riwayat       |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Deal yang diperbarui dalam riwayat  |

**Penggunaan Structure dan ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Tipe grup event
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Menggunakan: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Menggunakan: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Menggunakan: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Menggunakan: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Menggunakan: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Menggunakan: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Menggunakan: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Menggunakan: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum tipe grup event (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Digunakan dalam field `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Event keuntungan order               |
| `OrderUpdate`  | 1     | Event pembaruan order                |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum yang digunakan dalam struktur bersarang:**

Enum berikut digunakan oleh tipe pesan bersarang di dalam `OnTradeEventData`:

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum tipe posisi (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posisi Buy                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posisi Sell                          |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum alasan posisi (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisi dibuka dari terminal desktop  |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Posisi dibuka dari aplikasi mobile   |
| `SUB_POSITION_REASON_WEB`      | 2     | Posisi dibuka dari terminal web      |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Posisi dibuka oleh Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | Posisi ditutup oleh Stop Loss        |
| `SUB_POSITION_REASON_TP`       | 5     | Posisi ditutup oleh Take Profit      |
| `SUB_POSITION_REASON_SO`       | 6     | Posisi ditutup oleh Stop Out         |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum tipe order (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Order Buy market                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Order Sell market                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Order tertunda Buy Limit             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Order tertunda Sell Limit            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Order tertunda Buy Stop              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Order tertunda Sell Stop             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Order tertunda Buy Stop Limit        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Order tertunda Sell Stop Limit       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum state order (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order diperiksa, tetapi belum diterima |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order diterima                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order dibatalkan oleh klien          |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order dieksekusi sebagian            |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order dieksekusi penuh               |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order ditolak                        |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order kedaluwarsa                    |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order sedang didaftarkan             |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order sedang dimodifikasi            |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order sedang dihapus                 |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum tipe Deal (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Deal Buy                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Deal Sell                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operasi saldo                        |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operasi kredit                       |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Biaya tambahan                       |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Koreksi                              |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Komisi                               |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum tipe waktu order (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Berlaku hingga dibatalkan            |
| `SUB_ORDER_TIME_DAY`           | 1     | Berlaku hingga akhir hari trading saat ini |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Berlaku hingga tanggal yang ditentukan |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Berlaku hingga hari yang ditentukan  |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum tipe filling order (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum alasan order (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order ditempatkan dari terminal desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order ditempatkan dari aplikasi mobile |
| `SUB_ORDER_REASON_WEB`       | 3     | Order ditempatkan dari terminal web  |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order ditempatkan oleh Expert Advisor |
| `SUB_ORDER_REASON_SL`        | 5     | Order dipicu oleh Stop Loss          |
| `SUB_ORDER_REASON_TP`        | 6     | Order dipicu oleh Take Profit        |
| `SUB_ORDER_REASON_SO`        | 7     | Order dipicu oleh Stop Out           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum tipe entry Deal (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Masuk ke market                      |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Keluar dari market                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Membalik posisi                      |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum alasan Deal (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal dari terminal desktop           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal dari aplikasi mobile            |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal dari terminal web               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal oleh Expert Advisor             |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal oleh Stop Loss                  |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal oleh Take Profit                |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal oleh Stop Out                   |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal oleh rollover                   |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal oleh margin variasi             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal oleh split                      |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal oleh aksi korporasi             |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Untuk penjelasan baris demi baris yang detail beserta contoh, lihat:
**[OnTrade - Cara kerjanya](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua metode streaming `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan penyambungan ulang otomatis melalui `execute_stream_with_reconnect`.
* **Generator async:** Metode mengembalikan generator async - gunakan `async for` untuk mengonsumsi data.
* **Tanpa parameter:** Stream ini berlangganan ke SEMUA event trading secara otomatis.
* **Komprehensif:** Melacak order, posisi, dan Deal (baik aktif maupun historis).
* **Berbasis event:** Pembaruan tiba segera saat event terjadi (bukan periodik).
* **Banyak list:** Setiap pembaruan dapat berisi beberapa tipe event sekaligus.
* **Manajemen resource:** Selalu batalkan stream saat selesai untuk membebaskan resource.

---

## 🔗 Contoh penggunaan

### 1) Memantau semua event trading

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Posisi baru
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[POSISI BARU] #{pos.index}")

            # Posisi yang ditutup
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[POSISI DITUTUP] #{pos.index}")

            # Posisi yang diperbarui
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[POSISI DIPERBARUI] #{pos.index}")

            # Order tertunda baru
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[ORDER BARU] #{order.index}")

            # Order tertunda yang dihapus
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ORDER DIHAPUS] #{order.index}")

            # Info akun
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[AKUN] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Menghentikan monitor trading...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger event trading

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Catat posisi baru
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Indeks: {pos.index}")

            # Catat posisi yang ditutup
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Indeks: {pos.index}")

            # Catat posisi yang diperbarui
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Indeks: {pos.index}")

            # Catat order tertunda baru
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Indeks: {order.index}")

            # Catat perubahan state order
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Indeks: {order.index}")

            # Catat Deal baru
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total event yang dicatat: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nMenghentikan logger. Total event: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Pelacak posisi dibuka/ditutup

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Lacak posisi baru
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Posisi #{pos.index}")
                print(f"   Aktif: {len(active_positions)}, "
                      f"Total dibuka: {total_opened}")

            # Lacak posisi yang ditutup
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Posisi #{pos.index}")
                print(f"   Aktif: {len(active_positions)}, "
                      f"Total ditutup: {total_closed}")

            # Tampilkan state saat ini
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] State saat ini:")
                print(f"   Posisi aktif: {len(active_positions)}")
                print(f"   Total dibuka: {total_opened}")
                print(f"   Total ditutup: {total_closed}")
                print(f"   Tingkat kemenangan: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nMenghentikan pelacak...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Notifikasi trading real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Beri tahu saat posisi baru
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} posisi baru dibuka")

                if trade_data.account_info:
                    print(f"   Saldo saat ini: ${trade_data.account_info.balance:.2f}")
                    print(f"   Equity saat ini: ${trade_data.account_info.equity:.2f}")

            # Beri tahu saat posisi ditutup
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} posisi ditutup")

                if trade_data.account_info:
                    print(f"   Saldo saat ini: ${trade_data.account_info.balance:.2f}")
                    print(f"   Total keuntungan: ${trade_data.account_info.profit:.2f}")

            # Beri tahu saat order tertunda
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} order tertunda dibuat")

            # Beri tahu saat eksekusi order
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} order tertunda dieksekusi/dibatalkan")

    except KeyboardInterrupt:
        print("\nMenghentikan notifikasi...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Pengumpul statistik trading

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Cetak statistik akhir
        print("\n" + "=" * 60)
        print("LAPORAN STATISTIK TRADING")
        print("=" * 60)
        print(f"Posisi dibuka:        {stats['positions_opened']:>6,}")
        print(f"Posisi ditutup:       {stats['positions_closed']:>6,}")
        print(f"Posisi dimodifikasi:  {stats['positions_modified']:>6,}")
        print(f"Order dibuat:         {stats['orders_created']:>6,}")
        print(f"Order dihapus:        {stats['orders_removed']:>6,}")
        print(f"Deal dieksekusi:      {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Kumpulkan statistik selama 5 menit
asyncio.run(collect_trade_statistics(300))
```

### 6) Sinkronizer trading real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> data posisi
        self.orders = {}     # index -> data order

    async def sync_trades(self, account):
        """Menyinkronkan state lokal dengan akun MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sinkronkan posisi
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Posisi ditambahkan #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Posisi dihapus #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Perbarui data posisi
                    print(f"[SYNC] Posisi diperbarui #{pos.index}")

            # Sinkronkan order
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Order ditambahkan #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Order dihapus #{order.index}")

            # Tampilkan state saat ini
            print(f"\n[STATE] State lokal: {len(self.positions)} posisi, "
                  f"{len(self.orders)} order\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nMenghentikan sinkronizer...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [OnTradeTransaction](./on_trade_transaction.md) - Event transaksi yang lebih detail
* [OnPositionProfit](./on_position_profit.md) - Streaming pembaruan keuntungan posisi
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan snapshot posisi saat ini
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Dapatkan order historis
