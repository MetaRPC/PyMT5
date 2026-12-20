# Strim Peristiwa Trading

> **Permintaan:** langgan semua peristiwa berkaitan trading: order, dagangan, posisi.

**Maklumat API:**

* **API Python:** `MT5Account.on_trade(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.SubscriptionService`
* **Takrif Proto:** `OnTrade` (ditakrifkan dalam `mt5-term-api-subscriptions.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.SubscriptionService`
* **Kaedah:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Klien peringkat rendah (dijana):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Melanggan semua peristiwa berkaitan trading: order, dagangan, posisi.

        Menghasilkan:
            OnTradeData: Data peristiwa trading.
        """
```

**Mesej permintaan:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Intipati

* **Apa itu.** Strim masa nyata semua aktiviti trading pada akaun.
* **Mengapa anda memerlukannya.** Pantau dagangan, kesan perubahan posisi, jejaki pelaksanaan order.
* **Dipacu peristiwa.** Kemaskini dicetuskan serta-merta apabila peristiwa trading berlaku.

---

## 🎯 Tujuan

Gunakannya untuk:

* Pantau semua aktiviti trading dalam masa nyata
* Kesan apabila posisi dibuka atau ditutup
* Jejaki kitaran hayat pending order
* Bina sistem pengelogan peristiwa trading
* Laksanakan notifikasi trading
* Segerakkan keadaan tempatan dengan MT5


---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Peristiwa untuk membatalkan penstriman (pilihan)          |

---

## ⬆️ Output - Penjana Tak Segerak

Mengembalikan penjana tak segerak yang menghasilkan objek `OnTradeData`.

**Medan OnTradeData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Jenis peristiwa                      |
| `event_data`                  | `OnTradeEventData`        | Maklumat peristiwa terperinci        |
| `account_info`                | `OnEventAccountInfo`      | Keadaan akaun semasa                 |
| `terminal_instance_guid_id`   | `str`                     | Pengecam instance terminal           |

**Medan OnTradeEventData (semua ialah repeated/senarai):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Pending order baharu dicipta         |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Pending order dialih keluar          |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Order dengan perubahan keadaan       |
| `new_positions`               | `repeated OnTradePositionInfo`    | Posisi baharu dibuka                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Posisi ditutup                       |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Posisi diubah suai                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Order sejarah baharu                 |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Order sejarah dialih keluar          |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Order sejarah dikemaskini          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Dagangan baharu dalam sejarah        |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Dagangan dialih keluar dari sejarah  |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Dagangan dikemaskini dalam sejarah  |

**Struktur dan penggunaan ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Jenis kumpulan peristiwa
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

**Enum jenis kumpulan peristiwa (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Digunakan dalam medan `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Peristiwa keuntungan order           |
| `OrderUpdate`  | 1     | Peristiwa kemaskini order            |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum yang digunakan dalam struktur bersarang:**

Enum berikut digunakan oleh jenis mesej bersarang dalam `OnTradeEventData`:

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum jenis posisi (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posisi beli                          |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posisi jual                          |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum sebab posisi (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisi dibuka dari terminal desktop  |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Posisi dibuka dari aplikasi mudah alih |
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

**Enum jenis order (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Order beli pasaran                   |
| `SUB_ORDER_TYPE_SELL`             | 1     | Order jual pasaran                   |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Pending order Buy Limit              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Pending order Sell Limit             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Pending order Buy Stop               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Pending order Sell Stop              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Pending order Buy Stop Limit         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Pending order Sell Stop Limit        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Tutup dengan posisi bertentangan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum keadaan order (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order disemak, tetapi belum diterima |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order diterima                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order dibatalkan oleh klien          |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order dilaksanakan sebahagian        |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order dilaksanakan sepenuhnya        |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order ditolak                        |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order tamat tempoh                   |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order sedang didaftarkan             |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order sedang diubah suai             |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order sedang dipadam                 |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum jenis dagangan (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Dagangan beli                        |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Dagangan jual                        |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operasi baki                         |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operasi kredit                       |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Caj tambahan                         |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Pembetulan                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Komisen                              |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum jenis masa order (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Sah sehingga dibatalkan              |
| `SUB_ORDER_TIME_DAY`           | 1     | Sah sehingga hari trading semasa     |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Sah sehingga tarikh ditentukan       |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Sah sehingga hari ditentukan         |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum jenis pengisian order (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Laksana atau batal (Fill or Kill)    |
| `SUB_ORDER_FILLING_IOC`      | 1     | Laksana segera atau batal (Immediate or Cancel) |
| `SUB_ORDER_FILLING_BOC`      | 2     | Daftar dalam buku atau batal (Book or Cancel) |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Kembalikan                           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum sebab order (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order dibuat dari terminal desktop   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order dibuat dari aplikasi mudah alih |
| `SUB_ORDER_REASON_WEB`       | 3     | Order dibuat dari terminal web       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order dibuat oleh Expert Advisor     |
| `SUB_ORDER_REASON_SL`        | 5     | Order dicetuskan oleh Stop Loss      |
| `SUB_ORDER_REASON_TP`        | 6     | Order dicetuskan oleh Take Profit    |
| `SUB_ORDER_REASON_SO`        | 7     | Order dicetuskan oleh Stop Out       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum jenis kemasukan dagangan (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Kemasukan ke pasaran                 |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Keluar dari pasaran                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Pembalikan posisi                    |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Tutup dengan posisi bertentangan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum sebab dagangan (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Dagangan dari terminal desktop       |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Dagangan dari aplikasi mudah alih    |
| `SUB_DEAL_REASON_WEB`                | 2     | Dagangan dari terminal web           |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Dagangan oleh Expert Advisor         |
| `SUB_DEAL_REASON_SL`                 | 4     | Dagangan disebabkan oleh Stop Loss   |
| `SUB_DEAL_REASON_TP`                 | 5     | Dagangan disebabkan oleh Take Profit |
| `SUB_DEAL_REASON_SO`                 | 6     | Dagangan disebabkan oleh Stop Out    |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Dagangan disebabkan oleh rollover    |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Dagangan disebabkan oleh margin variasi |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Dagangan disebabkan oleh pecahan     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Dagangan disebabkan oleh tindakan korporat |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OnTrade - Cara ia berfungsi](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah penstriman `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_stream_with_reconnect`.
* **Penjana tak segerak:** Kaedah mengembalikan penjana tak segerak - gunakan `async for` untuk menggunakan data.
* **Tiada parameter:** Strim ini melanggan SEMUA peristiwa trading secara automatik.
* **Menyeluruh:** Menjejaki order, posisi dan dagangan (kedua-dua aktif dan sejarah).
* **Dipacu peristiwa:** Kemaskini tiba serta-merta apabila peristiwa berlaku (bukan berkala).
* **Pelbagai senarai:** Setiap kemaskini mungkin mengandungi pelbagai jenis peristiwa serentak.
* **Pengurusan sumber:** Sentiasa batalkan strim apabila selesai untuk membebaskan sumber.

---

## 🔗 Contoh Penggunaan

### 1) Pantau semua peristiwa trading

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

            # Posisi baharu
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Posisi ditutup
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Posisi dikemaskini
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # Pending order baharu
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # Pending order yang dialih keluar
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # Maklumat akaun
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Baki: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Menghentikan monitor trading...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Pengelog peristiwa trading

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

            # Log posisi baharu
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] POSISI_BAHARU | Indeks: {pos.index}")

            # Log posisi ditutup
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POSISI_DITUTUP | Indeks: {pos.index}")

            # Log posisi dikemaskini
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POSISI_DIKEMASKINI | Indeks: {pos.index}")

            # Log pending order baharu
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_BAHARU | Indeks: {order.index}")

            # Log perubahan keadaan order
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] PERUBAHAN_KEADAAN_ORDER | Indeks: {order.index}")

            # Log dagangan baharu
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] DAGANGAN_BAHARU | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Jumlah peristiwa direkod: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nMenghentikan pengelog. Jumlah peristiwa: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Penjejak posisi dibuka/ditutup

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

            # Jejaki posisi baharu
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Posisi #{pos.index}")
                print(f"   Aktif: {len(active_positions)}, "
                      f"Jumlah dibuka: {total_opened}")

            # Jejaki posisi ditutup
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Posisi #{pos.index}")
                print(f"   Aktif: {len(active_positions)}, "
                      f"Jumlah ditutup: {total_closed}")

            # Tunjukkan keadaan semasa
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Keadaan semasa:")
                print(f"   Posisi aktif: {len(active_positions)}")
                print(f"   Jumlah dibuka: {total_opened}")
                print(f"   Jumlah ditutup: {total_closed}")
                print(f"   Kadar menang: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nMenghentikan penjejak...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Notifikasi trading masa nyata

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

            # Notifikasi apabila posisi baharu
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} posisi baharu dibuka")

                if trade_data.account_info:
                    print(f"   Baki semasa: ${trade_data.account_info.balance:.2f}")
                    print(f"   Equity semasa: ${trade_data.account_info.equity:.2f}")

            # Notifikasi apabila posisi ditutup
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} posisi ditutup")

                if trade_data.account_info:
                    print(f"   Baki semasa: ${trade_data.account_info.balance:.2f}")
                    print(f"   Jumlah keuntungan: ${trade_data.account_info.profit:.2f}")

            # Notifikasi apabila pending order
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} pending order dicipta")

            # Notifikasi apabila pelaksanaan order
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} pending order dilaksana/dibatalkan")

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
        print(f"Posisi diubah suai:   {stats['positions_modified']:>6,}")
        print(f"Order dicipta:        {stats['orders_created']:>6,}")
        print(f"Order dialih keluar:  {stats['orders_removed']:>6,}")
        print(f"Dagangan dilaksana:   {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Kumpul statistik selama 5 minit
asyncio.run(collect_trade_statistics(300))
```

### 6) Penyegerak trading masa nyata

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> data posisi
        self.orders = {}     # index -> data order

    async def sync_trades(self, account):
        """Segerakkan keadaan tempatan dengan akaun MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Segerakkan posisi
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Posisi ditambah #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Posisi dialih keluar #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Kemas kini data posisi
                    print(f"[SYNC] Posisi dikemaskini #{pos.index}")

            # Segerakkan order
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Order ditambah #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Order dialih keluar #{order.index}")

            # Tunjukkan keadaan semasa
            print(f"\n[STATE] Keadaan tempatan: {len(self.positions)} posisi, "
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
        print("\nMenghentikan penyegerak...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [OnTradeTransaction](./on_trade_transaction.md) - Peristiwa transaksi yang lebih terperinci
* [OnPositionProfit](./on_position_profit.md) - Strim kemaskini keuntungan posisi
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan syot kilat posisi semasa
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Dapatkan order sejarah
