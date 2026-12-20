# Streaming Tick Simbol Real-Time

> **Permintaan:** berlangganan data tick real-time untuk simbol tertentu.

**Informasi API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.SubscriptionService`
* **Definisi proto:** `OnSymbolTick` (didefinisikan di `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Klien tingkat rendah (generated):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Intinya saja

* **Apa ini.** Stream tick harga real-time untuk simbol tertentu.
* **Mengapa Anda membutuhkannya.** Memantau harga langsung, mengimplementasikan strategi berbasis tick, melacak pergerakan pasar.
* **Frekuensi tinggi.** Dapat menghasilkan banyak pembaruan per detik selama trading aktif.

---

## 🎯 Tujuan

Gunakan untuk:

* Memantau perubahan harga real-time untuk simbol
* Mengimplementasikan strategi trading berbasis tick
* Melacak spread bid/ask secara real-time
* Membangun dashboard harga langsung
* Mendeteksi pergerakan harga dengan segera
* Mengumpulkan data tick untuk analisis


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Berlangganan data tick real-time untuk simbol tertentu.

        Yields:
            OnSymbolTickData: Async stream dari balasan data tick.
        """
```

**Pesan permintaan:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Nama simbol yang akan dilangganani (mis. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan streaming (opsional)  |

---

## ⬆️ Output - Async Generator

Mengembalikan async generator yang menghasilkan objek `OnSymbolTickData`.

**Field OnSymbolTickData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Data tick (lihat di bawah)           |
| `terminal_instance_guid_id`   | `str`                     | Pengidentifikasi instance terminal   |

**Field MrpcSubscriptionMqlTick:**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nama simbol                              |
| `time`        | `google.protobuf.Timestamp`   | Waktu pembaruan harga terakhir           |
| `time_msc`    | `int64`                       | Waktu pembaruan harga terakhir (milidetik) |
| `bid`         | `float64`| Harga Bid saat ini                       |
| `ask`         | `float64`| Harga Ask saat ini                       |
| `last`        | `float64`| Harga Deal terakhir (Last)               |
| `volume`      | `uint64` | Volume untuk harga Last saat ini         |
| `volume_real` | `float64`| Volume untuk harga Last saat ini (real)  |
| `flags`       | `uint32` | Flag tick (indikasi buy/sell)            |


---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua metode streaming `MT5Account` memiliki perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_stream_with_reconnect`.
* **Async generator:** Metode mengembalikan async generator - gunakan `async for` untuk mengonsumsi data.
* **Beberapa simbol:** Anda dapat berlangganan beberapa simbol dalam satu stream.
* **Cancellation:** Berikan `asyncio.Event` dan panggil `event.set()` untuk menghentikan stream dengan mulus.
* **Frekuensi tinggi:** Stream tick dapat berfrekuensi sangat tinggi - pastikan pemrosesan Anda efisien.
* **Manajemen resource:** Selalu batalkan stream saat selesai untuk membebaskan resource.
* **Penanganan error:** Error dimunculkan sebagai exception - bungkus dalam try/except untuk penanganan error.
* **Penanganan UUID:** UUID instance terminal dibuat otomatis oleh server jika tidak disediakan. 
  Untuk kontrol eksplisit (mis. dalam skenario streaming), berikan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Memantau tick langsung untuk EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Berlangganan tick EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Menghentikan stream tick...")

    finally:
        await account.channel.close()

# Jalankan
asyncio.run(monitor_ticks())
```

### 2) Memantau beberapa simbol dengan cancellation

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Buat cancellation event
    cancel_event = asyncio.Event()

    # Hentikan setelah 30 detik
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nMenghentikan stream...")

    try:
        # Mulai task auto-cancel
        cancel_task = asyncio.create_task(auto_cancel())

        # Berlangganan beberapa simbol
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # untuk pasangan 4 digit

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Melacak statistik spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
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
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Hentikan setelah 60 detik
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Cetak statistik
        print("\n=== Statistik Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Tick diterima: {len(spread_list)}")
            print(f"  Spread rata-rata: {avg_spread * 10000:.1f} pips")
            print(f"  Spread min: {min_spread * 10000:.1f} pips")
            print(f"  Spread maks: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Sistem peringatan harga

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Atur peringatan harga
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Periksa ambang atas
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"DI ATAS {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Periksa ambang bawah
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"DI BAWAH {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Hentikan jika semua peringatan terpicu
            if len(triggered) == len(alerts) * 2:
                print("\nSemua peringatan terpicu. Menghentikan...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Logger tick real-time ke CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Hentikan setelah 5 menit
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Buka file CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Tulis ke CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Mencatat {tick_count} tick...")
                    csvfile.flush()  # Flush ke disk

        await stop_task
        print(f"\nTotal tick tercatat: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Pemantauan tick bersamaan dengan task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Memproses tick EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Batasi output

async def process_gbpusd_ticks(account):
    """Memproses tick GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Batasi output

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

    try:
        # Jalankan beberapa stream secara bersamaan
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nMenghentikan stream...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Mendapatkan snapshot tick saat ini (sekali)
* [OnTrade](./on_trade.md) - Stream event trade
* [OnPositionProfit](./on_position_profit.md) - Stream pembaruan keuntungan posisi
