# Dapatkan Sifat String Simbol

> **Permintaan:** dapatkan nilai sifat jenis string untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_string(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoString` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan satu nilai sifat jenis string untuk simbol (DESCRIPTION, CURRENCY_BASE, PATH, dll.).
* **Mengapa anda perlukannya.** Dapatkan sifat teks simbol tertentu seperti kod mata wang, keterangan, dan metadata.
* **Bila hendak guna.** Gunakan `symbol_params_many()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat string simbol tertentu:

* Dapatkan keterangan simbol dan nama paparan
* Dapatkan kod mata wang (base, profit, margin)
* Semak laluan simbol dan pengkategorian
* Dapatkan maklumat exchange dan ISIN
* Tanya formula dan metadata simbol
* Semak maklumat bank dan negara

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Mesej permintaan:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Mesej balasan:**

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

| Parameter   | Jenis                            | Penerangan                                     |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (diperlukan)               | Nama simbol                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Sifat untuk diambil (DESCRIPTION, PATH, dll.) |
| `deadline`    | `datetime` (pilihan)             | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Medan   | Jenis    | Jenis Python | Penerangan                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Nilai string bagi sifat            |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolInfoStringData` dengan medan `value` yang mengandungi sifat yang diminta.

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, guna laluan enum penuh daripada modul market_info.

### `SymbolInfoStringProperty`

Ditakrifkan dalam `mt5-term-api-market-info.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Asas simbol |
| `SYMBOL_CATEGORY` | 1 | Kategori simbol |
| `SYMBOL_COUNTRY` | 2 | Negara simbol |
| `SYMBOL_SECTOR_NAME` | 3 | Nama sektor |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nama industri |
| `SYMBOL_CURRENCY_BASE` | 5 | Mata wang base |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Mata wang profit |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Mata wang margin |
| `SYMBOL_BANK` | 8 | Bank feeder |
| `SYMBOL_DESCRIPTION` | 9 | Keterangan simbol |
| `SYMBOL_EXCHANGE` | 10 | Nama exchange |
| `SYMBOL_FORMULA` | 11 | Formula untuk simbol custom |
| `SYMBOL_ISIN` | 12 | Kod ISIN |
| `SYMBOL_PAGE` | 13 | URL halaman web |
| `SYMBOL_PATH` | 14 | Laluan simbol dalam pokok simbol |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan keterangan simbol
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Keterangan: {desc.value}")

# Dapatkan pasangan mata wang
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pasangan: {base.value}/{profit.value}")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Akses nilai:** Objek `SymbolInfoStringData` yang dikembalikan mempunyai medan `.value` yang mengandungi string.
* **Sifat mata wang:** CURRENCY_BASE, CURRENCY_PROFIT, dan CURRENCY_MARGIN penting untuk pengiraan margin dan keuntungan.
* **Format laluan:** SYMBOL_PATH menggunakan pemisah backslash (cth. "Forex\\Majors\\EURUSD").
* **Nilai kosong:** Sesetengah sifat mungkin mengembalikan string kosong jika tidak ditetapkan oleh broker.
* **Kod ISIN:** Hanya tersedia untuk sekuriti seperti saham dan bon.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan keterangan simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan keterangan simbol
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Keterangan: {result.value}")  # Output: Keterangan: Euro vs US Dollar
```

### 2) Dapatkan triplet mata wang (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan ketiga-tiga kod mata wang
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

print(f"Mata Wang XAUUSD:")
print(f"  Asas: {base.value}")      # XAU (Emas)
print(f"  Keuntungan: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Dapatkan laluan simbol dan hurai hierarki

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Hurai hierarki laluan
path = result.value
folders = path.split("\\")

print(f"Laluan Simbol: {path}")
print(f"Hierarki: {' > '.join(folders)}")
# Output: Hierarki: Forex > Majors > EURUSD
```

### 4) Dapatkan kod ISIN untuk saham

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

### 5) Dapatkan nama exchange

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Bursa: {result.value}")
```

### 6) Paparkan metadata simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Paparkan metadata string menyeluruh untuk simbol"""

    # Dapatkan keterangan
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Dapatkan laluan
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Dapatkan mata wang
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadata Simbol: {symbol}")
    print(f"  Keterangan: {desc.value}")
    print(f"  Laluan: {path.value}")
    print(f"  Mata wang asas: {base_curr.value}")
    print(f"  Mata wang keuntungan: {profit_curr.value}")

# Penggunaan
await display_symbol_metadata(account, "EURUSD")
```

### 7) Dapatkan simbol dengan timeout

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
    print(f"Keterangan: {result.value}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double
* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan sifat integer
* [symbol_params_many](./symbol_params_many.md) - Dapatkan semua parameter simbol sekali gus
