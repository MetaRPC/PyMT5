# Berlangganan Market Depth (DOM)

> **Permintaan:** Berlangganan pembaruan Depth of Market (order book) untuk sebuah simbol.

**Informasi API:**

* **Python API:** `MT5Account.market_book_add(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi Proto:** `MarketBookAdd` (didefinisikan di `mt5-term-api-market-info.proto`)
* **Enum dalam metode ini:** 0 enum (hasil boolean sederhana)

### RPC

* **Layanan:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Klien tingkat rendah (dihasilkan):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Membuka Depth of Market (DOM) untuk sebuah simbol dan berlangganan pembaruan.

        Returns:
            MarketBookAddData: Hasil berlangganan.
        """
```

**Pesan permintaan:**

```protobuf
MarketBookAddRequest {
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

Mengembalikan objek `MarketBookAddData`.

**Field MarketBookAddData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True jika berlangganan berhasil      |

---

## 💬 Yang penting saja

* **Apa itu.** Berlangganan data pasar Level 2 (order book) untuk sebuah simbol.
* **Mengapa Anda membutuhkannya.** Diperlukan sebelum Anda dapat memanggil `market_book_get` untuk mengambil data DOM.
* **Berlangganan sekali.** Panggil sekali per simbol, lalu gunakan `market_book_get` untuk mengambil data.

---

## 🎯 Tujuan

Gunakan untuk:

* Berlangganan pembaruan market depth (DOM)
* Mengaktifkan akses data Level 2 untuk sebuah simbol
* Mempersiapkan analisis order book
* Memantau level likuiditas bid/ask
* Menganalisis mikrostruktur pasar

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[market_book_add - Cara kerjanya](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC transien dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Berlangganan diperlukan:** Harus memanggil ini sebelum `market_book_get`.
* **Simbol harus dipilih:** Pastikan simbol ada di Market Watch sebelum berlangganan.
* **Dukungan broker:** Tidak semua broker menyediakan data DOM.
* **Pembersihan resource:** Panggil `market_book_release` saat selesai untuk berhenti berlangganan.
* **Satu langganan:** Anda hanya perlu berlangganan sekali per simbol.
* **Periksa keberhasilan:** Selalu verifikasi `opened_successfully == True`.

---

## 🔗 Contoh penggunaan

### 1) Berlangganan DOM untuk EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Berlangganan DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Berlangganan DOM EURUSD")
        else:
            print(f"[FAILED] Tidak dapat berlangganan DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Berlangganan dan verifikasi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Pertama, pastikan simbol dipilih di Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Simbol {symbol} dipilih di Market Watch")

        # Sekarang berlangganan DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Berhasil berlangganan DOM {symbol}")

            # Verifikasi dengan mengambil data DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM memiliki {len(dom_data.mql_book_infos)} level")
        else:
            print(f"[2] Gagal berlangganan DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Berlangganan beberapa simbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM berlangganan")
            else:
                print(f"[FAIL] {symbol} - Tidak dapat berlangganan")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Berlangganan dengan penanganan error

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Berlangganan DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Berlangganan DOM {symbol}")
            return True
        else:
            print(f"[WARNING] Berlangganan mengembalikan false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Error tak terduga: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Periksa dukungan DOM broker

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Memeriksa dukungan DOM untuk simbol:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Coba ambil data DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Bersihkan
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Berlangganan dan pantau DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Berlangganan dan pantau DOM selama durasi yang ditentukan"""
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
        # Berlangganan DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tidak dapat berlangganan DOM {symbol}")
            return

        print(f"[SUBSCRIBED] Memantau DOM {symbol} selama {duration} detik\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Ambil state DOM saat ini
            dom_data = await account.market_book_get(symbol)

            # Bersihkan layar
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"Total level: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Tampilkan 10 level pertama
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Perbarui setiap detik

        # Berhenti berlangganan saat selesai
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Berhenti memantau DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Lihat juga

* [MarketBookGet](./market_book_get.md) - Ambil data DOM saat ini
* [MarketBookRelease](./market_book_release.md) - Berhenti berlangganan dari DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Tambahkan simbol ke Market Watch
