# Memeriksa apakah Simbol Ada

> **Permintaan:** memeriksa apakah simbol dengan nama tertentu ada pada platform trading.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_exist(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolExist` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Memeriksa apakah suatu simbol ada dan apakah bersifat standar atau custom.
* **Mengapa Anda membutuhkannya.** Memvalidasi nama simbol sebelum trading atau mengkueri data.
* **Kapan menggunakannya.** Gunakan ini sebelum trading atau berlangganan data simbol.

---

## 🎯 Tujuan

Gunakan untuk memvalidasi simbol:

* Memeriksa apakah simbol ada di platform
* Mengidentifikasi simbol standar vs custom
* Memvalidasi input pengguna
* Mencegah error saat mengkueri simbol yang tidak ada
* Validasi pra-trade

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pesan permintaan:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Pesan balasan:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (wajib)           | Nama simbol yang akan diperiksa                         |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                    |

---

## ⬆️ Output - `SymbolExistData`

| Field       | Type   | Python Type | Description                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True jika simbol ada                             |
| `is_custom` | `bool` | `bool`      | True jika simbol bersifat custom (bukan standar) |

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien.
* **Case sensitive:** Nama simbol bersifat case-sensitive.

---

## 🔗 Contoh penggunaan

### 1) Memeriksa apakah simbol ada

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD ada ({symbol_type})")
    else:
        print("[ERROR] EURUSD tidak ada")
```

### 2) Memvalidasi simbol sebelum trading

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Memvalidasi simbol ada sebelum trading"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Simbol {symbol} tidak ada")
        return False

    print(f"[OK] Simbol {symbol} tervalidasi")
    return True

# Penggunaan:
if await validate_symbol(account, "EURUSD"):
    # Pasang trade
    pass
```

### 3) Memeriksa beberapa simbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Memeriksa simbol mana yang ada"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Cetak hasil
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ada' if exists else 'tidak ditemukan'}")

    return results

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Memfilter simbol yang valid

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Menyaring simbol yang tidak ada"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} dari {len(symbols)} simbol valid")
    return valid_symbols

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Mengidentifikasi simbol custom

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Mendapatkan tipe simbol (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Penggunaan:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Tipe EURUSD: {symbol_type}")
```

---

## Pola Umum

### Pemeriksaan keberadaan cepat

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Pemeriksaan cepat apakah simbol ada"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Lihat juga

* [symbols_total](./symbols_total.md) - Mendapatkan jumlah total simbol
* [symbol_name](./symbol_name.md) - Mendapatkan nama simbol berdasarkan index
* [symbol_select](./symbol_select.md) - Menambah/menghapus simbol dari Market Watch
