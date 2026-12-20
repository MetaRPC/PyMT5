# Panduan Streaming gRPC dan Pengelolaan Langganan

> **Panduan lengkap** untuk bekerja dengan langganan real-time di PyMT5

Dokumen ini mencakup:

- ✅ **Cara berlangganan dengan benar** ke stream data pasar
- ✅ **Cara menghentikan langganan** tanpa kebocoran resource
- ✅ **Pola umum** dari sederhana hingga lanjutan
- ✅ **Arsitektur** dan mekanisme keamanan bawaan
- ✅ **Pemecahan masalah** dan praktik terbaik

---

## Daftar Isi

1. [Memulai Cepat - Langganan Sederhana](#quick-start-simple-subscription)
2. [Metode Streaming yang Tersedia](#available-streaming-methods)
3. [Pola Lengkap (Sederhana → Lanjutan)](#complete-patterns-simple-advanced)
4. [Masalah: Mengapa Stream Perlu Dikelola](#problem-why-streams-need-management)
5. [Solusi dan Praktik Terbaik](#solutions-and-best-practices)
6. [Contoh Lanjutan dengan Enum](#advanced-examples-with-enums)
7. [Beberapa Stream Bersamaan](#multiple-concurrent-streams)
8. [Arsitektur dan Keamanan](#architecture-notes)
9. [Pemecahan Masalah](#troubleshooting-and-async-task-leaks)

---

## Memulai Cepat - Langganan Sederhana

### 1️⃣ Pola Paling Sederhana (Auto-timeout)

**Gunakan asyncio.wait_for** - berhenti otomatis setelah waktu habis:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Siapkan koneksi
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream selama 10 detik - berhenti otomatis!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream selesai")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(main())
```

**Kapan digunakan:** Contoh cepat, pengujian, sesi pemantauan singkat

---

### 2️⃣ Pola Kontrol Manual

**Untuk kontrol penuh** - Anda yang memutuskan kapan berhenti:

```python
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

    # ✅ Buat cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

    # Mulai pemantauan di latar belakang
    monitor_task = asyncio.create_task(monitor_prices())

    # ... lakukan pekerjaan lain ...

    # Berhenti saat diperlukan
    await asyncio.sleep(5)
    cancel_event.set()  # Beri sinyal stream untuk berhenti
    await asyncio.sleep(0.5)  # Beri waktu stream untuk cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(main())
```

**Kapan digunakan:** Pemantauan jangka panjang, layanan latar belakang, aplikasi produksi

---

## Metode Streaming yang Tersedia

### MT5Account (Stream Tingkat Rendah)

Semua metode streaming mengembalikan **async generator** yang menghasilkan objek data.

| Metode | Deskripsi | Mengembalikan (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Tick harga real-time untuk simbol | `OnSymbolTickData` |
| `on_trade()` | Event trade (order dieksekusi, dimodifikasi, dll.) | `OnTradeData` |
| `on_position_profit()` | Pembaruan P&L posisi | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Ticket order/posisi | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Event transaksi trade tingkat rendah | `OnTradeTransactionData` |

**Semua mendukung parameter `cancellation_event` untuk penghentian yang mulus!**

**Dokumentasi:**

- [Ikhtisar Metode Streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Contoh:**

- `examples/1_lowlevel/03_streaming_methods.py` - Contoh streaming tingkat rendah

- `examples/2_service/05_service_streaming.py` - Contoh streaming tingkat menengah

---

## Pola Lengkap (Sederhana → Lanjutan)

### Pola 1: Contoh Cepat (5-10 detik)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Auto-timeout - sempurna untuk pengujian
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(quick_stream_example())
# Berhenti setelah 5 tick atau 10 detik secara otomatis ✅
```

---

### Pola 2: Streaming Dibatasi Event

```python
async def event_limited_streaming():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Event maksimum ({max_events}) tercapai - berhenti")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Tunggu cleanup yang mulus
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(event_limited_streaming())
```

---

### Pola 3: Berhenti Berbasis Kondisi

```python
async def condition_based_stop():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    try:
        # ✅ Berhenti saat kondisi tertentu terpenuhi
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

            # Berhenti jika harga melewati ambang batas
            if tick.bid > 1.10000:
                print("Harga target tercapai!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(condition_based_stop())
```

---

### Pola 4: Layanan Latar Belakang dengan Kontrol Manual

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Mulai pemantauan di latar belakang"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Loop pemantauan internal"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Proses setiap tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Logika Anda di sini...

    async def stop(self):
        """Hentikan pemantauan secara mulus"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Beri waktu untuk cleanup
            await self.task

# Penggunaan:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Memantau... Tekan Ctrl+C untuk berhenti")
    await asyncio.sleep(30)  # Pantau selama 30 detik

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(main())
```

---

## Masalah: Mengapa Stream Perlu Dikelola

Saat bekerja dengan streaming gRPC di PyMT5, memahami siklus hidup stream sangat penting:

**Langganan stream** (`on_symbol_tick`, `on_trade`, dll.) adalah **async task aktif dengan koneksi jaringan** yang terus berjalan sampai dihentikan secara eksplisit.

---

## Penjelasan Masalah

### Apa yang Terjadi Tanpa Cleanup yang Benar

```python
# ❌ BURUK: Stream terus berjalan selamanya
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ MASALAH: Stream masih berjalan di latar belakang!
                   # ❌ MASALAH: koneksi gRPC tidak ditutup!

    # ❌ Stream terus mengonsumsi resource
    # ❌ Koneksi jaringan tetap terbuka
    # ❌ Memori menumpuk secara bertahap
```

**Hasil:**

- Async task latar belakang terus mengonsumsi resource
- Terminal MT5 terus mengirim pembaruan
- **Kebocoran async task** - task menumpuk di event loop
- Koneksi jaringan tetap terbuka
- Beberapa stream yang ditinggalkan = **kebocoran resource yang serius**

---

## Solusi dan Praktik Terbaik

## Solusi 1: Selalu Gunakan cancellation_event ✅

### Pola 1: Buat cancellation_event lebih awal

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITIS: Buat cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Berikan ke stream
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ BENAR: Beri sinyal untuk berhenti
                break

    finally:
        # ✅ KRITIS: Beri waktu stream untuk cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(proper_cancellation())
```

### Pola 2: Timeout dengan asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Harga: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Berhenti otomatis setelah 30 detik
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream mencapai timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(timeout_pattern())
```

---

## Solusi 2: Selalu Cleanup di Blok finally ✅

**KRITIS:** Selalu disconnect dan tunggu cleanup stream

### ✅ BENAR - Cleanup yang Benar

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Proses data...
            pass

    finally:
        # ✅ KRITIS: Urutan cleanup yang benar
        # Langkah 1: Beri sinyal semua stream untuk berhenti
        cancel_event.set()

        # Langkah 2: Tunggu cleanup yang mulus (0.5-1.0 detik)
        await asyncio.sleep(0.5)

        # Langkah 3: Tutup channel gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(proper_cleanup())
```

---

## Kesalahan Streaming Umum

### ❌ Kesalahan 1: Tanpa Cancellation Event

```python
# ❌ SALAH: Tidak ada cara menghentikan stream dengan mulus
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Jika Anda ingin berhenti - ANDA TIDAK BISA berhenti dengan mulus!
```

**Perbaikan:**
```python
# ✅ BENAR: Bisa berhenti dengan mulus kapan saja
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Sekarang bisa memanggil cancel_event.set() untuk berhenti
```

---

### ❌ Kesalahan 2: Break Tanpa Cleanup

```python
# ❌ SALAH: Break tidak membersihkan resource
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream masih berjalan!

    # ❌ Tanpa cleanup - resource bocor!
```

**Perbaikan:**
```python
# ✅ BENAR: Cleanup yang benar di finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Waktu cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")
```

---

### ❌ Kesalahan 3: Tanpa Disconnect

```python
# ❌ SALAH: Channel tidak pernah ditutup
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Proses...
        pass

    # ❌ Lupa disconnect - koneksi bocor!
```

**Perbaikan:**
```python
# ✅ BENAR: Selalu disconnect di finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Proses...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITIS: menutup channel gRPC
```

---

## Contoh Lanjutan dengan Enum

### Contoh 1: Filter Event Trade berdasarkan Tipe

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Pantau event trade dan filter berdasarkan tipe menggunakan enum protobuf.
    Menunjukkan cara bekerja dengan SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Menggunakan enum protobuf untuk filtering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Memantau transaksi trade (difilter berdasarkan tipe)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filter berdasarkan tipe transaksi menggunakan enum
                if tx.type == ORDER_ADD:
                    print(f"[ORDER BARU] Ticket={tx.order_ticket}, Simbol={tx.symbol}, "
                          f"Harga={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DIHAPUS] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[DEAL BARU] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Simbol={tx.symbol}, Harga={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(filter_trade_events())
```

---

### Contoh 2: Urutkan dan Filter Posisi berdasarkan Keuntungan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Pantau keuntungan posisi dan urutkan berdasarkan P&L.
    Menunjukkan pemrosesan data lanjutan dengan streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Memantau posisi (diurutkan berdasarkan keuntungan)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Kumpulkan semua posisi yang diperbarui
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Urutkan berdasarkan keuntungan (menurun - yang untung dulu)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[PEMBARUAN] Total posisi: {len(positions_sorted)}")
            print(f"{'Simbol':<10} {'Ticket':<10} {'Keuntungan':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Tampilkan 5 teratas yang untung dan 5 teratas yang rugi
            for pos in positions_sorted[:5]:  # 5 teratas yang untung
                status = "✅ UNTUNG" if pos.profit > 0 else "❌ RUGI"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... posisi tengah dihilangkan ...")

            for pos in positions_sorted[-5:]:  # 5 teratas yang rugi
                status = "✅ UNTUNG" if pos.profit > 0 else "❌ RUGI"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Hitung statistik
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Untung: {winners} | Rugi: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Contoh 3: Filter Order berdasarkan State dan Tipe

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Pantau event trade dan filter order berdasarkan state dan tipe.
    Menunjukkan filtering kompleks menggunakan beberapa enum.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definisikan nilai enum untuk filtering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Memantau order tertunda (difilter berdasarkan state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Proses order baru - filter hanya order limit tertunda
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[PENDING BARU] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Proses order yang berubah state - tampilkan hanya yang terisi atau dibatalkan
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[TERISI] Order #{current.ticket} terisi: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[DIBATALKAN] Order #{current.ticket} dibatalkan: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Contoh 4: Agregasi Tick Multi-Simbol dengan Pengurutan

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agregasikan tick dari beberapa simbol dan urutkan berdasarkan spread.
    Menunjukkan pemrosesan data lanjutan dengan beberapa simbol.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Lacak tick terakhir untuk setiap simbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Memantau {len(symbols)} simbol, mengurutkan berdasarkan spread...")
        print("-" * 80)

        update_interval = 5  # Cetak hasil terurut setiap 5 tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Perbarui tick terakhir untuk simbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Setiap N tick, tampilkan ringkasan terurut
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Ringkasan Tick (diurutkan berdasarkan spread):")
                print("-" * 80)
                print(f"{'Peringkat':<6} {'Simbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Hitung spread dan urutkan
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Urutkan berdasarkan spread (menaik - yang tersempit dulu)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Tampilkan hasil terurut
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Untuk pair 4-digit
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total tick diterima: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Beberapa Stream Bersamaan

### Contoh: Jalankan Beberapa Stream Secara Bersamaan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Jalankan beberapa metode streaming secara bersamaan.
    Menunjukkan pengelolaan beberapa stream yang benar.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Satu cancellation event untuk SEMUA stream
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Pantau data tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Pantau event trade"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Event diterima: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Pantau keuntungan posisi"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[KEUNTUNGAN] {total_positions} posisi diperbarui")
        except Exception as e:
            print(f"[KEUNTUNGAN ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-stop setelah durasi"""
        await asyncio.sleep(duration)
        print(f"\n[BERHENTI] Auto-stop setelah {duration} detik...")
        cancel_event.set()

    try:
        print("Memulai beberapa stream bersamaan...")
        print("-" * 60)

        # ✅ Jalankan semua stream secara bersamaan
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Hentikan semua setelah 30 detik
        )

    finally:
        # ✅ Pastikan cancellation event diset
        cancel_event.set()

        # ✅ Tunggu semua stream untuk cleanup
        await asyncio.sleep(0.5)

        # ✅ Disconnect (menutup channel)
        try:
            await account.disconnect()
            print("[SELESAI] Semua stream berhenti dengan mulus")
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Catatan Arsitektur

### Cara Kerja Streaming Python di MT5Account

**🔑 Pemahaman Kritis:**

**SEMUA metode streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) secara internal menggunakan **mekanisme tersembunyi yang sama**: `execute_stream_with_reconnect`.

Inilah alasannya:
- Perilaku while loop berlaku untuk **SEMUA** operasi streaming
- Mekanisme `cancellation_event` diperlukan untuk **SEMUA** metode streaming
- Aturan cleanup resource **identik** untuk semua operasi streaming

**Pengguna tidak melihat ini secara langsung** - saat Anda memanggil `account.on_symbol_tick()`, secara internal ia memanggil `execute_stream_with_reconnect` yang berisi loop rekoneksi tak terbatas.

**Alur data:**

```
Kode pengguna (loop async for)
    ↓
Async generator (menghasilkan data)
    ↓
execute_stream_with_reconnect (async task latar belakang)
    ↓
gRPC ClientStream
    ↓
Jaringan (ke terminal MT5)
```

**Propagasi pembatalan:**
```
Kode pengguna → cancellation_event → async generator → panggilan gRPC → Jaringan
```

**Saat Anda mengatur cancellation_event:**

1. Pengguna memanggil `cancel_event.set()` dalam kodenya
2. While loop memeriksa kondisi pada iterasi berikutnya:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Setelah .set() → kedua kondisi False → loop BERHENTI
   ```
3. Iterasi saat ini selesai (async for menghasilkan data terakhir)
4. Blok `finally` dieksekusi → `stream.cancel()` menutup stream gRPC ✅
5. Loop berhenti (tidak ada stream baru dibuat)
6. Koneksi jaringan ditutup
7. Resource dibebaskan ✅

**Wawasan utama:** While loop memeriksa `cancellation_event.is_set()` **pada setiap iterasi**. Memanggil `.set()` membuat loop keluar setelah stream saat ini selesai.

### Mekanisme Cleanup MT5Account

⚠️ **Penting:** Mekanisme ini **internal untuk SEMUA metode streaming**. Saat Anda memanggil metode streaming apa pun (`on_symbol_tick`, `on_trade`, dll.), Anda sebenarnya menggunakan `execute_stream_with_reconnect` di balik layar.

Metode `execute_stream_with_reconnect` memiliki logika rekoneksi bawaan dengan cleanup stream otomatis:

```python
# Di MT5Account (struktur sebenarnya)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITIS: Loop rekoneksi tak terbatas
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Hasilkan data ke pengguna
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Error jaringan → coba rekoneksi
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ SELALU menutup stream gRPC saat ini

        # Logika rekoneksi
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loop berlanjut → membuat stream BARU
        else:
            break  # Keluar hanya di sini
```

**Apa artinya ini:**

✅ **Apa yang DILAKUKANNYA:**
- Menutup stream gRPC saat ini secara otomatis (di blok `finally`)
- Menangani error jaringan dengan rekoneksi otomatis
- Membersihkan resource untuk setiap stream individual

⚠️ **Apa yang TIDAK DILAKUKANNYA:**
- **Menghentikan loop rekoneksi** tanpa `cancellation_event`
- **Mencegah stream baru** dibuat

**Pemahaman kritis:**

```python
# ❌ TANPA cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Tanpa cancellation_event!
    if count >= 10:
        break  # Pengguna break → stream saat ini ditutup ✅
                # TETAPI while loop berlanjut → membuat stream BARU ❌
                # → BOCOR: stream yatim terus berjalan

# ✅ DENGAN cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Menghentikan while loop ✅
        break               # Stream saat ini ditutup ✅
                            # → BERSIH: tidak ada stream baru dibuat
```

**Intinya:**

- ✅ `stream.cancel()` membersihkan stream **saat ini**
- ❌ **Hanya** `cancellation_event.set()` yang menghentikan **while loop rekoneksi**
- 🔑 **Cara kerjanya**: `while cancellation_event is None or not cancellation_event.is_set()` memeriksa pada setiap iterasi
- 🔴 **Tanpa cancellation_event** → kondisi while selalu True → loop berjalan selamanya → **BOCOR**
- 🔴 **Dengan cancellation_event tetapi tanpa .set()** → kondisi while tetap True → loop berjalan selamanya → **BOCOR**
- ✅ **Dengan cancellation_event.set()** → kondisi while menjadi False → loop berhenti → **BERSIH**
- ✅ **Anda HARUS memanggil `disconnect()`** untuk membebaskan koneksi gRPC (ia menutup channel)

---

## Rekomendasi

### ✅ LAKUKAN:

1. **Selalu gunakan `cancellation_event`** dengan metode streaming
2. **Selalu panggil `cancel_event.set()`** sebelum keluar
3. **Selalu gunakan blok `try/finally`** untuk cleanup
4. **Selalu tunggu 0.5-1.0 detik** setelah mengatur cancellation_event
5. **Selalu disconnect** di blok finally: `await account.disconnect()`
6. **Gunakan `asyncio.wait_for()`** untuk timeout otomatis
7. **Gunakan `asyncio.gather()`** untuk menjalankan beberapa stream secara bersamaan

### ❌ JANGAN:

1. **Jangan pernah memulai streaming tanpa cancellation_event**
2. **Jangan pernah break dari loop tanpa mengatur cancellation_event**
3. **Jangan pernah lupa blok finally** dengan kode cleanup
4. **Jangan pernah melewati periode tunggu** setelah pembatalan
5. **Jangan pernah membiarkan channel terbuka** setelah streaming
6. **Jangan pernah mengabaikan exception** dari stream

---

## Pemecahan Masalah dan Kebocoran Async Task

### Memeriksa Kebocoran Task

```python
import asyncio

async def check_task_leaks():
    # Sebelum streaming
    before = len(asyncio.all_tasks())
    print(f"Task sebelum: {before}")

    # Kode streaming Anda di sini...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Peringatan disconnect: {e}")

    # Setelah streaming (tunggu sebentar untuk cleanup)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Task setelah: {after}")
    print(f"Task yang bocor: {after - before}")
    # Seharusnya 0-1 jika dibersihkan dengan benar

asyncio.run(check_task_leaks())
```

### Debugging Task yang Pending

```python
import asyncio

async def debug_pending_tasks():
    # Dapatkan semua task
    tasks = asyncio.all_tasks()

    print(f"Total task pending: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Selesai: {task.done()}")
        if not task.done():
            print(f"  ⚠️  MASIH BERJALAN!")
        print()
```

### Pola Kebocoran Umum

1. **Tidak menggunakan cancellation_event:**
   ```python
   # ❌ Bocor: stream tidak pernah berhenti
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Lupa parameter cancellation_event
       pass
   ```

2. **Tidak mengatur cancellation_event:**
   ```python
   # ❌ Bocor: stream terus berjalan setelah break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Lupa cancel_event.set()
   ```

3. **Tidak menutup channel:**
   ```python
   # ❌ Bocor: koneksi tetap terbuka
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Lupa await account.disconnect()
   ```

---

## Lihat juga

* **[Ikhtisar Metode Streaming](../MT5Account/MT5Account.Master.Overview.md)** - Dokumentasi lengkap metode streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Referensi streaming tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Referensi event trade
* **[Dokumentasi asyncio Python](https://docs.python.org/3/library/asyncio.html)** - Panduan asyncio resmi
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Panduan gRPC Python resmi

---
