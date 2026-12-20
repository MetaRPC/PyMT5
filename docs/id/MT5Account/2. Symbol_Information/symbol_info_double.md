# Mendapatkan Properti Double Simbol

> **Permintaan:** mengambil nilai properti bertipe double untuk suatu simbol.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_info_double(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoDouble` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Mengambil satu nilai properti bertipe double untuk suatu simbol (BID, ASK, VOLUME, dll.).
* **Mengapa Anda membutuhkannya.** Mendapatkan properti simbol numerik tertentu tanpa mengambil semua data simbol.
* **Kapan menggunakannya.** Gunakan `symbol_params_many()` untuk banyak properti. Gunakan metode ini untuk kueri properti tunggal.

---

## 🎯 Tujuan

Gunakan untuk mengkueri properti double simbol tertentu:

* Mendapatkan harga BID/ASK saat ini
* Memeriksa volume trading
* Mengambil kebutuhan margin
* Mendapatkan swap rate
* Mengkueri nilai tick dan contract size
* Memantau harga dan batas sesi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pesan permintaan:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Input

| Parameter   | Type                            | Description                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (wajib)                   | Nama simbol                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Properti yang akan diambil (BID, ASK, dll.) |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                    |

---

## ⬆️ Output - `SymbolInfoDoubleData`

| Field   | Type     | Python Type | Description                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Nilai dari properti yang diminta     |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolInfoDoubleData`. Akses nilai numerik melalui atribut `.value`.

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, gunakan path enum penuh dari modul market_info.

### `SymbolInfoDoubleProperty`

Didefinisikan di `mt5-term-api-market-info.proto`.

### Properti Harga

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Harga Bid saat ini |
| `SYMBOL_BIDHIGH` | 1 | Bid maksimal untuk hari ini |
| `SYMBOL_BIDLOW` | 2 | Bid minimal untuk hari ini |
| `SYMBOL_ASK` | 3 | Harga Ask saat ini |
| `SYMBOL_ASKHIGH` | 4 | Ask maksimal untuk hari ini |
| `SYMBOL_ASKLOW` | 5 | Ask minimal untuk hari ini |
| `SYMBOL_LAST` | 6 | Harga Deal terakhir |
| `SYMBOL_LASTHIGH` | 7 | Last maksimal untuk hari ini |
| `SYMBOL_LASTLOW` | 8 | Last minimal untuk hari ini |

### Properti Volume

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Real volume hari ini |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Real volume maksimum hari ini |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Real volume minimum hari ini |
| `SYMBOL_VOLUME_MIN` | 22 | Volume minimal untuk suatu Deal |
| `SYMBOL_VOLUME_MAX` | 23 | Volume maksimal untuk suatu Deal |
| `SYMBOL_VOLUME_STEP` | 24 | Langkah perubahan volume minimal |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volume agregat maksimum yang diizinkan |

### Properti Trading

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Nilai point simbol |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Harga tick terhitung untuk posisi |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Harga tick terhitung untuk keuntungan |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Harga tick terhitung untuk kerugian |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Perubahan harga minimal |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Trade contract size |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Bunga yang masih harus dibayar |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Face value |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Liquidity rate |

### Swap Rate

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Nilai swap long |
| `SYMBOL_SWAP_SHORT` | 27 | Nilai swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Nilai swap untuk Minggu |
| `SYMBOL_SWAP_MONDAY` | 29 | Nilai swap untuk Senin |
| `SYMBOL_SWAP_TUESDAY` | 30 | Nilai swap untuk Selasa |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Nilai swap untuk Rabu |
| `SYMBOL_SWAP_THURSDAY` | 32 | Nilai swap untuk Kamis |
| `SYMBOL_SWAP_FRIDAY` | 33 | Nilai swap untuk Jumat |
| `SYMBOL_SWAP_SATURDAY` | 34 | Nilai swap untuk Sabtu |

### Kebutuhan Margin

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Initial margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Maintenance margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged margin |

### Properti Sesi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Ringkasan volume sesi saat ini |
| `SYMBOL_SESSION_TURNOVER` | 38 | Ringkasan turnover sesi saat ini |
| `SYMBOL_SESSION_INTEREST` | 39 | Ringkasan open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volume buy order saat ini |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volume sell order saat ini |
| `SYMBOL_SESSION_OPEN` | 42 | Harga open sesi saat ini |
| `SYMBOL_SESSION_CLOSE` | 43 | Harga close sesi saat ini |
| `SYMBOL_SESSION_AW` | 44 | Harga rata-rata tertimbang |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Harga settlement sesi saat ini |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Harga minimal sesi saat ini |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Harga maksimal sesi saat ini |

### Analitik Harga & Opsi

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Harga strike opsi |
| `SYMBOL_PRICE_CHANGE` | 49 | Perubahan harga dalam % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilitas harga dalam % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Harga opsi teoretis |
| `SYMBOL_PRICE_DELTA` | 52 | Delta opsi/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta opsi/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma opsi/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega opsi/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho opsi/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega opsi/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensitivitas opsi/warrant |
| `SYMBOL_COUNT` | 59 | Jumlah total properti |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Akses konstanta harga
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Gunakan dalam panggilan metode
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Ketersediaan properti:** Tidak semua properti tersedia untuk semua simbol. Periksa dokumentasi broker untuk properti spesifik simbol.
* **Nilai tick:** Gunakan properti `SYMBOL_TRADE_TICK_VALUE` untuk perhitungan profit/loss yang akurat.
* **Batas volume:** Selalu periksa `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, dan `SYMBOL_VOLUME_STEP` sebelum memasang order.

---

## 🔗 Contoh penggunaan

### 1) Mendapatkan harga BID dan ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil harga BID (format pendek - disarankan)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Ambil harga ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Hitung spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Mendapatkan batas volume untuk trading

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Mendapatkan batasan volume untuk suatu simbol"""

    # Ambil volume minimum
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Ambil volume maksimum
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Ambil langkah volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Batas volume untuk {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Penggunaan:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Mendapatkan swap rate

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Mendapatkan swap rate long dan short"""

    # Ambil swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Ambil swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap untuk {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Penggunaan:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Mendapatkan tick size dan contract size

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Mendapatkan tick size dan contract size untuk perhitungan yang presisi"""

    # Ambil tick size (perubahan harga minimal)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Ambil contract size
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Ambil nilai point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Spesifikasi trading untuk {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Contract size: {contract_size_data.value}")
    print(f"  Nilai point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Penggunaan:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Memeriksa apakah harga berada dalam batas sesi

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Memeriksa apakah harga berada dalam batas sesi saat ini"""

    # Ambil batas harga sesi
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Harga {price} berada dalam batas [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Harga {price} di luar batas [{min_price}, {max_price}]")
        return False

# Penggunaan:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Pola Umum

### Memvalidasi volume sebelum order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Memvalidasi volume memenuhi kebutuhan simbol"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Periksa rentang
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} di luar rentang [{min_vol}, {max_vol}]")
        return False

    # Periksa langkah
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} tidak sesuai dengan step {step}")
        return False

    return True
```

### Mendapatkan harga market saat ini

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Mendapatkan harga market saat ini untuk buy atau sell"""

    if side.upper() == "BUY":
        # Untuk order buy, gunakan harga ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Untuk order sell, gunakan harga BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Lihat juga

* [symbol_info_integer](./symbol_info_integer.md) - Mendapatkan properti integer
* [symbol_info_string](./symbol_info_string.md) - Mendapatkan properti string
* [symbol_params_many](./symbol_params_many.md) - Mendapatkan semua parameter simbol sekaligus
