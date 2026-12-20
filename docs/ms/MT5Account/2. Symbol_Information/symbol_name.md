# Dapatkan Nama Simbol mengikut Indeks

> **Permintaan:** dapatkan nama simbol mengikut kedudukan indeks.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_name(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolName` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan nama simbol mengikut kedudukan indeks berangkanya dalam senarai simbol.
* **Mengapa anda perlukannya.** Enumerat simbol secara berurutan, lelar melalui simbol yang tersedia secara aturcara.
* **Bila hendak guna.** Gunakan dengan `symbols_total()` untuk melelar semua simbol atau simbol Market Watch.

---

## 🎯 Tujuan

Gunakannya untuk mengenumerat simbol:

* Lelar melalui semua simbol yang tersedia
* Dapatkan simbol Market Watch mengikut kedudukan
* Bina senarai simbol secara aturcara
* Laksanakan UI pemilihan simbol
* Temui instrumen dagangan yang tersedia
* Petakan kedudukan indeks kepada nama simbol

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Mesej permintaan:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (diperlukan)      | Indeks simbol (berasaskan sifar, bermula pada 0)        |
| `selected`    | `bool` (diperlukan)     | True = Market Watch sahaja, False = semua simbol yang tersedia |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

---

## ⬆️ Output

| Medan  | Jenis    | Jenis Python | Penerangan                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nama simbol pada indeks yang ditentukan |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolNameData` dengan medan `name` yang mengandungi nama simbol.

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Akses nilai:** Objek yang dikembalikan mempunyai medan `.name` yang mengandungi string nama simbol.
* **Julat indeks:** Indeks sah ialah 0 hingga `symbols_total() - 1`. Indeks di luar julat akan menimbulkan error.
* **Dipilih vs semua:** Gunakan `selected=True` untuk simbol Market Watch, `selected=False` untuk semua simbol broker.
* **Kebergantungan susunan:** Susunan simbol mungkin berubah antara panggilan jika Market Watch diubah suai.
* **Pengindeksan berasaskan sifar:** Simbol pertama berada pada indeks 0, bukan 1.
* **Gabungkan dengan symbols_total:** Sentiasa panggil `symbols_total()` dahulu untuk mendapatkan julat indeks yang sah.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan semua simbol Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Dapatkan senarai semua simbol dalam Market Watch"""

    # Dapatkan jumlah bilangan simbol Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Menjumpai {total} simbol dalam Market Watch")

    # Lelar dan kumpul semua nama simbol
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Penggunaan
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Simbol Market Watch: {mw_symbols}")
```

### 2) Dapatkan semua simbol yang tersedia daripada broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Dapatkan senarai SEMUA simbol yang tersedia daripada broker"""

    # Dapatkan jumlah bilangan semua simbol
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Menjumpai {total} jumlah simbol daripada broker")

    # Lelar dan kumpul semua nama simbol
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Penggunaan
all_symbols = await get_all_broker_symbols(account)
print(f"Jumlah simbol tersedia: {len(all_symbols)}")
```

### 3) Cetak 10 simbol Market Watch pertama

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Paparkan N simbol pertama daripada Market Watch"""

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

### 4) Cari simbol yang sepadan dengan corak

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Cari simbol yang sepadan dengan corak teks"""

    # Dapatkan jumlah bilangan
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Cari simbol yang sepadan
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Penggunaan
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Menjumpai {len(usd_symbols)} simbol mengandungi 'USD': {usd_symbols}")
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
    print(f"  Tersedia daripada broker: {all_total} simbol")
    print(f"  Tiada dalam Market Watch: {all_total - mw_total} simbol")

# Penggunaan
await compare_symbol_lists(account)
```

### 6) Dapatkan simbol dengan pengendalian error

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Dapatkan simbol dengan pengendalian error yang mantap"""

    symbols = []

    try:
        # Dapatkan jumlah bilangan
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Lelar dengan pengendalian error
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error mendapatkan simbol pada indeks {i}: {e}")
                # Teruskan dengan simbol seterusnya
                continue

        print(f"Berjaya mendapatkan {len(symbols)} daripada {total} simbol")

    except Exception as e:
        print(f"Error mendapatkan bilangan simbol: {e}")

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

### 8) Bina kamus simbol dengan metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Bina kamus yang memetakan indeks kepada maklumat simbol"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Dapatkan maklumat tambahan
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

* [symbols_total](./symbols_total.md) - Dapatkan jumlah bilangan simbol (guna sebelum memanggil symbol_name)
* [symbol_exist](./symbol_exist.md) - Semak sama ada simbol tertentu wujud
* [symbol_select](./symbol_select.md) - Tambah/buang simbol daripada Market Watch
