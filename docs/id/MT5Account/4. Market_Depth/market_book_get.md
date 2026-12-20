# Ambil Data Market Depth

> **Permintaan:** Mengambil data Depth of Market (order book) saat ini untuk simbol yang sudah berlangganan.

**Informasi API:**

* **Python API:** `MT5Account.market_book_get(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi Proto:** `MarketBookGet` (didefinisikan di `mt5-term-api-market-info.proto`)
* **Enum dalam metode ini:** 1 enum dengan 4 konstanta (1 output)

### RPC

* **Layanan:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Klien tingkat rendah (dihasilkan):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Mengambil data Depth of Market (DOM) saat ini untuk sebuah simbol.

        Returns:
            MarketBookGetData: Sebuah list entri order book untuk DOM simbol tersebut.
        """
```

**Pesan permintaan:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nama simbol (mis., "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `MarketBookGetData`.

**Field MarketBookGetData:**

| Field                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | List entri order book                |

**Field MrpcMqlBookInfo:**

| Field                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Tipe order (enum)                   |
| `price`                | `double`  | Level harga                          |
| `volume`               | `int64`   | Volume dalam lots (legacy)           |
| `volume_real`          | `double`  | Volume riil dalam lots               |

---

## 🧱 Enum terkait (dari proto)

### `BookType`

Digunakan dalam `MrpcMqlBookInfo` untuk menunjukkan tipe entri order book.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Order jual                           |
| `BOOK_TYPE_BUY`         | 1     | Order beli                           |
| `BOOK_TYPE_SELL_MARKET` | 2     | Order jual pada harga pasar          |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Order beli pada harga pasar          |

**Penggunaan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Akses nilai enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Yang penting saja

* **Apa itu.** Mengambil data pasar Level 2 (order book) saat ini untuk sebuah simbol.
* **Mengapa Anda membutuhkannya.** Menganalisis market depth, likuiditas bid/ask, dan aliran order.
* **Berlangganan diperlukan.** Harus memanggil `market_book_add` dahulu.

---

## 🎯 Tujuan

Gunakan untuk:

* Mengambil snapshot DOM saat ini
* Menganalisis level likuiditas bid/ask
* Memantau kedalaman order book
* Mengidentifikasi zona support/resistance
* Menghitung volume pada level harga
* Mendeteksi order besar (deteksi iceberg)
* Analisis mikrostruktur pasar

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[MarketBookGet - Cara kerjanya](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC transien dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Berlangganan diperlukan:** Harus memanggil `market_book_add` sebelum metode ini.
* **Data kosong:** Mengembalikan list kosong jika tidak ada data DOM yang tersedia.
* **Dukungan broker:** Tidak semua broker menyediakan data DOM.
* **Snapshot real-time:** Mengembalikan state saat ini pada waktu permintaan.
* **Field volume:** Gunakan `volume_real` (double) alih-alih `volume` (int64).
* **Level harga:** Diurutkan berdasarkan harga (best bid/ask lebih dahulu).

---

## 🔗 Contoh penggunaan

### 1) Ambil data DOM saat ini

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
        # Pertama, berlangganan DOM
        await account.market_book_add("EURUSD")

        # Ambil data DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"Total level: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Tampilkan 10 level pertama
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

        # Berlangganan dan ambil DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Tidak ada data DOM yang tersedia untuk {symbol}")
            return

        # Pisahkan order beli dan jual
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Hitung total likuiditas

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

        # Hitung total volume per sisi
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total level DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume sisi BUY: {buy_volume:.2f} lots")
        print(f"  Volume sisi SELL: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Likuiditas sisi BUY kuat")
            elif sell_percent > 60:
                print("  [SIGNAL] Likuiditas sisi SELL kuat")
            else:
                print("  [SIGNAL] Likuiditas seimbang")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Temukan level support/resistance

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

        # Temukan 5 level volume teratas
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Level Volume Tertinggi:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Klaster volume besar dapat berperan sebagai support/resistance")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Pantau ketidakseimbangan DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Pantau ketidakseimbangan DOM selama durasi yang ditentukan"""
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
        print(f"[MONITORING] Ketidakseimbangan DOM {symbol} selama {duration} detik\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Hitung ketidakseimbangan
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Bersihkan layar
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM Imbalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nKetidakseimbangan: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Tekanan BUY kuat")
                elif imbalance < -20:
                    print("\n[SIGNAL] Tekanan SELL kuat")
                else:
                    print("\n[SIGNAL] Pasar seimbang")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Pemantauan berakhir")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analisis Volume at Price (VAP)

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

        # Kelompokkan volume per bin harga (mis., rentang 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Bulatkan harga ke bin terdekat
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Urutkan berdasarkan harga
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} (bin {pip_range} pip)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Tampilkan 15 bin teratas
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Lihat juga

* [MarketBookAdd](./market_book_add.md) - Berlangganan pembaruan DOM
* [MarketBookRelease](./market_book_release.md) - Berhenti berlangganan dari DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Ambil harga tick saat ini
