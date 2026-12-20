# Memeriksa apakah Simbol Tersinkronisasi

> **Permintaan:** memeriksa apakah data simbol tersinkronisasi dengan server.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_is_synchronized(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolIsSynchronized` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Memeriksa apakah data market suatu simbol saat ini tersinkronisasi dengan server broker.
* **Mengapa Anda membutuhkannya.** Memastikan simbol memiliki data yang valid dan terkini sebelum mengkueri harga atau memasang order.
* **Kapan menggunakannya.** Setelah memilih simbol, sebelum membaca data tick, atau saat memvalidasi ketersediaan simbol.

---

## 🎯 Tujuan

Gunakan untuk memverifikasi ketersediaan data simbol:

* Memeriksa status sinkronisasi simbol sebelum trading
* Memvalidasi data simbol setelah memanggil `symbol_select()`
* Memastikan data tick terkini dan valid
* Mendiagnosis data market yang hilang atau usang
* Mengimplementasikan logika retry untuk pemilihan simbol
* Memverifikasi konektivitas simbol sebelum operasi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Pesan permintaan:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Pesan balasan:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (wajib)           | Nama simbol yang akan diperiksa                         |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                    |

---

## ⬆️ Output

| Field          | Type   | Python Type | Description                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True jika data simbol tersinkronisasi      |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolIsSynchronizedData` dengan field boolean `synchronized`.

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Mengakses nilai:** Objek yang dikembalikan memiliki field `.synchronized` (bukan `.is_synchronized`).
* **Pemilihan simbol:** Jika `synchronized` bernilai `False`, panggil `symbol_select(symbol, True)` untuk menambahkan simbol ke Market Watch.
* **Keterlambatan sinkronisasi:** Setelah memilih simbol, sinkronisasi dapat memakan waktu 1-2 detik.
* **Logika retry:** Implementasikan polling dengan jeda saat menunggu sinkronisasi.
* **Ketergantungan data tick:** Jika tidak tersinkronisasi, `symbol_info_tick()` mungkin mengembalikan nilai nol atau usang.
* **Bukan error:** Mengembalikan `False` adalah keadaan normal, bukan kondisi error.

---

## 🔗 Contoh penggunaan

### 1) Memeriksa apakah simbol tersinkronisasi

```python

# Periksa status sinkronisasi
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Simbol tersinkronisasi")
else:
    print("Simbol TIDAK tersinkronisasi")
```

### 2) Memastikan simbol tersinkronisasi sebelum mengambil tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Mengambil data tick hanya jika simbol tersinkronisasi"""

    # Periksa sinkronisasi
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Simbol {symbol} tidak tersinkronisasi, memilih...")

        # Pilih simbol
        await account.symbol_select(symbol, True)

        # Tunggu sejenak untuk sinkronisasi
        import asyncio
        await asyncio.sleep(1)

        # Periksa ulang
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Gagal menyinkronkan {symbol}")

    # Sekarang aman untuk mengambil tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Penggunaan
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Menunggu sinkronisasi dengan timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Menunggu simbol tersinkronisasi dengan timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Periksa status saat ini
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} tersinkronisasi")
            return True

        # Periksa timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout saat menunggu sinkronisasi {symbol}")
            return False

        # Tunggu sebelum pemeriksaan berikutnya
        await asyncio.sleep(check_interval)

# Penggunaan
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Siap untuk trading")
else:
    print("Simbol tidak tersedia")
```

### 4) Pemeriksaan batch beberapa simbol

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Memeriksa status sinkronisasi untuk beberapa simbol"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Error saat memeriksa {symbol}: {e}")
            results[symbol] = False

    # Tampilkan hasil
    print(f"{'Simbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Tersinkronisasi" if is_synced else "Tidak tersinkron"
        print(f"{symbol:<10} {status:<15}")

    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Memilih dan menunggu sinkronisasi

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Memilih simbol dan menunggu sinkronisasi"""

    # Pertama periksa apakah sudah tersinkronisasi
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sudah tersinkronisasi")
        return True

    # Pilih simbol
    print(f"Memilih {symbol}...")
    await account.symbol_select(symbol, True)

    # Retry dengan exponential backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} tersinkronisasi setelah {attempt + 1} percobaan")
            return True

        print(f"Percobaan {attempt + 1}/{max_retries}: masih menunggu...")

    print(f"Gagal menyinkronkan {symbol} setelah {max_retries} percobaan")
    return False

# Penggunaan
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Memeriksa sinkronisasi dengan parameter timeout

```python
from datetime import datetime, timedelta, timezone

# Atur deadline untuk panggilan
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Simbol tersinkronisasi")
    else:
        print("Simbol perlu sinkronisasi")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 7) Memvalidasi sebelum operasi trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Pemeriksaan komprehensif bahwa simbol siap untuk trading.
    Mengembalikan True hanya jika simbol ada, terpilih, dan tersinkronisasi.
    """

    # Langkah 1: Periksa apakah simbol ada
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Simbol {symbol} tidak ada")
        return False
    print(f"Simbol ada")

    # Langkah 2: Periksa apakah terpilih
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Simbol tidak terpilih, menambahkan ke Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Langkah 3: Periksa sinkronisasi
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Menunggu sinkronisasi...")

        # Tunggu hingga 5 detik
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Simbol {symbol} gagal tersinkronisasi")
            return False

    print(f"Simbol {symbol} siap untuk trading")
    return True

# Penggunaan
if await validate_symbol_ready(account, "EURUSD"):
    # Aman untuk memasang order
    print("Melanjutkan dengan trade...")
else:
    print("Tidak dapat trading - simbol belum siap")
```

---

## 📚 Lihat juga

* [symbol_select](./symbol_select.md) - Memilih/membatalkan pilihan simbol di Market Watch
* [symbol_exist](./symbol_exist.md) - Memeriksa apakah simbol ada
* [symbol_info_tick](./symbol_info_tick.md) - Mendapatkan data tick saat ini (membutuhkan simbol yang tersinkronisasi)
* [symbol_info_integer](./symbol_info_integer.md) - Mendapatkan properti integer simbol
