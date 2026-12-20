# Streaming Event Transaksi Trade

> **Permintaan:** berlangganan ke event transaksi trading real-time (jejak audit yang detail).

**Informasi API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.SubscriptionService`
* **Definisi Proto:** `OnTradeTransaction` (didefinisikan di `mt5-term-api-subscriptions.proto`)

### RPC

* **Layanan:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Klien tingkat rendah (dihasilkan):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Berlangganan ke event transaksi trading real-time.

        Yields:
            OnTradeTransactionData: Data transaksi trading.
        """
```

**Pesan permintaan:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Yang penting saja

* **Apa itu.** Stream real-time dari event transaksi trading yang detail (paling komprehensif).
* **Mengapa Anda membutuhkannya.** Jejak audit lengkap, pencatatan transaksi yang detail, verifikasi trade.
* **Berbasis event.** Pembaruan dipicu segera pada setiap event transaksi.

---

## 🎯 Tujuan

Gunakan untuk:

* Membangun log audit trade yang lengkap
* Melacak siklus hidup transaksi yang detail
* Memantau perubahan state order secara detail
* Memverifikasi eksekusi trade
* Men-debug operasi trading
* Mengimplementasikan logika berbasis transaksi
* Membuat jurnal trade yang detail

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan streaming (opsional)  |

---

## ⬆️ Output - Generator Async

Mengembalikan generator async yang menghasilkan objek `OnTradeTransactionData`.

