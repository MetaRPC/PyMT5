# Dapatkan Jumlah Bilangan Simbol

> **Permintaan:** jumlah bilangan simbol yang tersedia pada platform dagangan.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbols_total(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolsTotal` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan jumlah bilangan simbol yang tersedia pada platform.
* **Mengapa anda perlukannya.** Semak berapa banyak simbol yang tersedia, sama ada semua simbol atau simbol Market Watch sahaja.
* **Bila hendak guna.** Gunakan untuk bilangan simbol pantas. Untuk lelaran simbol, utamakan `symbol_params_many()` (satu panggilan) berbanding berbilang panggilan `symbol_name()`.

---

## 🎯 Tujuan

Gunakannya untuk mendapatkan bilangan simbol:

* Semak jumlah bilangan simbol pada platform
* Kira simbol dalam Market Watch
* Sahkan ketersediaan simbol
* Semakan pantas sebelum melelar simbol
* Pantau perubahan senarai simbol

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Mesej permintaan:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Mesej balasan:**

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
- Parameter Python `selected_only` memetakan kepada medan protobuf `mode`

---

## 🔽 Input

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (diperlukan)   | True = kira simbol Market Watch sahaja, False = kira semua |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

**Penggunaan:**

```python
from datetime import datetime, timedelta

# Kira semua simbol
data = await account.symbols_total(selected_only=False)

# Kira simbol Market Watch sahaja
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Output - `SymbolsTotalData`

| Medan   | Jenis   | Jenis Python | Penerangan                                       |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Jumlah bilangan simbol                           |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolsTotalData` dengan medan `total`.

---

## 🧱 Enum berkaitan (daripada proto)

Tiada enum digunakan oleh kaedah ini.

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara.
* **Market Watch vs Semua:** `selected_only=True` mengira hanya simbol yang kelihatan dalam Market Watch; `False` mengira semua simbol yang tersedia.
* **Sambungan diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` dahulu.
* **Keselamatan thread:** Selamat untuk dipanggil secara serentak daripada berbilang tugas asyncio.
* **Prestasi:** Ini adalah panggilan ringan - gunakannya dengan bebas untuk pengesahan sebelum operasi.
* **Jenis pulangan:** Kaedah ini mengembalikan objek protobuf `SymbolsTotalData` (jenis Python sepadan dengan jenis medan).

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan jumlah bilangan simbol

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
        # Kira semua simbol
        data_all = await account.symbols_total(selected_only=False)
        print(f"Jumlah simbol tersedia: {data_all.total}")

        # Kira simbol Market Watch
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
    # Dapatkan bilangan
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistik Simbol:")
    print(f"  Semua tersedia: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Tiada dalam Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Penggunaan:
stats = await compare_symbol_counts(account)
```

### 3) Semak sama ada simbol tersedia

```python
async def has_symbols(account: MT5Account) -> bool:
    """Semak sama ada ada simbol yang tersedia"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} simbol tersedia")
        return True
    else:
        print("[WARNING] Tiada simbol tersedia")
        return False

# Penggunaan:
if await has_symbols(account):
    print("Sedia untuk berdagang")
```

### 4) Pantau perubahan bilangan simbol

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Pantau perubahan dalam bilangan simbol"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Simbol ditambah ke Market Watch: {count} jumlah")
                else:
                    print(f"[-] Simbol dibuang daripada Market Watch: {count} jumlah")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} simbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Sahkan sebelum lelaran

```python
async def iterate_symbols_safe(account: MT5Account):
    """Lelar simbol dengan selamat dengan pengesahan"""
    # Semak bilangan dahulu
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Tiada simbol dalam Market Watch")
        return []

    print(f"[OK] Menjumpai {data.total} simbol")

    # Kini selamat untuk melelar
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Penggunaan:
symbols = await iterate_symbols_safe(account)
print(f"Simbol: {symbols}")
```

### 6) Kira penggunaan Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Kira statistik penggunaan Market Watch"""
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
    print(f"  Menggunakan {used} daripada {total} simbol ({usage_pct:.1f}%)")

    return result

# Penggunaan:
usage = await calculate_mw_usage(account)
```

### 7) Tunggu simbol dimuatkan

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Tunggu sehingga bilangan minimum simbol tersedia"""
    import time
    start_time = time.time()

    print(f"Menunggu sekurang-kurangnya {min_symbols} simbol...")

    while True:
        # Semak timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: simbol tidak dimuatkan selepas {timeout_seconds}s")

        # Semak bilangan simbol
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} simbol dimuatkan")
            return count

        print(f"[INFO] Menunggu... ({count} simbol)")
        await asyncio.sleep(check_interval)

# Penggunaan:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Log statistik simbol

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Log statistik simbol yang menyeluruh"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTIK SIMBOL")
    logging.info("=" * 60)
    logging.info(f"Jumlah simbol tersedia: {all_data.total}")
    logging.info(f"Simbol Market Watch: {mw_data.total}")
    logging.info(f"Simbol tersembunyi: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Penggunaan:
await log_symbol_statistics(account)
```

---

## Corak Lazim

### Semakan bilangan pantas

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Dapatkan bilangan simbol Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Sahkan simbol dimuatkan

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Semak sama ada simbol dimuatkan"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Lihat juga

* [symbol_params_many](./symbol_params_many.md) - Dapatkan parameter menyeluruh untuk semua simbol (DISYORKAN untuk lelaran)
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol mengikut indeks
* [symbol_exist](./symbol_exist.md) - Semak sama ada simbol tertentu wujud
* [symbol_select](./symbol_select.md) - Tambah/buang simbol daripada Market Watch
