# Dapatkan Sifat Double Simbol

> **Permintaan:** dapatkan nilai sifat jenis double untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_double(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoDouble` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan satu nilai sifat jenis double untuk simbol (BID, ASK, VOLUME, dll.).
* **Mengapa anda perlukannya.** Dapatkan sifat simbol berangka tertentu tanpa mengambil semua data simbol.
* **Bila hendak guna.** Gunakan `symbol_params_many()` untuk berbilang sifat. Gunakan kaedah ini untuk pertanyaan sifat tunggal.

---

## 🎯 Tujuan

Gunakannya untuk menanya sifat double simbol tertentu:

* Dapatkan harga BID/ASK semasa
* Semak volume dagangan
* Dapatkan keperluan margin
* Dapatkan kadar swap
* Tanya nilai tick dan saiz kontrak
* Pantau harga dan had sesi

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesej permintaan:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Mesej balasan:**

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

| Parameter   | Jenis                           | Penerangan                           |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (diperlukan)              | Nama simbol                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Sifat untuk diambil (BID, ASK, dll.) |
| `deadline`    | `datetime` (pilihan)   | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                 |

---

## ⬆️ Output - `SymbolInfoDoubleData`

| Medan   | Jenis    | Jenis Python | Penerangan                           |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Nilai sifat yang diminta             |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolInfoDoubleData`. Akses nilai berangka melalui atribut `.value`.

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, guna laluan enum penuh daripada modul market_info.

### `SymbolInfoDoubleProperty`

Ditakrifkan dalam `mt5-term-api-market-info.proto`.

### Sifat Harga

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Harga Bid semasa |
| `SYMBOL_BIDHIGH` | 1 | Bid maksimum untuk hari ini |
| `SYMBOL_BIDLOW` | 2 | Bid minimum untuk hari ini |
| `SYMBOL_ASK` | 3 | Harga Ask semasa |
| `SYMBOL_ASKHIGH` | 4 | Ask maksimum untuk hari ini |
| `SYMBOL_ASKLOW` | 5 | Ask minimum untuk hari ini |
| `SYMBOL_LAST` | 6 | Harga dagangan terakhir |
| `SYMBOL_LASTHIGH` | 7 | Last maksimum untuk hari ini |
| `SYMBOL_LASTLOW` | 8 | Last minimum untuk hari ini |

### Sifat Volume

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Volume sebenar hari ini |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Volume sebenar maksimum hari ini |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Volume sebenar minimum hari ini |
| `SYMBOL_VOLUME_MIN` | 22 | Volume minimum untuk satu dagangan |
| `SYMBOL_VOLUME_MAX` | 23 | Volume maksimum untuk satu dagangan |
| `SYMBOL_VOLUME_STEP` | 24 | Langkah perubahan volume minimum |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volume agregat maksimum yang dibenarkan |

### Sifat Dagangan

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Nilai point simbol |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Harga tick terkira untuk posisi |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Harga tick terkira untuk keuntungan |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Harga tick terkira untuk kerugian |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Perubahan harga minimum |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Saiz kontrak dagangan |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Faedah terakru |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nilai muka |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Kadar kecairan |

### Kadar Swap

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Nilai swap long |
| `SYMBOL_SWAP_SHORT` | 27 | Nilai swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Nilai swap untuk Ahad |
| `SYMBOL_SWAP_MONDAY` | 29 | Nilai swap untuk Isnin |
| `SYMBOL_SWAP_TUESDAY` | 30 | Nilai swap untuk Selasa |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Nilai swap untuk Rabu |
| `SYMBOL_SWAP_THURSDAY` | 32 | Nilai swap untuk Khamis |
| `SYMBOL_SWAP_FRIDAY` | 33 | Nilai swap untuk Jumaat |
| `SYMBOL_SWAP_SATURDAY` | 34 | Nilai swap untuk Sabtu |

### Keperluan Margin

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Margin awal |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Margin penyelenggaraan |
| `SYMBOL_MARGIN_HEDGED` | 48 | Margin hedged |

### Sifat Sesi

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Ringkasan volume sesi semasa |
| `SYMBOL_SESSION_TURNOVER` | 38 | Ringkasan pusing ganti sesi semasa |
| `SYMBOL_SESSION_INTEREST` | 39 | Ringkasan open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volume semasa buy orders |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volume semasa sell orders |
| `SYMBOL_SESSION_OPEN` | 42 | Harga buka sesi semasa |
| `SYMBOL_SESSION_CLOSE` | 43 | Harga tutup sesi semasa |
| `SYMBOL_SESSION_AW` | 44 | Harga purata berwajaran |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Harga penyelesaian sesi semasa |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Harga minimum sesi semasa |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Harga maksimum sesi semasa |

### Analitik Harga & Opsyen

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Harga strike opsyen |
| `SYMBOL_PRICE_CHANGE` | 49 | Perubahan harga dalam % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Kemeruapan harga dalam % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Harga opsyen teori |
| `SYMBOL_PRICE_DELTA` | 52 | Delta opsyen/waran |
| `SYMBOL_PRICE_THETA` | 53 | Theta opsyen/waran |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma opsyen/waran |
| `SYMBOL_PRICE_VEGA` | 55 | Vega opsyen/waran |
| `SYMBOL_PRICE_RHO` | 56 | Rho opsyen/waran |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega opsyen/waran |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Kepekaan opsyen/waran |
| `SYMBOL_COUNT` | 59 | Jumlah bilangan sifat |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Akses pemalar harga
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Guna dalam panggilan kaedah
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Ketersediaan sifat:** Tidak semua sifat tersedia untuk semua simbol. Semak dokumentasi broker untuk sifat khusus simbol.
* **Nilai tick:** Gunakan sifat `SYMBOL_TRADE_TICK_VALUE` untuk pengiraan keuntungan/kerugian yang tepat.
* **Had volume:** Sentiasa semak `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, dan `SYMBOL_VOLUME_STEP` sebelum meletak order.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan harga BID dan ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan harga BID (format pendek - disyorkan)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Dapatkan harga ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Kira spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Dapatkan had volume untuk dagangan

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Dapatkan kekangan volume untuk simbol"""

    # Dapatkan volume minimum
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Dapatkan volume maksimum
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Dapatkan langkah volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Had volume untuk {symbol}:")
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

### 3) Dapatkan kadar swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Dapatkan kadar swap long dan short"""

    # Dapatkan swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Dapatkan swap short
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

### 4) Dapatkan saiz tick dan saiz kontrak

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Dapatkan saiz tick dan saiz kontrak untuk pengiraan tepat"""

    # Dapatkan saiz tick (perubahan harga minimum)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Dapatkan saiz kontrak
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Dapatkan nilai point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Spesifikasi dagangan untuk {symbol}:")
    print(f"  Saiz tick: {tick_size_data.value}")
    print(f"  Saiz kontrak: {contract_size_data.value}")
    print(f"  Nilai point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Penggunaan:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Semak sama ada harga dalam had sesi

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Semak sama ada harga dalam had sesi semasa"""

    # Dapatkan had harga sesi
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
        print(f"[OK] Harga {price} dalam had [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Harga {price} di luar had [{min_price}, {max_price}]")
        return False

# Penggunaan:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Corak Lazim

### Sahkan volume sebelum order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Sahkan volume memenuhi keperluan simbol"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Semak julat
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} di luar julat [{min_vol}, {max_vol}]")
        return False

    # Semak langkah
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} tidak sepadan dengan langkah {step}")
        return False

    return True
```

### Dapatkan harga pasaran semasa

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Dapatkan harga pasaran semasa untuk buy atau sell"""

    if side.upper() == "BUY":
        # Untuk buy orders, guna harga ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Untuk sell orders, guna harga BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Lihat juga

* [symbol_info_integer](./symbol_info_integer.md) - Dapatkan sifat integer
* [symbol_info_string](./symbol_info_string.md) - Dapatkan sifat string
* [symbol_params_many](./symbol_params_many.md) - Dapatkan semua parameter simbol sekali gus