**Field OnTradeTransactionData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipe transaksi                       |
| `trade_transaction`           | `MqlTradeTransaction`     | Informasi transaksi yang detail      |
| `trade_request`               | `MqlTradeRequest`         | Permintaan trade asli                |
| `trade_result`                | `MqlTradeResult`          | Hasil eksekusi trade                 |
| `account_info`                | `OnEventAccountInfo`      | State akun saat ini                  |
| `terminal_instance_guid_id`   | `str`                     | Identifier instance terminal         |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum tipe Deal (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Deal Buy                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Deal Sell                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operasi saldo                        |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operasi kredit                       |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Biaya tambahan                       |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Koreksi                              |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Komisi                               |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Komisi harian                        |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Komisi bulanan                       |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Komisi agen harian                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Komisi agen bulanan                  |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Suku bunga                           |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Deal Buy yang dibatalkan             |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Deal Sell yang dibatalkan            |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum entry Deal (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Masuk ke posisi                      |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Keluar dari posisi                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Membalik posisi                      |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum alasan Deal (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Deal ditempatkan dari terminal desktop |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Deal ditempatkan dari aplikasi mobile |
| `SUB_DEAL_REASON_WEB`                 | 2     | Deal ditempatkan dari terminal web   |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Deal ditempatkan oleh Expert Advisor |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal karena aktivasi Stop Loss       |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal karena aktivasi Take Profit     |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal karena Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal karena rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal karena margin variasi           |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal karena split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal karena aksi korporasi           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisi dari terminal desktop         |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Posisi dari aplikasi mobile          |
| `SUB_POSITION_REASON_WEB`      | 3     | Posisi dari terminal web             |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Posisi dari Expert Advisor           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Field MqlTradeTransaction (daftar sebagian):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Nomor ticket Deal                        |
| `order_ticket`             | `uint64` | Nomor ticket order                       |
| `symbol`                   | `string` | Simbol trading                           |
| `type`                     | `enum`   | Tipe transaksi                           |
| `order_type`               | `enum`   | Tipe order (market, limit, stop, dll.)   |
| `order_state`              | `enum`   | State order (started, placed, dll.)      |
| `deal_type`                | `enum`   | Tipe Deal (buy, sell)                    |
| `order_time_type`          | `enum`   | Tipe waktu order (GTC, DAY, dll.)        |
| `price`                    | `double` | Harga                                    |
| `price_stop_loss`          | `double` | Harga stop loss                          |
| `price_take_profit`        | `double` | Harga take profit                        |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Ticket posisi                            |

**Field MqlTradeRequest:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Tipe operasi trade                       |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Ticket order                             |
| `symbol`      | `string` | Simbol trading                           |
| `volume`      | `double` | Volume yang diminta                      |
| `price`       | `double` | Harga                                    |

**Field MqlTradeResult:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Kode return internal                     |
| `trade_return_code`            | `uint32` | Kode return operasi                      |
| `deal_ticket`                  | `uint64` | Ticket Deal                              |
| `order_ticket`                 | `uint64` | Ticket order                             |
| `deal_volume`                  | `double` | Volume Deal                              |
| `deal_price`                   | `double` | Harga Deal                               |
| `current_bid`                  | `double` | Harga Bid saat ini                       |
| `current_ask`                  | `double` | Harga Ask saat ini                       |
| `broker_comment_to_operation`  | `string` | Komentar broker                          |
| `terminal_dispatch_request_id` | `uint32` | ID permintaan terminal                   |
| `return_code_external`         | `int32`  | Kode return eksternal (broker)           |

---


## 📚 Tutorial

Untuk penjelasan baris demi baris yang detail beserta contoh, lihat:
**[OnTradeTransaction - Cara kerjanya](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua metode streaming `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan penyambungan ulang otomatis melalui `execute_stream_with_reconnect`.
* **Generator async:** Metode mengembalikan generator async - gunakan `async for` untuk mengonsumsi data.
* **Paling detail:** Ini adalah stream transaksi paling komprehensif - mencakup data permintaan/hasil lengkap.
* **Tanpa parameter:** Berlangganan ke SEMUA transaksi trading secara otomatis.
* **Berbasis event:** Pembaruan tiba segera saat transaksi terjadi (bukan periodik).
* **Siklus hidup lengkap:** Melacak penempatan, modifikasi, eksekusi, dan pembatalan order.
* **Termasuk kegagalan:** Menerima event untuk transaksi yang berhasil maupun yang gagal.
* **Intensif resource:** Stream paling detail - gunakan `on_trade` jika Anda tidak membutuhkan detail setingkat ini.

---

## 🔗 Contoh penggunaan

### 1) Monitor transaksi dasar

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[EVENT TRANSAKSI]")
            print(f"   Tipe: {tx.type}")
            print(f"   Simbol: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Posisi: #{tx.position_ticket}")
            print(f"   Harga: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   State order: {tx.order_state}")

            # Tampilkan permintaan jika tersedia
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Permintaan:")
                print(f"     Simbol: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Harga: {req.price}")

            # Tampilkan hasil jika tersedia
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Hasil:")
                print(f"     Kode return: {res.trade_return_code}")
                print(f"     Komentar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nMenghentikan monitor transaksi...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Log audit transaksi lengkap

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Tulis ke log audit
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transaksi dicatat: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nMenghentikan log audit...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Pelacak siklus hidup order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list state

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Lacak perubahan state order
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Tipe: {state['type']}, "
                          f"Harga: {state['price']}")

    except KeyboardInterrupt:
        print("\nMenghentikan pelacak siklus hidup...")
        print(f"\nMelacak {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor transaksi gagal

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Periksa transaksi yang gagal
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Bukan DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[TRANSAKSI GAGAL #{failed_count}]")
                print(f"   Kode return: {res.trade_return_code}")
                print(f"   Komentar: {res.broker_comment_to_operation}")
                print(f"   Simbol: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Volume yang diminta: {tx.volume}")
                print(f"   Harga: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Permintaan asli:")
                    print(f"     Action: {req.action}")
                    print(f"     Simbol: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nMenghentikan monitor. Total gagal: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Pengumpul statistik transaksi

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Periksa sukses/gagal
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 70)
        print("LAPORAN STATISTIK TRANSAKSI")
        print("=" * 70)
        print(f"Total transaksi:     {stats['total_transactions']:>6,}")
        print(f"Sukses:              {stats['successful']:>6,}")
        print(f"Gagal:               {stats['failed']:>6,}")

        print("\nBerdasarkan Tipe:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tipe {tx_type}: {count:>6,}")

        print("\nBerdasarkan State:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nBerdasarkan Simbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Kumpulkan statistik selama 5 menit
asyncio.run(collect_transaction_stats(300))
```

### 6) Jurnal trade real-time

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Buat entri jurnal
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Tambahkan info hasil jika tersedia
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Tambahkan saldo akun
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Tampilkan entri
            print(f"\n{'=' * 70}")
            print(f"ENTRI JURNAL #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Waktu:      {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Simbol:     {entry['symbol']}")
            print(f"Tipe:       {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Posisi:     #{entry['position_ticket']}")
            print(f"Harga:      {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Simpan jurnal secara berkala
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} entri ke jurnal")

    except KeyboardInterrupt:
        print(f"\n\nMenghentikan jurnal. Total entri: {len(journal_entries)}")

        # Ekspor jurnal
        with open('trade_journal.txt', 'w') as f:
            f.write("JURNAL TRADING\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entri #{i}\n")
                f.write(f"  Waktu: {entry['timestamp']}\n")
                f.write(f"  Simbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Harga: {entry['price']}\n")
                f.write("\n")

        print(f"Jurnal diekspor ke trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Lihat juga

* [OnTrade](./on_trade.md) - Stream event trade yang lebih sederhana (kurang detail)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Kirim order trade
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verifikasi order sebelum mengirim
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Dapatkan order historis
