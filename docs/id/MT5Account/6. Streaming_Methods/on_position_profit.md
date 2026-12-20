# Streaming Keuntungan/Kerugian Posisi Real-Time

> **Permintaan:** berlangganan pembaruan keuntungan/kerugian real-time untuk posisi terbuka.

**Informasi API:**

* **Python API:** `MT5Account.on_position_profit(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.SubscriptionService`
* **Definisi proto:** `OnPositionProfit` (didefinisikan di `mt5-term-api-subscriptions.proto`)

### RPC

* **Layanan:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Klien level rendah (dihasilkan):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Hanya hal yang penting

* **Apa ini.** Stream periodik dari pembaruan keuntungan/kerugian posisi.
* **Mengapa Anda membutuhkannya.** Memantau P&L, mengimplementasikan logika stop-loss, melacak performa akun.
* **Pembaruan periodik.** Pembaruan dikirim pada interval yang ditentukan (mis., setiap 500ms).

---

## 🎯 Tujuan

Gunakan untuk:

* Memantau keuntungan/kerugian real-time untuk posisi terbuka
* Mengimplementasikan logika stop-loss dan take-profit dinamis
* Melacak performa akun secara real-time
* Menyiapkan alert keuntungan/kerugian
* Membangun dashboard P&L real-time
* Mendeteksi perubahan posisi secara langsung

---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Berlangganan pembaruan keuntungan real-time untuk posisi terbuka.

        Yields:
            OnPositionProfitData: Data pembaruan keuntungan.
        """
```

**Pesan permintaan:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Input

| Parameter            | Tipe                           | Deskripsi                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval dalam milidetik untuk polling server |
| `ignore_empty`       | `bool`                         | Lewati frame tanpa perubahan (default: True)  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan streaming (opsional)  |

---

## ⬆️ Output - Async Generator

Mengembalikan async generator yang menghasilkan (yield) objek `OnPositionProfitData`.

**Field OnPositionProfitData:**

| Field                         | Tipe                                   | Deskripsi                            |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Tipe pembaruan                       |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Posisi yang baru dibuka              |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posisi dengan perubahan keuntungan   |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Posisi tertutup                      |
| `account_info`                | `OnEventAccountInfo`                   | Informasi akun saat ini              |
| `terminal_instance_guid_id`   | `str`                                  | Identifier instance terminal         |

**Field OnPositionProfitPositionInfo:**

| Field             | Tipe     | Deskripsi                                |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Indeks posisi dalam daftar               |
| `ticket`          | `uint64` | Nomor ticket posisi                      |
| `profit`          | `double` | Keuntungan/kerugian saat ini             |
| `position_symbol` | `string` | Simbol perdagangan                       |

**Field OnEventAccountInfo:**

| Field             | Tipe     | Deskripsi                                |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Saldo akun                               |
| `equity`          | `double` | Equity akun                              |
| `profit`          | `double` | Keuntungan total                         |
| `margin`          | `double` | Margin yang digunakan                    |
| `margin_free`     | `double` | Margin bebas                             |

**Enum tipe posisi (SUB_ENUM_POSITION_TYPE):**

| Nama                      | Nilai | Deskripsi                            |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Posisi Buy (long)                    |
| `SUB_POSITION_TYPE_SELL`  | 1     | Posisi Sell (short)                  |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Akses nilai enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode streaming `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_stream_with_reconnect`.
* **Async generator:** Metode ini mengembalikan async generator - gunakan `async for` untuk mengonsumsi data.
* **Interval polling:** Pilih interval sesuai kebutuhan Anda - interval lebih pendek = pembaruan lebih sering tetapi beban lebih tinggi.
* **Ignore empty:** Atur `ignore_empty=True` untuk melewati pembaruan ketika tidak ada perubahan (direkomendasikan).
* **Tiga daftar:** Setiap pembaruan berisi `new_positions`, `updated_positions`, dan `deleted_positions`.
* **Info akun:** Setiap pembaruan menyertakan saldo, equity, dan margin akun saat ini.
* **Manajemen resource:** Selalu batalkan stream setelah selesai untuk membebaskan resource.

---

## 🔗 Contoh Penggunaan

### 1) Memantau P&L semua posisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Poll setiap 500ms, lewati pembaruan kosong
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Posisi baru
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posisi diperbarui (keuntungan berubah)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posisi tertutup
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Posisi #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L akhir={pos.profit:.2f}")

            # Ringkasan akun
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Keuntungan={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Menghentikan stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard P&L total real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Lacak semua posisi
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Tambahkan posisi baru
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Perbarui posisi yang ada
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Hapus posisi tertutup
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Hitung total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Tampilkan dashboard
            print("\033[2J\033[H")  # Bersihkan layar
            print("=" * 60)
            print(f"DASHBOARD P&L REAL-TIME")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Bebas:    ${acc.free_margin:,.2f}")
                print(f"Keuntungan: ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosisi Terbuka: {len(positions)}")
            print(f"Total P&L: ${total_profit:,.2f}\n")

            # Tampilkan posisi individual
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nMenghentikan dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Auto stop-loss pada target keuntungan

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Periksa posisi yang diperbarui untuk target keuntungan
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Keuntungan tercapai untuk #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Tutup posisi
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Tutup semua
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Berhasil
                        print(f"[SUCCESS] Posisi #{pos.ticket} ditutup")
                    else:
                        print(f"[FAILED] Tidak dapat menutup #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nMenghentikan auto TP...")

    finally:
        await account.channel.close()

# Tutup posisi ketika mencapai keuntungan $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Proteksi batas kerugian

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Periksa kerugian berlebihan
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Batas kerugian terlampaui untuk #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Penutupan darurat
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Izinkan slippage lebih tinggi untuk keadaan darurat
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Posisi #{pos.ticket} ditutup")
                    else:
                        print(f"[FAILED] Tidak dapat menutup: {result.error.description}")

    except KeyboardInterrupt:
        print("\nMenghentikan proteksi kerugian...")

    finally:
        await account.channel.close()

# Tutup posisi ketika rugi lebih dari $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Pelacak statistik P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Penyimpanan statistik
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Tambahkan posisi baru
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Perbarui statistik
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Tandai posisi yang dihapus
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 70)
        print("LAPORAN STATISTIK P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "DITUTUP" if s.get('closed') else "TERBUKA"
            print(f"\nPosisi #{ticket} ({s['symbol']}) - {status}")
            print(f"  Keuntungan maks: ${s['max_profit']:>10,.2f}")
            print(f"  Kerugian maks:   ${s['max_loss']:>10,.2f}")
            print(f"  Pembaruan:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L akhir:       ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L saat ini:    ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Lacak statistik selama 5 menit
asyncio.run(track_pnl_stats(300))
```

### 6) Alert keuntungan total akun

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Periksa apakah target tercapai
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Keuntungan total akun: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Tampilkan progres
                progress = (total_profit / target) * 100
                print(f"\rKeuntungan: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% dari target)", end="")

    except KeyboardInterrupt:
        print("\nMenghentikan alert...")

    finally:
        await account.channel.close()

# Alert ketika keuntungan total mencapai $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Lihat juga

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Mendapatkan detail posisi lengkap (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Menutup posisi
* [OnSymbolTick](./on_symbol_tick.md) - Streaming pembaruan harga
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Mendapatkan info akun (snapshot)
