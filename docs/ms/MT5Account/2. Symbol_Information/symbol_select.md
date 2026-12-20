# Tambah atau Buang Simbol daripada Market Watch

> **Permintaan:** tambah atau buang simbol daripada tetingkap Market Watch untuk menjadikannya tersedia bagi dagangan dan langganan data.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_select(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolSelect` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Tambah atau buang simbol daripada tetingkap Market Watch (menjadikan simbol tersedia/tidak tersedia untuk dagangan dan langganan).
* **Mengapa anda perlukannya.** Diperlukan sebelum berdagang atau melanggan data simbol - MT5 hanya membenarkan operasi pada simbol dalam Market Watch.
* **Bila hendak guna.** Sebelum sebarang operasi dagangan atau langganan data untuk simbol; apabila membersihkan simbol yang tidak digunakan.

---

## 🎯 Tujuan

Gunakannya untuk mengurus Market Watch:

* Tambah simbol ke Market Watch sebelum berdagang
* Dayakan simbol untuk langganan sebut harga
* Buang simbol yang tidak digunakan untuk mengurangkan overhed
* Sediakan persekitaran dagangan secara aturcara
* Bersihkan Market Watch selepas sesi dagangan
* Sahkan ketersediaan simbol untuk operasi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Mesej permintaan:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Mesej balasan:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Input

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (diperlukan)      | Nama simbol (cth. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (diperlukan)     | `True` = tambah ke Market Watch, `False` = buang        |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

---

## ⬆️ Output

| Medan     | Jenis  | Jenis Python | Penerangan                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` jika operasi berjaya, `False` jika gagal          |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolSelectData` dengan status kejayaan.

---

## 🧱 Enum berkaitan

Tiada enum digunakan oleh kaedah ini.

---

## 🧩 Nota & Petua

* **Diperlukan sebelum berdagang:** Simbol MESTI berada dalam Market Watch sebelum anda boleh berdagangnya atau melanggan datanya.
* **Operasi idempoten:** Menambah simbol yang sudah dipilih atau membuang simbol yang sudah dibuang mengembalikan kejayaan.
* **Simbol tidak wujud:** Memilih simbol yang tidak wujud mengembalikan `success=False`.
* **Pengurusan Market Watch:** Gunakan ini untuk mengurus secara aturcara simbol mana yang kelihatan dalam MT5.
* **Prestasi:** Membuang simbol yang tidak digunakan daripada Market Watch boleh meningkatkan prestasi dan mengurangkan trafik rangkaian.
* **Kumpulan simbol:** Sesetengah broker menyusun simbol kepada kumpulan - pastikan nama simbol tepat termasuk suffiks.
* **Sensitif huruf besar/kecil:** Nama simbol sensitif huruf besar/kecil (biasanya huruf besar).
* **Penunjuk kejayaan:** Sentiasa semak `data.success` untuk mengesahkan operasi selesai dengan jayanya.

---

## 🔗 Contoh Penggunaan

### 1) Tambah simbol ke Market Watch (DISYORKAN)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Tambah simbol ke Market Watch sebelum berdagang"""

    # Tambah simbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} ditambah ke Market Watch")
        return True
    else:
        print(f"Gagal menambah {symbol} ke Market Watch")
        return False

# Penggunaan
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Buang simbol daripada Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Buang simbol daripada Market Watch untuk membersihkan"""

    # Buang simbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} dibuang daripada Market Watch")
        return True
    else:
        print(f"Gagal membuang {symbol}")
        return False

# Penggunaan
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Tambah berbilang simbol dengan pengendalian error

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Tambah berbilang simbol ke Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nDitambah: {len(results['added'])}, Gagal: {len(results['failed'])}")
    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Sediakan persekitaran dagangan

```python
async def setup_trading_symbols(account: MT5Account):
    """Sediakan simbol sebelum sesi dagangan"""

    # Takrifkan simbol yang diperlukan
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Menyediakan persekitaran dagangan...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} sedia")
        else:
            print(f"  {symbol} GAGAL - semak nama simbol")
            return False

    print("Semua simbol sedia untuk berdagang!")
    return True

# Penggunaan
if await setup_trading_symbols(account):
    print("Memulakan strategi dagangan...")
```

### 5) Bersihkan simbol yang tidak digunakan

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Buang semua simbol kecuali yang ditentukan"""

    # Dapatkan semua simbol yang kini dalam Market Watch

    # Dapatkan jumlah simbol
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Mula-mula kumpul semua nama: indeks beralih apabila simbol dibuang,
    # jadi jangan buang semasa melelar senarai mengikut indeks.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Kemudian buang, dalam gelung berasingan, yang tiada dalam senarai simpanan
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Dibuang: {symbol}")

    print(f"\nDibuang {len(removed)} simbol daripada Market Watch")
    return removed

# Penggunaan
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Sahkan pemilihan simbol dengan timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Pilih simbol dengan timeout"""

    # Kira deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "ditambah ke" if select else "dibuang daripada"
        verb = "menambah" if select else "membuang"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Gagal {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout atau error memilih {symbol}: {e}")
        return False

# Penggunaan
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Sediakan simbol untuk strategi

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Sediakan Market Watch untuk strategi dagangan

    Args:
        strategy_symbols: Dict bagi {symbol: should_select}
    """

    print("Mengkonfigurasi Market Watch untuk strategi...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Menambah" if should_select else "Membuang"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "ke" if should_select else "daripada"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nKeputusan: {success_count} berjaya, {fail_count} gagal")

    if fail_count > 0:
        print("WARNING: Sesetengah simbol gagal - semak nama simbol")
        return False

    return True

# Penggunaan
strategy_config = {
    "EURUSD": True,   # Tambah
    "GBPUSD": True,   # Tambah
    "USDJPY": True,   # Tambah
    "XAUUSD": False,  # Buang
    "BTCUSD": False   # Buang
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch berjaya dikonfigurasikan!")
```

---

## 📚 Lihat juga

* [symbol_exist](./symbol_exist.md) - Semak sama ada simbol wujud pada pelayan
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol mengikut indeks
* [symbols_total](./symbols_total.md) - Dapatkan jumlah bilangan simbol
* [symbol_info_tick](./symbol_info_tick.md) - Dapatkan data tick simbol (memerlukan simbol dipilih dahulu)
