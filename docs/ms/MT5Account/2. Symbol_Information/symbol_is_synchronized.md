# Semak Sama Ada Simbol Diselaraskan

> **Permintaan:** semak sama ada data simbol diselaraskan dengan pelayan.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_is_synchronized(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolIsSynchronized` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Semak sama ada data pasaran simbol kini diselaraskan dengan pelayan broker.
* **Mengapa anda perlukannya.** Pastikan simbol mempunyai data sah dan terkini sebelum menanya harga atau meletak order.
* **Bila hendak guna.** Selepas memilih simbol, sebelum membaca data tick, atau apabila mengesahkan ketersediaan simbol.

---

## 🎯 Tujuan

Gunakannya untuk mengesahkan ketersediaan data simbol:

* Semak status penyelarasan simbol sebelum berdagang
* Sahkan data simbol selepas memanggil `symbol_select()`
* Pastikan data tick terkini dan sah
* Diagnosis data pasaran yang hilang atau basi
* Laksanakan logik cuba semula untuk pemilihan simbol
* Sahkan ketersambungan simbol sebelum operasi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Mesej permintaan:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (diperlukan)      | Nama simbol untuk disemak                               |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

---

## ⬆️ Output

| Medan          | Jenis  | Jenis Python | Penerangan                                 |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True jika data simbol diselaraskan         |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolIsSynchronizedData` dengan medan boolean `synchronized`.

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Akses nilai:** Objek yang dikembalikan mempunyai medan `.synchronized` (bukan `.is_synchronized`).
* **Pemilihan simbol:** Jika `synchronized` ialah `False`, panggil `symbol_select(symbol, True)` untuk menambah simbol ke Market Watch.
* **Kelewatan penyelarasan:** Selepas memilih simbol, penyelarasan mungkin mengambil masa 1-2 saat.
* **Logik cuba semula:** Laksanakan pengundian dengan kelewatan apabila menunggu penyelarasan.
* **Kebergantungan data tick:** Jika tidak diselaraskan, `symbol_info_tick()` mungkin mengembalikan nilai sifar atau basi.
* **Bukan error:** Mengembalikan `False` adalah keadaan biasa, bukan keadaan error.

---

## 🔗 Contoh Penggunaan

### 1) Semak sama ada simbol diselaraskan

```python

# Semak status penyelarasan
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Simbol diselaraskan")
else:
    print("Simbol TIDAK diselaraskan")
```

### 2) Pastikan simbol diselaraskan sebelum mendapatkan tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Dapatkan data tick hanya jika simbol diselaraskan"""

    # Semak penyelarasan
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Simbol {symbol} tidak diselaraskan, memilih...")

        # Pilih simbol
        await account.symbol_select(symbol, True)

        # Tunggu sebentar untuk penyelarasan
        import asyncio
        await asyncio.sleep(1)

        # Semak semula
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Gagal menyelaraskan {symbol}")

    # Kini selamat untuk mendapatkan tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Penggunaan
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Tunggu penyelarasan dengan timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Tunggu simbol diselaraskan dengan timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Semak status semasa
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} diselaraskan")
            return True

        # Semak timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout menunggu penyelarasan {symbol}")
            return False

        # Tunggu sebelum semakan seterusnya
        await asyncio.sleep(check_interval)

# Penggunaan
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Sedia untuk berdagang")
else:
    print("Simbol tidak tersedia")
```

### 4) Semak berbilang simbol secara berkelompok

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Semak status penyelarasan untuk berbilang simbol"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Error menyemak {symbol}: {e}")
            results[symbol] = False

    # Paparkan keputusan
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Diselaraskan" if is_synced else "Tidak diselaraskan"
        print(f"{symbol:<10} {status:<15}")

    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Pilih dan tunggu penyelarasan

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Pilih simbol dan tunggu penyelarasan"""

    # Semak dahulu sama ada sudah diselaraskan
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sudah diselaraskan")
        return True

    # Pilih simbol
    print(f"Memilih {symbol}...")
    await account.symbol_select(symbol, True)

    # Cuba semula dengan backoff eksponen
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} diselaraskan selepas {attempt + 1} percubaan")
            return True

        print(f"Percubaan {attempt + 1}/{max_retries}: masih menunggu...")

    print(f"Gagal menyelaraskan {symbol} selepas {max_retries} percubaan")
    return False

# Penggunaan
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Semak penyelarasan dengan parameter timeout

```python
from datetime import datetime, timedelta, timezone

# Tetapkan deadline untuk panggilan
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Simbol diselaraskan")
    else:
        print("Simbol memerlukan penyelarasan")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 7) Sahkan sebelum operasi dagangan

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Semakan menyeluruh bahawa simbol sedia untuk berdagang.
    Mengembalikan True hanya jika simbol wujud, dipilih, dan diselaraskan.
    """

    # Langkah 1: Semak sama ada simbol wujud
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Simbol {symbol} tidak wujud")
        return False
    print(f"Simbol wujud")

    # Langkah 2: Semak sama ada dipilih
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Simbol tidak dipilih, menambah ke Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Langkah 3: Semak penyelarasan
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Menunggu penyelarasan...")

        # Tunggu sehingga 5 saat
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Simbol {symbol} gagal diselaraskan")
            return False

    print(f"Simbol {symbol} sedia untuk berdagang")
    return True

# Penggunaan
if await validate_symbol_ready(account, "EURUSD"):
    # Selamat untuk meletak order
    print("Meneruskan dagangan...")
else:
    print("Tidak boleh berdagang - simbol tidak sedia")
```

---

## 📚 Lihat juga

* [symbol_select](./symbol_select.md) - Pilih/nyahpilih simbol dalam Market Watch
* [symbol_exist](./symbol_exist.md) - Semak sama ada simbol wujud
* [symbol_info_tick](./symbol_info_tick.md) - Dapatkan data tick semasa (memerlukan simbol diselaraskan)
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan sifat integer simbol
