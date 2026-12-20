# Mendapatkan Properti String Simbol

> **Permintaan:** mengambil nilai properti bertipe string untuk suatu simbol.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_info_string(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoString` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Mengambil satu nilai properti bertipe string untuk suatu simbol (DESCRIPTION, CURRENCY_BASE, PATH, dll.).
* **Mengapa Anda membutuhkannya.** Mendapatkan properti teks simbol tertentu seperti kode mata uang, deskripsi, dan metadata.
* **Kapan menggunakannya.** Gunakan `symbol_params_many()` untuk banyak properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti string simbol tertentu:

* Mendapatkan deskripsi simbol dan nama tampilan
* Mengambil kode mata uang (base, profit, margin)
* Memeriksa path simbol dan kategorisasi
* Mendapatkan informasi exchange dan ISIN
* Mengkueri formula dan metadata simbol
* Memeriksa informasi bank dan negara

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Pesan permintaan:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Input

| Parameter   | Type                             | Description                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (wajib)                    | Nama simbol                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Properti yang akan diambil (DESCRIPTION, PATH, dll.) |
| `deadline`    | `datetime` (opsional)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field   | Type     | Python Type | Description                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Nilai string dari properti         |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolInfoStringData` dengan field `value` yang berisi properti yang diminta.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, gunakan path enum penuh dari modul market_info.

### `SymbolInfoStringProperty`

Didefinisikan di `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Basis simbol |
| `SYMBOL_CATEGORY` | 1 | Kategori simbol |
| `SYMBOL_COUNTRY` | 2 | Negara simbol |
| `SYMBOL_SECTOR_NAME` | 3 | Nama sektor |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nama industri |
| `SYMBOL_CURRENCY_BASE` | 5 | Mata uang basis |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Mata uang keuntungan |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Mata uang margin |
| `SYMBOL_BANK` | 8 | Bank penyedia kuotasi |
| `SYMBOL_DESCRIPTION` | 9 | Deskripsi simbol |
| `SYMBOL_EXCHANGE` | 10 | Nama exchange |
| `SYMBOL_FORMULA` | 11 | Formula untuk simbol custom |
| `SYMBOL_ISIN` | 12 | Kode ISIN |
| `SYMBOL_PAGE` | 13 | URL halaman web |
| `SYMBOL_PATH` | 14 | Path simbol dalam pohon simbol |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil deskripsi simbol
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Deskripsi: {desc.value}")

# Ambil pasangan mata uang
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pasangan: {base.value}/{profit.value}")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Mengakses nilai:** Objek `SymbolInfoStringData` yang dikembalikan memiliki field `.value` yang berisi string.
* **Properti mata uang:** CURRENCY_BASE, CURRENCY_PROFIT, dan CURRENCY_MARGIN penting untuk perhitungan margin dan keuntungan.
* **Format path:** SYMBOL_PATH menggunakan pemisah backslash (mis., "Forex\\Majors\\EURUSD").
* **Nilai kosong:** Beberapa properti dapat mengembalikan string kosong jika tidak diatur oleh broker.
* **Kode ISIN:** Hanya tersedia untuk sekuritas seperti saham dan obligasi.

---

## 🔗 Contoh penggunaan

### 1) Mendapatkan deskripsi simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil deskripsi simbol
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Deskripsi: {result.value}")  # Output: Deskripsi: Euro vs US Dollar
```

### 2) Mendapatkan triplet mata uang (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil ketiga kode mata uang
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Mata Uang XAUUSD:")
print(f"  Basis: {base.value}")      # XAU (Emas)
print(f"  Keuntungan: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Mendapatkan path simbol dan mengurai hierarki

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Uraikan hierarki path
path = result.value
folders = path.split("\\")

print(f"Jalur Simbol: {path}")
print(f"Hierarki: {' > '.join(folders)}")
# Output: Hierarki: Forex > Majors > EURUSD
```

### 4) Mendapatkan kode ISIN untuk saham

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN AAPL: {result.value}")
else:
    print("ISIN tidak tersedia")
```

### 5) Mendapatkan nama exchange

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Bursa: {result.value}")
```

### 6) Menampilkan metadata simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Menampilkan metadata string yang komprehensif untuk suatu simbol"""

    # Ambil deskripsi
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Ambil path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Ambil mata uang
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadata Simbol: {symbol}")
    print(f"  Deskripsi: {desc.value}")
    print(f"  Jalur: {path.value}")
    print(f"  Mata Uang Basis: {base_curr.value}")
    print(f"  Mata Uang Keuntungan: {profit_curr.value}")

# Penggunaan
await display_symbol_metadata(account, "EURUSD")
```

### 7) Mendapatkan simbol dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Deskripsi: {result.value}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Mendapatkan properti double
* [symbol_info_integer](./symbol_info_integer.md) - Mendapatkan properti integer
* [symbol_params_many](./symbol_params_many.md) - Mendapatkan semua parameter simbol sekaligus
