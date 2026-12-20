# MT5Account - Market Depth - Ikhtisar

> Berlangganan, mengambil, dan mengelola data Depth of Market (DOM): memantau order book, menganalisis likuiditas, melacak level bid/ask.

## 📁 Apa yang ada di sini

### Operasi DOM

* **[market_book_add](./market_book_add.md)** - berlangganan pembaruan DOM untuk sebuah simbol.
* **[market_book_get](./market_book_get.md)** - mengambil data DOM saat ini.
* **[market_book_release](./market_book_release.md)** - berhenti berlangganan pembaruan DOM.

---

## 📚 Tutorial langkah demi langkah

**Catatan:** Semua operasi DOM adalah metode async. Periksa halaman masing-masing metode untuk contoh terperinci.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Contoh berlangganan
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Pola analisis DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Contoh pembersihan resource

---

## 🧭 Bahasa sederhana

* **market_book_add** -> **berlangganan** data pasar Level 2 (order book).
* **market_book_get** -> **mengambil** snapshot DOM saat ini dengan level bid/ask.
* **market_book_release** -> **berhenti berlangganan** dan membebaskan resource saat selesai.

> Aturan praktis: **berlangganan sekali** dengan `market_book_add`, **polling berulang kali** dengan `market_book_get`, **bersihkan** dengan `market_book_release`.

---

## Pilih cepat

| Jika Anda perlu...                               | Gunakan               | Mengembalikan              | Input kunci                         |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Berlangganan pembaruan DOM                       | `market_book_add`     | MarketBookAddData          | symbol                              |
| Mengambil snapshot order book saat ini           | `market_book_get`     | MarketBookGetData          | symbol                              |
| Berhenti berlangganan dari DOM                   | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Menganalisis likuiditas bid/ask                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| Memantau aliran order                            | `market_book_get`     | MarketBookGetData          | symbol (dalam loop)                 |
| Menemukan level support/resistance               | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Referensi silang & jebakan

* **Dukungan broker:** Tidak semua broker menyediakan data DOM - periksa dengan broker Anda.
* **Berlangganan diperlukan:** Harus memanggil `market_book_add` sebelum `market_book_get`.
* **Simbol harus dipilih:** Pastikan simbol ada di Market Watch sebelum berlangganan.
* **Selalu lepaskan:** Panggil `market_book_release` saat selesai untuk membebaskan resource.
* **Data kosong:** Mengembalikan list kosong jika tidak ada data DOM yang tersedia atau tidak berlangganan.
* **Metode async:** Semua operasi DOM bersifat async - gunakan `await`.
* **Rekoneksi otomatis:** Semua metode memiliki rekoneksi bawaan via `execute_with_reconnect`.
* **Basis per-simbol:** Berlangganan/berhenti berlangganan setiap simbol secara terpisah.
* **Enum tipe:** Pada `MrpcMqlBookInfo`, tipe 0 dan 2 = order SELL, tipe 1 dan 3 = order BUY.
* **Field volume:** Gunakan `volume_real` (double) alih-alih `volume` (int64).
* **Data real-time:** DOM diperbarui secara real-time, panggil `market_book_get` berulang kali untuk pemantauan.

---

## 🟢 Cuplikan minimal

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Berlangganan DOM
async def subscribe_dom():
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
        # Berlangganan DOM EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Berlangganan DOM EURUSD")
        else:
            print(f"[FAILED] Tidak dapat berlangganan")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Ambil data DOM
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
        # Berlangganan dahulu
        await account.market_book_add("EURUSD")

        # Ambil snapshot DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD memiliki {len(dom_data.mql_book_infos)} level")

        for entry in dom_data.mql_book_infos[:5]:  # Tampilkan 5 pertama
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Berhenti berlangganan dari DOM
async def unsubscribe_dom():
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
        # Berlangganan
        await account.market_book_add("EURUSD")

        # Lakukan analisis...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level")

        # Berhenti berlangganan saat selesai
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM dilepaskan")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Alur kerja DOM lengkap
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Berlangganan DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Tidak dapat berlangganan {symbol}")
            return

        print(f"[1] Berlangganan DOM {symbol}")

        # 2. Pantau DOM selama 10 detik
        print(f"[2] Memantau DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Hitung likuiditas
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Level: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Berhenti berlangganan
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM berhasil dilepaskan")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analisis spread bid/ask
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

        # Pisahkan order beli dan jual
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Pembersihan
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Pantau beberapa simbol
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

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Berlangganan semua simbol
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Pantau semua simbol
        print("\n[MONITORING] DOM untuk semua simbol:")

        for _ in range(5):  # Pantau selama 5 iterasi
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Level: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Berhenti berlangganan semua simbol
        print("\n[RELEASING] Semua langganan...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager untuk pembersihan otomatis
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager untuk pembersihan langganan DOM otomatis"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Gagal berlangganan DOM {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # DOM otomatis dilepaskan saat keluar
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} level")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Temukan level likuiditas kunci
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - 5 level volume teratas:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Pembersihan
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Lihat juga

* **Simbol:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - tambahkan simbol ke Market Watch sebelum berlangganan
* **Harga:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ambil harga tick saat ini
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream tick real-time
