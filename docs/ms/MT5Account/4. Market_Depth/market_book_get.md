# Dapatkan Data Kedalaman Pasaran

> **Permintaan:** Dapatkan data Kedalaman Pasaran (order book) semasa untuk simbol yang dilanggan.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.market_book_get(...)` (ditakrif dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `MarketBookGet` (ditakrif dalam `mt5-term-api-market-info.proto`)
* **Enum dalam kaedah ini:** 1 enum dengan 4 pemalar (1 output)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Mendapatkan data Kedalaman Pasaran (DOM) semasa untuk simbol.

        Pulangan:
            MarketBookGetData: Senarai entri book untuk DOM simbol.
        """
```

**Mesej permintaan:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Jenis                          | Penerangan                                    |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nama simbol (cth., "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Tarikh akhir untuk operasi (pilihan)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (pilihan)  |

---

## ⬆️ Output

Mengembalikan objek `MarketBookGetData`.

**Medan MarketBookGetData:**

| Medan                  | Jenis                    | Penerangan                           |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Senarai entri order book             |

**Medan MrpcMqlBookInfo:**

| Medan                  | Jenis     | Penerangan                           |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Jenis order (enum)                  |
| `price`                | `double`  | Tahap harga                          |
| `volume`               | `int64`   | Volum dalam lots (legasi)            |
| `volume_real`          | `double`  | Volum sebenar dalam lots             |

---

## 🧱 Enum berkaitan (daripada proto)

### `BookType`

Digunakan dalam `MrpcMqlBookInfo` untuk menunjukkan jenis entri order book.

| Pemalar                 | Nilai | Penerangan                           |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | order SELL                           |
| `BOOK_TYPE_BUY`         | 1     | order BUY                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | order SELL pada harga pasaran        |
| `BOOK_TYPE_BUY_MARKET`  | 3     | order BUY pada harga pasaran         |

**Penggunaan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Akses nilai enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Intipati sahaja

* **Apa itu.** Mendapatkan data pasaran Level 2 (order book) semasa untuk simbol.
* **Mengapa anda perlukannya.** Analisis kedalaman pasaran, kecairan bid/ask, dan aliran order.
* **Langganan diperlukan.** Mesti memanggil `market_book_add` dahulu.

---

## 🎯 Tujuan

Guna ia untuk:

* Dapatkan petikan DOM semasa
* Analisis tahap kecairan bid/ask
* Pantau kedalaman order book
* Kenal pasti zon sokongan/rintangan
* Kira volum pada tahap harga
* Kesan order besar (pengesanan iceberg)
* Analisis mikrostruktur pasaran

---

## 📚 Tutorial

Untuk penerangan terperinci baris demi baris dengan contoh, lihat:
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Nota & Petua

* **Sambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan sambungan semula automatik melalui `execute_with_reconnect`.
* **Langganan diperlukan:** Mesti memanggil `market_book_add` sebelum kaedah ini.
* **Data kosong:** Mengembalikan senarai kosong jika tiada data DOM tersedia.
* **Sokongan broker:** Tidak semua broker menyediakan data DOM.
* **Petikan masa nyata:** Mengembalikan keadaan semasa pada masa permintaan.
* **Medan volum:** Guna `volume_real` (double) dan bukan `volume` (int64).
* **Tahap harga:** Diisih mengikut harga (bid/ask terbaik dahulu).

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan data DOM semasa

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # Mula-mula, langgan DOM
        await account.market_book_add("EURUSD")

        # Dapatkan data DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Kedalaman Pasaran EURUSD:")
        print(f"Jumlah tahap: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Jenis':<10} {'Harga':<15} {'Volum':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Papar 10 tahap pertama
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analisis spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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
        symbol = "EURUSD"

        # Langgan dan dapatkan DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Tiada data DOM tersedia untuk {symbol}")
            return

        # Pisahkan order buy dan sell
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Bid Terbaik: {best_bid.price:.5f} (Volum: {best_bid.volume_real:.2f})")
            print(f"  Ask Terbaik: {best_ask.price:.5f} (Volum: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Kira jumlah kecairan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Kira jumlah volum mengikut sisi
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Jumlah tahap DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volum sisi BUY: {buy_volume:.2f} lots")
        print(f"  Volum sisi SELL: {sell_volume:.2f} lots")
        print(f"  Jumlah volum: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Kecairan sisi BUY yang kuat")
            elif sell_percent > 60:
                print("  [SIGNAL] Kecairan sisi SELL yang kuat")
            else:
                print("  [SIGNAL] Kecairan seimbang")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Cari tahap sokongan/rintangan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Cari 5 tahap volum teratas
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Tahap Volum Tertinggi:\n")
        print(f"{'Kedudukan':<6} {'Jenis':<10} {'Harga':<15} {'Volum':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Kelompok volum besar boleh bertindak sebagai sokongan/rintangan")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Pantau ketidakseimbangan DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Pantau ketidakseimbangan DOM untuk tempoh yang ditetapkan"""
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORING] Ketidakseimbangan DOM {symbol} selama {duration} saat\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Kira ketidakseimbangan
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Kosongkan skrin
                print("\033[2J\033[H")

                print(f"=== Ketidakseimbangan DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nKetidakseimbangan: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Tekanan BUY yang kuat")
                elif imbalance < -20:
                    print("\n[SIGNAL] Tekanan SELL yang kuat")
                else:
                    print("\n[SIGNAL] Pasaran seimbang")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Pemantauan tamat")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analisis Volum pada Harga (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Kumpulkan volum mengikut bin harga (cth., julat 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Bulatkan harga ke bin terdekat
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Isih mengikut harga
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} (bin {pip_range} pip)\n")
        print(f"{'Julat Harga':<20} {'Volum':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Papar 15 bin teratas
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Lihat juga

* [MarketBookAdd](./market_book_add.md) - Langgan kemas kini DOM
* [MarketBookRelease](./market_book_release.md) - Nyahlanggan daripada DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Dapatkan harga tick semasa
