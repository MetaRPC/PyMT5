# Langgan Kedalaman Pasaran (DOM)

> **Permintaan:** Langgan kemas kini Kedalaman Pasaran (order book) untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.market_book_add(...)` (ditakrif dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `MarketBookAdd` (ditakrif dalam `mt5-term-api-market-info.proto`)
* **Enum dalam kaedah ini:** 0 enum (hasil boolean ringkas)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Membuka Kedalaman Pasaran (DOM) untuk simbol dan melanggan kemas kini.

        Returns:
            MarketBookAddData: Hasil langganan.
        """
```

**Mesej permintaan:**

```protobuf
MarketBookAddRequest {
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

Mengembalikan objek `MarketBookAddData`.

**Medan MarketBookAddData:**

| Medan                  | Jenis  | Penerangan                           |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True jika langganan berjaya          |

---

## 💬 Intipati sahaja

* **Apa itu.** Melanggan data pasaran Level 2 (order book) untuk simbol.
* **Mengapa anda perlukannya.** Diperlukan sebelum anda boleh memanggil `market_book_get` untuk mendapatkan data DOM.
* **Langganan sekali sahaja.** Panggil sekali setiap simbol, kemudian guna `market_book_get` untuk mengambil data.

---

## 🎯 Tujuan

Guna ia untuk:

* Langgan kemas kini kedalaman pasaran (DOM)
* Dayakan akses data Level 2 untuk simbol
* Sediakan untuk analisis order book
* Pantau tahap kecairan bid/ask
* Analisis mikrostruktur pasaran

---

## 📚 Tutorial

Untuk penerangan terperinci baris demi baris dengan contoh, lihat:
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Nota & Petua

* **Sambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan sambungan semula automatik melalui `execute_with_reconnect`.
* **Langganan diperlukan:** Mesti memanggil ini sebelum `market_book_get`.
* **Simbol mesti dipilih:** Pastikan simbol berada dalam Market Watch sebelum melanggan.
* **Sokongan broker:** Tidak semua broker menyediakan data DOM.
* **Pembersihan sumber:** Panggil `market_book_release` apabila selesai untuk nyahlanggan.
* **Satu langganan:** Anda hanya perlu melanggan sekali setiap simbol.
* **Semak kejayaan:** Sentiasa sahkan `opened_successfully == True`.

---

## 🔗 Contoh Penggunaan

### 1) Langgan DOM untuk EURUSD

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
        # Langgan DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Melanggan DOM EURUSD berjaya")
        else:
            print(f"[FAILED] Tidak dapat melanggan DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Langgan dan sahkan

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

        # Mula-mula, pastikan simbol dipilih dalam Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Simbol {symbol} dipilih dalam Market Watch")

        # Kini langgan DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Berjaya melanggan DOM {symbol}")

            # Sahkan dengan mendapatkan data DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM mempunyai {len(dom_data.mql_book_infos)} tahap")
        else:
            print(f"[2] Gagal melanggan DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Langgan pelbagai simbol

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
                print(f"[OK] {symbol} - DOM dilanggan")
            else:
                print(f"[FAIL] {symbol} - Tidak dapat melanggan")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Langgan dengan pengendalian error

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
        # Langgan DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Melanggan DOM {symbol} berjaya")
            return True
        else:
            print(f"[WARNING] Langganan mengembalikan false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Error tidak dijangka: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Semak sokongan DOM broker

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
        print("Menyemak sokongan DOM untuk simbol:\n")
        print(f"{'Simbol':<10} {'Sokongan DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Cuba dapatkan data DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YA ('+str(len(dom_data.mql_book_infos))+' tahap)':<15}")
                    else:
                        print(f"{symbol:<10} {'TIADA DATA':<15}")

                    # Bersihkan
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'TIDAK DISOKONG':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Langgan dan pantau DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Langgan dan pantau DOM untuk tempoh yang ditetapkan"""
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
        # Langgan DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tidak dapat melanggan DOM {symbol}")
            return

        print(f"[SUBSCRIBED] Memantau DOM {symbol} selama {duration} saat\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Dapatkan keadaan DOM semasa
            dom_data = await account.market_book_get(symbol)

            # Kosongkan skrin
            print("\033[2J\033[H")

            print(f"=== Kedalaman Pasaran {symbol} ===")
            print(f"Jumlah tahap: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Jenis':<10} {'Harga':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Papar 10 tahap pertama
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Kemas kini setiap saat

        # Nyahlanggan apabila selesai
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Berhenti memantau DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Lihat juga

* [MarketBookGet](./market_book_get.md) - Dapatkan data DOM semasa
* [MarketBookRelease](./market_book_release.md) - Nyahlanggan daripada DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Tambah simbol ke Market Watch
