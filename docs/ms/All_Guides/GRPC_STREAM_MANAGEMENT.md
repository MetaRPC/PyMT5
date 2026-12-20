# Panduan Penstriman gRPC dan Pengurusan Langganan

> **Panduan lengkap** untuk bekerja dengan langganan masa nyata dalam PyMT5

Dokumen ini merangkumi:

- ✅ **Cara melanggan dengan betul** ke stream data pasaran
- ✅ **Cara menghentikan langganan** tanpa kebocoran sumber
- ✅ **Corak biasa** dari ringkas ke lanjutan
- ✅ **Seni bina** dan mekanisme keselamatan terbina dalam
- ✅ **Penyelesaian masalah** dan amalan terbaik

---

## Isi Kandungan

1. [Permulaan Pantas - Langganan Ringkas](#quick-start-simple-subscription)
2. [Kaedah Penstriman Tersedia](#available-streaming-methods)
3. [Corak Lengkap (Ringkas → Lanjutan)](#complete-patterns-simple-advanced)
4. [Masalah: Mengapa Stream Perlu Diurus](#problem-why-streams-need-management)
5. [Penyelesaian dan Amalan Terbaik](#solutions-and-best-practices)
6. [Contoh Lanjutan dengan Enum](#advanced-examples-with-enums)
7. [Berbilang Stream Serentak](#multiple-concurrent-streams)
8. [Seni Bina dan Keselamatan](#architecture-notes)
9. [Penyelesaian Masalah](#troubleshooting-and-async-task-leaks)

---

## Permulaan Pantas - Langganan Ringkas

### 1️⃣ Corak Paling Ringkas (Auto-tamat masa)

**Guna asyncio.wait_for** - berhenti secara automatik selepas masa tamat:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Persediaan sambungan
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Striming selama 10 saat - berhenti secara automatik!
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
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(main())
```

**Bila digunakan:** Contoh pantas, pengujian, sesi pemantauan pendek

---

### 2️⃣ Corak Kawalan Manual

**Untuk kawalan penuh** - anda tentukan bila hendak berhenti:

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

    # ✅ Cipta peristiwa pembatalan
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

    # Mula memantau di latar belakang
    monitor_task = asyncio.create_task(monitor_prices())

    # ... buat kerja lain ...

    # Berhenti apabila diperlukan
    await asyncio.sleep(5)
    cancel_event.set()  # Isyaratkan stream untuk berhenti
    await asyncio.sleep(0.5)  # Beri masa stream untuk pembersihan

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(main())
```

**Bila digunakan:** Pemantauan jangka panjang, perkhidmatan latar belakang, aplikasi pengeluaran

---

## Kaedah Penstriman Tersedia

### MT5Account (Stream Peringkat Rendah)

Semua kaedah penstriman mengembalikan **async generator** yang menghasilkan objek data.

| Kaedah | Penerangan | Mengembalikan (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Tick harga masa nyata untuk simbol | `OnSymbolTickData` |
| `on_trade()` | Peristiwa dagangan (order dilaksanakan, diubah suai, dll.) | `OnTradeData` |
| `on_position_profit()` | Kemas kini P&L posisi | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Ticket order/posisi | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Peristiwa transaksi dagangan peringkat rendah | `OnTradeTransactionData` |

**Semuanya menyokong parameter `cancellation_event` untuk penghentian yang anggun!**

**Dokumentasi:**

- [Gambaran Keseluruhan Kaedah Penstriman](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Contoh:**

- `examples/1_lowlevel/03_streaming_methods.py` - Contoh penstriman peringkat rendah

- `examples/2_service/05_service_streaming.py` - Contoh penstriman peringkat pertengahan

---

## Corak Lengkap (Ringkas → Lanjutan)

### Corak 1: Contoh Pantas (5-10 saat)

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
        # ✅ Auto-tamat masa - sempurna untuk pengujian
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
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(quick_stream_example())
# Berhenti selepas 5 tick atau 10 saat secara automatik ✅
```

---

### Corak 2: Penstriman Terhad Peristiwa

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
                print(f"Had peristiwa ({max_events}) dicapai - berhenti")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Tunggu pembersihan yang anggun
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(event_limited_streaming())
```

---

### Corak 3: Penghentian Berasaskan Syarat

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
        # ✅ Berhenti apabila syarat tertentu dipenuhi
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

            # Berhenti jika harga melepasi ambang
            if tick.bid > 1.10000:
                print("Harga sasaran dicapai!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(condition_based_stop())
```

---

### Corak 4: Perkhidmatan Latar Belakang dengan Kawalan Manual

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Mula memantau di latar belakang"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Gelung pemantauan dalaman"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Proses setiap tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Logik anda di sini...

    async def stop(self):
        """Hentikan pemantauan dengan anggun"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Beri masa untuk pembersihan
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
    await asyncio.sleep(30)  # Pantau selama 30 saat

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(main())
```

---

## Masalah: Mengapa Stream Perlu Diurus

Apabila bekerja dengan penstriman gRPC dalam PyMT5, memahami kitaran hayat stream adalah kritikal:

**Langganan stream** (`on_symbol_tick`, `on_trade`, dll.) adalah **tugas async aktif dengan sambungan rangkaian** yang terus berjalan sehingga dihentikan secara eksplisit.

---

## Penjelasan Masalah

### Apa yang Berlaku Tanpa Pembersihan yang Betul

```python
# ❌ TERUK: Stream terus berjalan selama-lamanya
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ MASALAH: Stream masih berjalan di latar belakang!
                   # ❌ MASALAH: Sambungan gRPC tidak ditutup!

    # ❌ Stream terus menggunakan sumber
    # ❌ Sambungan rangkaian kekal terbuka
    # ❌ Memori beransur-ansur terkumpul
```

**Hasil:**

- Tugas async latar belakang terus menggunakan sumber
- Terminal MT5 terus menghantar kemas kini
- **Kebocoran tugas async** - tugas terkumpul dalam event loop
- Sambungan rangkaian kekal terbuka
- Berbilang stream terbiar = **kebocoran sumber yang serius**

---

## Penyelesaian dan Amalan Terbaik

## Penyelesaian 1: Sentiasa Guna cancellation_event ✅

### Corak 1: Cipta cancellation_event awal

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITIKAL: Cipta peristiwa pembatalan
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Hantar ke stream
        ):
            tick = tick_data.symbol_tick
            print(f"Harga: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ BETUL: Isyaratkan untuk berhenti
                break

    finally:
        # ✅ KRITIKAL: Beri masa stream untuk pembersihan
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(proper_cancellation())
```

### Corak 2: Tamat masa dengan asyncio.wait_for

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

        # ✅ Berhenti secara automatik selepas 30 saat
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream mencapai tamat masa")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(timeout_pattern())
```

---

## Penyelesaian 2: Sentiasa Bersihkan dalam Blok finally ✅

**KRITIKAL:** Sentiasa putuskan sambungan dan tunggu pembersihan stream

### ✅ BETUL - Pembersihan yang Betul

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
        # ✅ KRITIKAL: Urutan pembersihan yang betul
        # Langkah 1: Isyaratkan semua stream untuk berhenti
        cancel_event.set()

        # Langkah 2: Tunggu pembersihan yang anggun (0.5-1.0 saat)
        await asyncio.sleep(0.5)

        # Langkah 3: Tutup saluran gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(proper_cleanup())
```

---

## Kesilapan Penstriman Biasa

### ❌ Kesilapan 1: Tiada Peristiwa Pembatalan

```python
# ❌ SALAH: Tiada cara untuk menghentikan stream dengan anggun
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Jika anda mahu berhenti - ANDA TIDAK BOLEH berhenti dengan anggun!
```

**Pembetulan:**
```python
# ✅ BETUL: Boleh berhenti dengan anggun pada bila-bila masa
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Kini boleh panggil cancel_event.set() untuk berhenti
```

---

### ❌ Kesilapan 2: Break Tanpa Pembersihan

```python
# ❌ SALAH: Break tidak membersihkan sumber
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream masih berjalan!

    # ❌ Tiada pembersihan - sumber bocor!
```

**Pembetulan:**
```python
# ✅ BETUL: Pembersihan yang betul dalam finally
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
        await asyncio.sleep(0.5)  # ✅ Masa pembersihan
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")
```

---

### ❌ Kesilapan 3: Tiada Disconnect

```python
# ❌ SALAH: Saluran tidak pernah ditutup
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

    # ❌ Lupa untuk putus sambungan - kebocoran sambungan!
```

**Pembetulan:**
```python
# ✅ BETUL: Sentiasa putus sambungan dalam finally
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
        await account.disconnect()  # ✅ KRITIKAL: menutup saluran gRPC
```

---

## Contoh Lanjutan dengan Enum

### Contoh 1: Tapis Peristiwa Dagangan mengikut Jenis

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Pantau peristiwa dagangan dan tapis mengikut jenis menggunakan enum protobuf.
    Menunjukkan cara bekerja dengan SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Menggunakan enum protobuf untuk penapisan
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Memantau transaksi dagangan (ditapis mengikut jenis)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Tapis mengikut jenis transaksi menggunakan enum
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(filter_trade_events())
```

---

### Contoh 2: Isih dan Tapis Posisi mengikut Keuntungan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Pantau keuntungan posisi dan isih mengikut P&L.
    Menunjukkan pemprosesan data lanjutan dengan penstriman.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Memantau posisi (diisih mengikut keuntungan)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Kumpulkan semua posisi yang dikemas kini
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Isih mengikut keuntungan (menurun - pemenang dahulu)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Jumlah posisi: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Tunjukkan 5 pemenang teratas dan 5 pecundang teratas
            for pos in positions_sorted[:5]:  # 5 pemenang teratas
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... posisi tengah ditinggalkan ...")

            for pos in positions_sorted[-5:]:  # 5 pecundang teratas
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Kira statistik
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Jumlah P&L: {total_profit:+.2f} | Pemenang: {winners} | Pecundang: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Contoh 3: Tapis Order mengikut State dan Jenis

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Pantau peristiwa dagangan dan tapis order mengikut state dan jenis.
    Menunjukkan penapisan rumit menggunakan berbilang enum.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Tentukan nilai enum untuk penapisan
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Memantau pending order (ditapis mengikut state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Proses order baharu - tapis hanya pending limit order
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Proses order yang bertukar state - tunjukkan hanya yang dipenuhi atau dibatalkan
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} telah dipenuhi: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} telah dibatalkan: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Contoh 4: Pengagregatan Tick Berbilang Simbol dengan Pengisihan

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agregat tick daripada berbilang simbol dan isih mengikut spread.
    Menunjukkan pemprosesan data lanjutan dengan berbilang simbol.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Jejak tick terkini untuk setiap simbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Memantau {len(symbols)} simbol, mengisih mengikut spread...")
        print("-" * 80)

        update_interval = 5  # Cetak hasil diisih setiap 5 tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Kemas kini tick terkini untuk simbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Setiap N tick, tunjukkan ringkasan diisih
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Ringkasan Tick (diisih mengikut spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Kira spread dan isih
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Isih mengikut spread (menaik - paling ketat dahulu)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Paparkan hasil diisih
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Untuk pasangan 4-digit
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Jumlah tick diterima: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Berbilang Stream Serentak

### Contoh: Jalankan Berbilang Stream Serentak

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Jalankan berbilang kaedah penstriman secara serentak.
    Menunjukkan pengurusan yang betul bagi berbilang stream.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Peristiwa pembatalan tunggal untuk SEMUA stream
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
        """Pantau peristiwa dagangan"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Peristiwa diterima: {trade_data.type}")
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
                print(f"[PROFIT] {total_positions} posisi dikemas kini")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-berhenti selepas tempoh"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Auto-berhenti selepas {duration} saat...")
        cancel_event.set()

    try:
        print("Memulakan berbilang stream serentak...")
        print("-" * 60)

        # ✅ Jalankan semua stream secara serentak
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Hentikan semua selepas 30 saat
        )

    finally:
        # ✅ Pastikan peristiwa pembatalan ditetapkan
        cancel_event.set()

        # ✅ Tunggu semua stream dibersihkan
        await asyncio.sleep(0.5)

        # ✅ Putus sambungan (menutup saluran)
        try:
            await account.disconnect()
            print("[DONE] Semua stream dihentikan dengan anggun")
        except Exception as e:
            print(f"⚠️  Amaran putus sambungan: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Nota Seni Bina

### Cara Penstriman Python Berfungsi dalam MT5Account

**🔑 Pemahaman Kritikal:**

**SEMUA kaedah penstriman** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) secara dalaman menggunakan **mekanisme tersembunyi yang sama**: `execute_stream_with_reconnect`.

Inilah sebabnya:
- Kelakuan gelung while terpakai kepada **SEMUA** operasi penstriman
- Mekanisme `cancellation_event` diperlukan untuk **SEMUA** kaedah penstriman
- Peraturan pembersihan sumber adalah **sama** untuk semua operasi penstriman

**Pengguna tidak melihat ini secara langsung** - apabila anda memanggil `account.on_symbol_tick()`, secara dalaman ia memanggil `execute_stream_with_reconnect` yang mengandungi gelung sambung semula tak terhingga.

**Aliran data:**

```
Kod pengguna (gelung async for)
    ↓
Async generator (hasilkan data)
    ↓
execute_stream_with_reconnect (tugas async latar belakang)
    ↓
gRPC ClientStream
    ↓
Rangkaian (ke terminal MT5)
```

**Penyebaran pembatalan:**
```
Kod pengguna → cancellation_event → async generator → panggilan gRPC → Rangkaian
```

**Apabila anda menetapkan cancellation_event:**

1. Pengguna memanggil `cancel_event.set()` dalam kod mereka
2. Gelung while menyemak syarat pada lelaran seterusnya:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Selepas .set() → kedua-dua syarat False → gelung BERHENTI
   ```
3. Lelaran semasa selesai (async for menghasilkan data terakhir)
4. Blok `finally` dilaksanakan → `stream.cancel()` menutup stream gRPC ✅
5. Gelung break (tiada stream baharu dicipta)
6. Sambungan rangkaian ditutup
7. Sumber dibebaskan ✅

**Wawasan utama:** Gelung while menyemak `cancellation_event.is_set()` **pada setiap lelaran**. Memanggil `.set()` menyebabkan gelung keluar selepas stream semasa selesai.

### Mekanisme Pembersihan MT5Account

⚠️ **Penting:** Mekanisme ini adalah **dalaman kepada SEMUA kaedah penstriman**. Apabila anda memanggil mana-mana kaedah penstriman (`on_symbol_tick`, `on_trade`, dll.), anda sebenarnya menggunakan `execute_stream_with_reconnect` di sebalik tabir.

Kaedah `execute_stream_with_reconnect` mempunyai logik sambung semula terbina dalam dengan pembersihan stream automatik:

```python
# Dalam MT5Account (struktur sebenar)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITIKAL: Gelung sambung semula tak terhingga
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Hasilkan data kepada pengguna
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Error rangkaian → cuba sambung semula
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ SENTIASA menutup stream gRPC semasa

        # Logik sambung semula
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Gelung diteruskan → mencipta stream BAHARU
        else:
            break  # Keluar hanya di sini
```

**Apa yang ini bermaksud:**

✅ **Apa yang ia LAKUKAN:**
- Menutup stream gRPC semasa secara automatik (dalam blok `finally`)
- Mengendalikan error rangkaian dengan sambung semula automatik
- Membersihkan sumber untuk setiap stream individu

⚠️ **Apa yang ia TIDAK LAKUKAN:**
- **Menghentikan gelung sambung semula** tanpa `cancellation_event`
- **Mencegah stream baharu** daripada dicipta

**Pemahaman kritikal:**

```python
# ❌ TANPA cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Tiada cancellation_event!
    if count >= 10:
        break  # Pengguna break → stream semasa ditutup ✅
                # TETAPI gelung while diteruskan → mencipta stream BAHARU ❌
                # → KEBOCORAN: stream yatim terus berjalan

# ✅ DENGAN cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Menghentikan gelung while ✅
        break               # Stream semasa ditutup ✅
                            # → BERSIH: tiada stream baharu dicipta
```

**Kesimpulan:**

- ✅ `stream.cancel()` membersihkan stream **semasa**
- ❌ **Hanya** `cancellation_event.set()` yang menghentikan **gelung while sambung semula**
- 🔑 **Cara ia berfungsi**: `while cancellation_event is None or not cancellation_event.is_set()` menyemak pada setiap lelaran
- 🔴 **Tanpa cancellation_event** → syarat while sentiasa True → gelung berjalan selama-lamanya → **KEBOCORAN**
- 🔴 **Dengan cancellation_event tetapi tanpa .set()** → syarat while kekal True → gelung berjalan selama-lamanya → **KEBOCORAN**
- ✅ **Dengan cancellation_event.set()** → syarat while menjadi False → gelung berhenti → **BERSIH**
- ✅ **Anda MESTI memanggil `disconnect()`** untuk membebaskan sambungan gRPC (ia menutup saluran)

---

## Cadangan

### ✅ LAKUKAN:

1. **Sentiasa guna `cancellation_event`** dengan kaedah penstriman
2. **Sentiasa panggil `cancel_event.set()`** sebelum keluar
3. **Sentiasa guna blok `try/finally`** untuk pembersihan
4. **Sentiasa tunggu 0.5-1.0 saat** selepas menetapkan cancellation_event
5. **Sentiasa putus sambungan** dalam blok finally: `await account.disconnect()`
6. **Guna `asyncio.wait_for()`** untuk tamat masa automatik
7. **Guna `asyncio.gather()`** untuk menjalankan berbilang stream secara serentak

### ❌ JANGAN:

1. **Jangan sekali-kali mulakan penstriman tanpa cancellation_event**
2. **Jangan sekali-kali break dari gelung tanpa menetapkan cancellation_event**
3. **Jangan sekali-kali lupa blok finally** dengan kod pembersihan
4. **Jangan sekali-kali langkau tempoh menunggu** selepas pembatalan
5. **Jangan sekali-kali biarkan saluran terbuka** selepas penstriman
6. **Jangan sekali-kali abaikan pengecualian** daripada stream

---

## Penyelesaian Masalah dan Kebocoran Tugas Async

### Menyemak Kebocoran Tugas

```python
import asyncio

async def check_task_leaks():
    # Sebelum penstriman
    before = len(asyncio.all_tasks())
    print(f"Tugas sebelum: {before}")

    # Kod penstriman anda di sini...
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
            print(f"⚠️  Amaran putus sambungan: {e}")

    # Selepas penstriman (tunggu sebentar untuk pembersihan)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tugas selepas: {after}")
    print(f"Tugas bocor: {after - before}")
    # Sepatutnya 0-1 jika dibersihkan dengan betul

asyncio.run(check_task_leaks())
```

### Menyahpepijat Tugas Tertangguh

```python
import asyncio

async def debug_pending_tasks():
    # Dapatkan semua tugas
    tasks = asyncio.all_tasks()

    print(f"Jumlah tugas tertangguh: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Tugas {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Selesai: {task.done()}")
        if not task.done():
            print(f"  ⚠️  MASIH BERJALAN!")
        print()
```

### Corak Kebocoran Biasa

1. **Tidak menggunakan cancellation_event:**
   ```python
   # ❌ Kebocoran: stream tidak pernah berhenti
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Lupa parameter cancellation_event
       pass
   ```

2. **Tidak menetapkan cancellation_event:**
   ```python
   # ❌ Kebocoran: stream terus berjalan selepas break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Lupa cancel_event.set()
   ```

3. **Tidak menutup saluran:**
   ```python
   # ❌ Kebocoran: sambungan kekal terbuka
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Lupa await account.disconnect()
   ```

---

## Lihat Juga

* **[Gambaran Keseluruhan Kaedah Penstriman](../MT5Account/MT5Account.Master.Overview.md)** - Dokumentasi lengkap kaedah penstriman
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Rujukan penstriman tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Rujukan peristiwa dagangan
* **[Dokumentasi Python asyncio](https://docs.python.org/3/library/asyncio.html)** - Panduan asyncio rasmi
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Panduan gRPC Python rasmi

---

**Ingat:** Stream adalah alat yang berkuasa untuk data pasaran masa nyata, tetapi ia memerlukan pengurusan kitaran hayat yang betul. Kuasai cancellation_event, sentiasa bersihkan dalam blok finally, dan kod penstriman anda akan menjadi teguh dan bebas kebocoran. Selamat menstrim! 🚀
