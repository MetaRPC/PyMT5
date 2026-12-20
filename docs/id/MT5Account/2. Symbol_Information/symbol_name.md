# Dapatkan Nama Simbol berdasarkan Indeks

> **Permintaan:** ambil nama simbol berdasarkan posisi indeks.

**Informasi API:**

* **API low-level:** `MT5Account.symbol_name(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolName` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Client low-level (generated):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Ambil nama simbol berdasarkan posisi indeks numeriknya dalam daftar simbol.
* **Mengapa Anda membutuhkannya.** Enumerasi simbol secara berurutan, iterasi melalui simbol yang tersedia secara programatis.
* **Kapan menggunakannya.** Gunakan dengan `symbols_total()` untuk iterasi semua simbol atau simbol Market Watch.

---

## 🎯 Tujuan

Gunakan untuk enumerasi simbol:

* Iterasi melalui semua simbol yang tersedia
* Dapatkan simbol Market Watch berdasarkan posisi
* Bangun daftar simbol secara programatis
* Terapkan UI pemilihan simbol
* Temukan instrumen trading yang tersedia
* Petakan posisi indeks ke nama simbol

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang rinci dengan contoh, lihat:
**-> [symbol_name - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Signature Metode

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Pesan permintaan:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Pesan balasan:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (wajib)           | Indeks simbol (berbasis nol, dimulai dari 0)            |
| `selected`    | `bool` (wajib)          | True = hanya Market Watch, False = semua simbol tersedia |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                  |

---

## ⬆️ Output

| Field  | Type     | Python Type | Description                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nama simbol pada indeks tertentu   |

**Nilai kembalian:** Metode mengembalikan objek `SymbolNameData` dengan field `name` yang berisi nama simbol.

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Akses nilainya:** Objek yang dikembalikan memiliki field `.name` yang berisi string nama simbol.
* **Rentang indeks:** Indeks yang valid adalah 0 hingga `symbols_total() - 1`. Indeks di luar rentang akan memunculkan error.
* **Selected vs semua:** Gunakan `selected=True` untuk simbol Market Watch, `selected=False` untuk semua simbol broker.
* **Ketergantungan urutan:** Urutan simbol dapat berubah antar panggilan jika Market Watch dimodifikasi.
* **Pengindeksan berbasis nol:** Simbol pertama berada di indeks 0, bukan 1.
* **Gabungkan dengan symbols_total:** Selalu panggil `symbols_total()` terlebih dahulu untuk mendapatkan rentang indeks yang valid.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan semua simbol Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Dapatkan daftar semua simbol di Market Watch"""

    # Dapatkan jumlah total simbol Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Ditemukan {total} simbol di Market Watch")

    # Iterasi dan kumpulkan semua nama simbol
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Penggunaan
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Simbol Market Watch: {mw_symbols}")
```

### 2) Dapatkan semua simbol yang tersedia dari broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Dapatkan daftar SEMUA simbol yang tersedia dari broker"""

    # Dapatkan jumlah total semua simbol
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Ditemukan {total} total simbol dari broker")

    # Iterasi dan kumpulkan semua nama simbol
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Penggunaan
all_symbols = await get_all_broker_symbols(account)
print(f"Total simbol tersedia: {len(all_symbols)}")
```

### 3) Cetak 10 simbol Market Watch pertama

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Tampilkan N simbol pertama dari Market Watch"""

    print(f"{count} simbol Market Watch pertama:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Indeks {i}: {e}")
            break

# Penggunaan
await print_first_symbols(account, count=10)
```

### 4) Temukan simbol yang cocok dengan pola

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Temukan simbol yang cocok dengan pola teks"""

    # Dapatkan jumlah total
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Cari simbol yang cocok
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Penggunaan
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Ditemukan {len(usd_symbols)} simbol mengandung 'USD': {usd_symbols}")
```

### 5) Bandingkan Market Watch vs semua simbol yang tersedia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Bandingkan simbol Market Watch dengan semua simbol yang tersedia"""

    # Dapatkan simbol Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Dapatkan semua simbol broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statistik Simbol:")
    print(f"  Market Watch: {mw_total} simbol")
    print(f"  Tersedia dari broker: {all_total} simbol")
    print(f"  Tidak di Market Watch: {all_total - mw_total} simbol")

# Penggunaan
await compare_symbol_lists(account)
```

### 6) Dapatkan simbol dengan penanganan error

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Dapatkan simbol dengan penanganan error yang kuat"""

    symbols = []

    try:
        # Dapatkan jumlah total
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterasi dengan penanganan error
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error mendapatkan simbol pada indeks {i}: {e}")
                # Lanjutkan dengan simbol berikutnya
                continue

        print(f"Berhasil mengambil {len(symbols)} dari {total} simbol")

    except Exception as e:
        print(f"Error mendapatkan jumlah simbol: {e}")

    return symbols

# Penggunaan
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Dapatkan nama simbol dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Tetapkan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Simbol pertama: {symbol_data.name}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 8) Bangun dictionary simbol dengan metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Bangun dictionary yang memetakan indeks ke info simbol"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Dapatkan info tambahan
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Penggunaan
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Lihat juga

* [symbols_total](./symbols_total.md) - Dapatkan jumlah total simbol (gunakan sebelum memanggil symbol_name)
* [symbol_exist](./symbol_exist.md) - Periksa apakah simbol tertentu ada
* [symbol_select](./symbol_select.md) - Tambah/hapus simbol dari Market Watch
