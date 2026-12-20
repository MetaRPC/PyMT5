# Strim Tick Simbol Masa Nyata

> **Permintaan:** langgan data tick masa nyata untuk simbol yang ditentukan.

**Maklumat API:**

* **API Python:** `MT5Account.on_symbol_tick(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.SubscriptionService`
* **Takrif Proto:** `OnSymbolTick` (ditakrifkan dalam `mt5-term-api-subscriptions.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.SubscriptionService`
* **Kaedah:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Klien peringkat rendah (dijana):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Intipati

* **Apa itu.** Strim tick harga masa nyata untuk simbol yang ditentukan.
* **Mengapa anda memerlukannya.** Pantau harga langsung, laksanakan strategi berasaskan tick, jejaki pergerakan pasaran.
* **Frekuensi tinggi.** Boleh menjana banyak kemaskini sesaat semasa trading aktif.

---

## 🎯 Tujuan

Gunakannya untuk:

* Pantau perubahan harga masa nyata untuk simbol
* Laksanakan strategi trading berasaskan tick
* Jejaki spread bid/ask dalam masa nyata
* Bina papan pemuka harga langsung
* Kesan pergerakan harga dengan segera
* Kumpul data tick untuk analisis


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
        Melanggan data tick masa nyata untuk simbol yang ditentukan.

        Menghasilkan:
            OnSymbolTickData: Strim tak segerak bagi balasan data tick.
        """
```

**Mesej permintaan:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Nama simbol untuk dilanggan (cth., ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Peristiwa untuk membatalkan penstriman (pilihan)          |

---

## ⬆️ Output - Penjana Tak Segerak

Mengembalikan penjana tak segerak yang menghasilkan objek `OnSymbolTickData`.

**Medan OnSymbolTickData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Data tick (lihat di bawah)           |
| `terminal_instance_guid_id`   | `str`                     | Pengecam instance terminal           |

**Medan MrpcSubscriptionMqlTick:**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nama simbol                              |
| `time`        | `google.protobuf.Timestamp`   | Masa kemaskini harga terakhir            |
| `time_msc`    | `int64`                       | Masa kemaskini harga terakhir (milisaat) |
| `bid`         | `float64`| Harga Bid semasa                         |
| `ask`         | `float64`| Harga Ask semasa                         |
| `last`        | `float64`| Harga dagangan terakhir (Last)           |
| `volume`      | `uint64` | Volume untuk harga Last semasa           |
| `volume_real` | `float64`| Volume untuk harga Last semasa (sebenar) |
| `flags`       | `uint32` | Bendera tick (petunjuk beli/jual)        |


---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OnSymbolTick - Cara ia berfungsi](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah penstriman `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_stream_with_reconnect`.
* **Penjana tak segerak:** Kaedah mengembalikan penjana tak segerak - gunakan `async for` untuk menggunakan data.
* **Pelbagai simbol:** Anda boleh melanggan beberapa simbol dalam satu strim.
* **Pembatalan:** Hantar `asyncio.Event` dan panggil `event.set()` untuk menghentikan strim dengan teratur.
* **Frekuensi tinggi:** Strim tick boleh berfrekuensi sangat tinggi - pastikan pemprosesan anda cekap.
* **Pengurusan sumber:** Sentiasa batalkan strim apabila selesai untuk membebaskan sumber.
* **Pengendalian ralat:** Ralat dibangkitkan sebagai exception - balut dalam try/except untuk pengendalian ralat.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. 
  Untuk kawalan eksplisit (cth., dalam senario penstriman), hantar `id_=uuid4()` kepada konstruktor.

---

## 🔗 Contoh Penggunaan

### 1) Pantau tick langsung untuk EURUSD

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
        # Langgan tick EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Menghentikan strim tick...")

    finally:
        await account.channel.close()

# Jalankan
asyncio.run(monitor_ticks())
```

### 2) Pantau pelbagai simbol dengan pembatalan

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

    # Cipta peristiwa pembatalan
    cancel_event = asyncio.Event()

    # Hentikan selepas 30 saat
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nMenghentikan strim...")

    try:
        # Mulakan task pembatalan automatik
        cancel_task = asyncio.create_task(auto_cancel())

        # Langgan pelbagai simbol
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

### 3) Jejaki statistik spread bid-ask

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

    # Storan statistik
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Hentikan selepas 60 saat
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
            print(f"  Spread purata: {avg_spread * 10000:.1f} pips")
            print(f"  Spread minimum: {min_spread * 10000:.1f} pips")
            print(f"  Spread maksimum: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Sistem amaran harga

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

    # Tetapkan amaran harga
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

            # Semak ambang atas
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"DI ATAS {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Semak ambang bawah
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"DI BAWAH {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Hentikan jika semua amaran dicetuskan
            if len(triggered) == len(alerts) * 2:
                print("\nSemua amaran dicetuskan. Menghentikan...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Pengelog tick masa nyata ke CSV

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

    # Hentikan selepas 5 minit
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Buka fail CSV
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
                    print(f"Direkod {tick_count} tick...")
                    csvfile.flush()  # Lempah ke cakera

        await stop_task
        print(f"\nJumlah tick direkod: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Pemantauan tick serentak dengan task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Proses tick EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Hadkan kadar output

async def process_gbpusd_ticks(account):
    """Proses tick GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Hadkan kadar output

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
        # Jalankan beberapa strim secara serentak
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nMenghentikan strim...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Dapatkan syot kilat tick semasa (sekali sahaja)
* [OnTrade](./on_trade.md) - Strim peristiwa trading
* [OnPositionProfit](./on_position_profit.md) - Strim kemaskini keuntungan posisi
