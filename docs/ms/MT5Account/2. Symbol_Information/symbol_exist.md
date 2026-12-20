# Semak Sama Ada Simbol Wujud

> **Permintaan:** semak sama ada simbol dengan nama yang ditentukan wujud pada platform dagangan.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_exist(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolExist` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Semak sama ada simbol wujud dan sama ada ia standard atau custom.
* **Mengapa anda perlukannya.** Sahkan nama simbol sebelum berdagang atau menanya data.
* **Bila hendak guna.** Gunakan ini sebelum berdagang atau melanggan data simbol.

---

## 🎯 Tujuan

Gunakannya untuk mengesahkan simbol:

* Semak sama ada simbol wujud pada platform
* Kenal pasti simbol standard vs custom
* Sahkan input pengguna
* Elakkan error apabila menanya simbol yang tidak wujud
* Pengesahan pra-dagangan

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesej permintaan:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (diperlukan)      | Nama simbol untuk disemak                               |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

---

## ⬆️ Output - `SymbolExistData`

| Medan       | Jenis  | Jenis Python | Penerangan                                       |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True jika simbol wujud                           |
| `is_custom` | `bool` | `bool`      | True jika simbol adalah custom (bukan standard)  |

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara.
* **Sensitif huruf besar/kecil:** Nama simbol sensitif huruf besar/kecil.

---

## 🔗 Contoh Penggunaan

### 1) Semak sama ada simbol wujud

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD wujud ({symbol_type})")
    else:
        print("[ERROR] EURUSD tidak wujud")
```

### 2) Sahkan simbol sebelum berdagang

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Sahkan simbol wujud sebelum berdagang"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Simbol {symbol} tidak wujud")
        return False

    print(f"[OK] Simbol {symbol} disahkan")
    return True

# Penggunaan:
if await validate_symbol(account, "EURUSD"):
    # Letak dagangan
    pass
```

### 3) Semak berbilang simbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Semak simbol mana yang wujud"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Cetak keputusan
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'wujud' if exists else 'tidak dijumpai'}")

    return results

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Tapis simbol sah

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Tapis simbol yang tidak wujud"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} daripada {len(symbols)} simbol adalah sah")
    return valid_symbols

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Kenal pasti simbol custom

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Dapatkan jenis simbol (standard/custom/tidak dijumpai)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Penggunaan:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Jenis EURUSD: {symbol_type}")
```

---

## Corak Lazim

### Semakan kewujudan pantas

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Semakan pantas sama ada simbol wujud"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Lihat juga

* [symbols_total](./symbols_total.md) - Dapatkan jumlah bilangan simbol
* [symbol_name](./symbol_name.md) - Dapatkan nama simbol mengikut indeks
* [symbol_select](./symbol_select.md) - Tambah/buang simbol daripada Market Watch
