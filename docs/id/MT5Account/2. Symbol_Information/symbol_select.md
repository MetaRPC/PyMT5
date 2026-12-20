# Tambah atau Hapus Simbol dari Market Watch

> **Permintaan:** tambah atau hapus simbol dari jendela Market Watch untuk membuatnya tersedia bagi trading dan langganan data.

**Informasi API:**

* **API low-level:** `MT5Account.symbol_select(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolSelect` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Client low-level (generated):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Tambah atau hapus simbol dari jendela Market Watch (membuat simbol tersedia/tidak tersedia untuk trading dan langganan).
* **Mengapa Anda membutuhkannya.** Diperlukan sebelum trading atau berlangganan data simbol - MT5 hanya mengizinkan operasi pada simbol di Market Watch.
* **Kapan menggunakannya.** Sebelum operasi trading apa pun atau langganan data untuk sebuah simbol; saat membersihkan simbol yang tidak terpakai.

---

## 🎯 Tujuan

Gunakan untuk mengelola Market Watch:

* Tambahkan simbol ke Market Watch sebelum trading
* Aktifkan simbol untuk langganan kuotasi
* Hapus simbol yang tidak terpakai untuk mengurangi overhead
* Siapkan lingkungan trading secara programatis
* Bersihkan Market Watch setelah sesi trading
* Verifikasi ketersediaan simbol untuk operasi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang rinci dengan contoh, lihat:
**-> [symbol_select - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Signature Metode

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Pesan permintaan:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Pesan balasan:**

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

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (wajib)           | Nama simbol (misalnya, "EURUSD", "BTCUSD")              |
| `select`      | `bool` (wajib)          | `True` = tambahkan ke Market Watch, `False` = hapus     |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                  |

---

## ⬆️ Output

| Field     | Type   | Python Type | Description                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` jika operasi berhasil, `False` jika gagal         |

**Nilai kembalian:** Metode mengembalikan objek `SymbolSelectData` dengan status keberhasilan.

---

## 🧱 Enum terkait

Tidak ada enum yang digunakan oleh metode ini.

---

## 🧩 Catatan & Tips

* **Diperlukan sebelum trading:** Simbol HARUS ada di Market Watch sebelum Anda dapat men-trade-nya atau berlangganan datanya.
* **Operasi idempoten:** Menambahkan simbol yang sudah terpilih atau menghapus simbol yang sudah dihapus mengembalikan success.
* **Simbol yang tidak ada:** Memilih simbol yang tidak ada mengembalikan `success=False`.
* **Pengelolaan Market Watch:** Gunakan ini untuk mengelola secara programatis simbol mana yang terlihat di MT5.
* **Performa:** Menghapus simbol yang tidak terpakai dari Market Watch dapat meningkatkan performa dan mengurangi lalu lintas jaringan.
* **Grup simbol:** Beberapa broker mengatur simbol ke dalam grup - pastikan nama simbol persis termasuk sufiks.
* **Case sensitive:** Nama simbol bersifat case-sensitive (biasanya huruf besar).
* **Indikator keberhasilan:** Selalu periksa `data.success` untuk memverifikasi operasi selesai dengan sukses.

---

## 🔗 Contoh Penggunaan

### 1) Tambahkan simbol ke Market Watch (DIREKOMENDASIKAN)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Tambahkan simbol ke Market Watch sebelum trading"""

    # Tambahkan simbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} ditambahkan ke Market Watch")
        return True
    else:
        print(f"Gagal menambahkan {symbol} ke Market Watch")
        return False

# Penggunaan
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Hapus simbol dari Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Hapus simbol dari Market Watch untuk membersihkan"""

    # Hapus simbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} dihapus dari Market Watch")
        return True
    else:
        print(f"Gagal menghapus {symbol}")
        return False

# Penggunaan
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Tambahkan beberapa simbol dengan penanganan error

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Tambahkan beberapa simbol ke Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nDitambahkan: {len(results['added'])}, Gagal: {len(results['failed'])}")
    return results

# Penggunaan
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Siapkan lingkungan trading

```python
async def setup_trading_symbols(account: MT5Account):
    """Siapkan simbol sebelum sesi trading"""

    # Definisikan simbol yang diperlukan
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Menyiapkan lingkungan trading...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} siap")
        else:
            print(f"  {symbol} GAGAL - periksa nama simbol")
            return False

    print("Semua simbol siap untuk trading!")
    return True

# Penggunaan
if await setup_trading_symbols(account):
    print("Memulai strategi trading...")
```

### 5) Bersihkan simbol yang tidak terpakai

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Hapus semua simbol kecuali yang ditentukan"""

    # Dapatkan semua simbol yang saat ini ada di Market Watch

    # Dapatkan total simbol
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Pertama kumpulkan semua nama: indeks bergeser saat simbol dihapus,
    # jadi jangan menghapus sambil melakukan iterasi daftar berdasarkan indeks.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Kemudian hapus, dalam loop terpisah, yang tidak ada dalam daftar keep
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Dihapus: {symbol}")

    print(f"\nDihapus {len(removed)} simbol dari Market Watch")
    return removed

# Penggunaan
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Verifikasi pemilihan simbol dengan timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Pilih simbol dengan timeout"""

    # Hitung deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "ditambahkan ke" if select else "dihapus dari"
        verb = "menambahkan" if select else "menghapus"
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

### 7) Siapkan simbol untuk strategi

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Siapkan Market Watch untuk strategi trading

    Args:
        strategy_symbols: Dict berisi {symbol: should_select}
    """

    print("Mengonfigurasi Market Watch untuk strategi...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Menambahkan" if should_select else "Menghapus"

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

        action_word = "ke" if should_select else "dari"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nHasil: {success_count} berhasil, {fail_count} gagal")

    if fail_count > 0:
        print("WARNING: Beberapa simbol gagal - periksa nama simbol")
        return False

    return True

# Penggunaan
strategy_config = {
    "EURUSD": True,   # Tambah
    "GBPUSD": True,   # Tambah
    "USDJPY": True,   # Tambah
    "XAUUSD": False,  # Hapus
    "BTCUSD": False   # Hapus
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch berhasil dikonfigurasi!")
```

---

## 📚 Lihat juga

* [symbol_exist](./symbol_exist.md) - Periksa apakah simbol ada di server
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol berdasarkan indeks
* [symbols_total](./symbols_total.md) - Dapatkan jumlah total simbol
* [symbol_info_tick](./symbol_info_tick.md) - Dapatkan data tick simbol (memerlukan simbol dipilih terlebih dahulu)
