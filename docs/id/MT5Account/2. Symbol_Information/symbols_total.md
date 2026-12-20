# Dapatkan Jumlah Total Simbol

> **Permintaan:** jumlah total simbol yang tersedia di platform trading.

**Informasi API:**

* **API low-level:** `MT5Account.symbols_total(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolsTotal` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Client low-level (generated):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Dapatkan jumlah total simbol yang tersedia di platform.
* **Mengapa Anda membutuhkannya.** Periksa berapa banyak simbol yang tersedia, baik semua simbol maupun hanya simbol Market Watch.
* **Kapan menggunakannya.** Gunakan untuk penghitungan simbol cepat. Untuk iterasi simbol, lebih baik `symbol_params_many()` (satu panggilan) daripada beberapa panggilan `symbol_name()`.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan jumlah simbol:

* Periksa jumlah total simbol di platform
* Hitung simbol di Market Watch
* Validasi ketersediaan simbol
* Pemeriksaan cepat sebelum iterasi simbol
* Pantau perubahan daftar simbol

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang rinci dengan contoh, lihat:
**-> [symbols_total - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Signature Metode

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Pesan permintaan:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Pesan balasan:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Pemetaan parameter:**
- Parameter Python `selected_only` dipetakan ke field protobuf `mode`

---

## 🔽 Input

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (wajib)        | True = hitung hanya simbol Market Watch, False = hitung semua |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                  |

**Penggunaan:**

```python
from datetime import datetime, timedelta

# Hitung semua simbol
data = await account.symbols_total(selected_only=False)

# Hitung hanya simbol Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Output - `SymbolsTotalData`

| Field   | Type    | Python Type | Description                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Jumlah total simbol                              |

**Nilai kembalian:** Metode mengembalikan objek `SymbolsTotalData` dengan field `total`.

---

## 🧱 Enum terkait (dari proto)

Tidak ada enum yang digunakan oleh metode ini.

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Perlindungan bawaan terhadap error gRPC sementara.
* **Market Watch vs Semua:** `selected_only=True` menghitung hanya simbol yang terlihat di Market Watch; `False` menghitung semua simbol yang tersedia.
* **Koneksi diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` terlebih dahulu.
* **Thread safety:** Aman untuk dipanggil secara bersamaan dari beberapa task asyncio.
* **Performa:** Ini adalah panggilan ringan - gunakan dengan bebas untuk validasi sebelum operasi.
* **Tipe kembalian:** Metode mengembalikan objek protobuf `SymbolsTotalData` (tipe Python cocok dengan tipe field).

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan jumlah total simbol

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Hitung semua simbol
        data_all = await account.symbols_total(selected_only=False)
        print(f"Total simbol tersedia: {data_all.total}")

        # Hitung simbol Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Simbol Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Bandingkan Market Watch vs semua simbol

```python
async def compare_symbol_counts(account: MT5Account):
    """Bandingkan Market Watch vs semua simbol yang tersedia"""
    # Dapatkan jumlah
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistik Simbol:")
    print(f"  Semua tersedia: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Tidak di Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Penggunaan:
stats = await compare_symbol_counts(account)
```

### 3) Periksa apakah simbol tersedia

```python
async def has_symbols(account: MT5Account) -> bool:
    """Periksa apakah ada simbol yang tersedia"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} simbol tersedia")
        return True
    else:
        print("[WARNING] Tidak ada simbol tersedia")
        return False

# Penggunaan:
if await has_symbols(account):
    print("Siap untuk trading")
```

### 4) Pantau perubahan jumlah simbol

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Pantau perubahan pada jumlah simbol"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Simbol ditambahkan ke Market Watch: {count} total")
                else:
                    print(f"[-] Simbol dihapus dari Market Watch: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} simbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validasi sebelum iterasi

```python
async def iterate_symbols_safe(account: MT5Account):
    """Iterasi simbol dengan aman disertai validasi"""
    # Periksa jumlah terlebih dahulu
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Tidak ada simbol di Market Watch")
        return []

    print(f"[OK] Ditemukan {data.total} simbol")

    # Sekarang aman untuk iterasi
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Penggunaan:
symbols = await iterate_symbols_safe(account)
print(f"Simbol: {symbols}")
```

### 6) Hitung penggunaan Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Hitung statistik penggunaan Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nPenggunaan Market Watch:")
    print(f"  Menggunakan {used} dari {total} simbol ({usage_pct:.1f}%)")

    return result

# Penggunaan:
usage = await calculate_mw_usage(account)
```

### 7) Tunggu simbol dimuat

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Tunggu hingga jumlah minimum simbol tersedia"""
    import time
    start_time = time.time()

    print(f"Menunggu setidaknya {min_symbols} simbol...")

    while True:
        # Periksa timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: simbol tidak dimuat setelah {timeout_seconds}s")

        # Periksa jumlah simbol
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} simbol dimuat")
            return count

        print(f"[INFO] Menunggu... ({count} simbol)")
        await asyncio.sleep(check_interval)

# Penggunaan:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Catat statistik simbol

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Catat statistik simbol yang komprehensif"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTIK SIMBOL")
    logging.info("=" * 60)
    logging.info(f"Total simbol tersedia: {all_data.total}")
    logging.info(f"Simbol Market Watch: {mw_data.total}")
    logging.info(f"Simbol tersembunyi: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Penggunaan:
await log_symbol_statistics(account)
```

---

## Pola Umum

### Pemeriksaan jumlah cepat

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Dapatkan jumlah simbol Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validasi simbol dimuat

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Periksa apakah simbol sudah dimuat"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Lihat juga

* [symbol_params_many](./symbol_params_many.md) - Dapatkan parameter komprehensif untuk semua simbol (DIREKOMENDASIKAN untuk iterasi)
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol berdasarkan indeks
* [symbol_exist](./symbol_exist.md) - Periksa apakah simbol tertentu ada
* [symbol_select](./symbol_select.md) - Tambah/hapus simbol dari Market Watch
