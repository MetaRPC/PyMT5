# Mendapatkan Margin Rate Simbol

> **Permintaan:** mengambil margin rate untuk simbol dan tipe order.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.symbol_info_margin_rate(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi proto:** `SymbolInfoMarginRate` (didefinisikan di `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Klien tingkat rendah (generated):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Intinya saja

* **Apa ini.** Mengambil initial dan maintenance margin rate untuk simbol dan tipe order tertentu.
* **Mengapa Anda membutuhkannya.** Menghitung kebutuhan margin sebelum memasang order, memahami kondisi leverage.
* **Kapan menggunakannya.** Gunakan sebelum trading untuk memperkirakan kebutuhan margin, terutama untuk tipe order yang berbeda (BUY/SELL).

---

## 🎯 Tujuan

Gunakan untuk mengkueri kebutuhan margin:

* Menghitung margin yang dibutuhkan sebelum membuka posisi
* Memahami perbedaan margin antara order BUY dan SELL
* Memperkirakan dampak leverage terhadap margin
* Memvalidasi margin yang tersedia sebelum trading
* Membandingkan kebutuhan margin antar simbol
* Merencanakan ukuran posisi berdasarkan ketersediaan margin

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang mendetail beserta contoh, lihat:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Tanda tangan metode

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Pesan permintaan:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Pesan balasan:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Input

| Parameter    | Type                     | Description                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (wajib)            | Nama simbol                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Tipe order (BUY, SELL, dll.)          |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Field                     | Type     | Python Type | Description                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Initial margin rate             |
| `maintenance_margin_rate` | `double` | `float`     | Maintenance margin rate         |

**Nilai kembalian:** Metode ini mengembalikan objek `SymbolInfoMarginRateData` dengan field margin rate.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Dalam kode Python, gunakan path enum penuh dari modul market_info.

### `ENUM_ORDER_TYPE`

Didefinisikan di `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Buy market order |
| `ORDER_TYPE_SELL` | 1 | Sell market order |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit pending order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit pending order |
| `ORDER_TYPE_CLOSE_BY` | 8 | Close by order berlawanan |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil margin rate untuk order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin rate: {rates.initial_margin_rate}")
print(f"Maintenance margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Perlindungan bawaan terhadap error gRPC transien dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` bernilai `None`, metode akan menunggu tanpa batas (atau sampai timeout server).
* **Arti margin rate:**
  - **Initial margin rate:** Rate yang digunakan saat membuka posisi (dikalikan dengan nilai kontrak)
  - **Maintenance margin rate:** Rate yang digunakan untuk mempertahankan posisi terbuka
* **Perbedaan rate:** Order BUY dan SELL dapat memiliki margin rate yang berbeda untuk simbol yang sama.
* **Akun hedge:** Pada akun hedge, margin rate biasanya sama untuk BUY dan SELL.
* **Akun netting:** Pada akun netting, perhitungan margin dapat berbeda berdasarkan arah posisi.
* **Perhitungan:** Margin yang dibutuhkan = (Contract Size × Volume × Price) × Margin Rate
* **Penanganan UUID:** UUID instance terminal dihasilkan otomatis oleh server jika tidak disediakan. 
  Untuk kontrol eksplisit (mis., dalam skenario streaming), teruskan `id_=uuid4()` ke konstruktor.
  
---

## 🔗 Contoh penggunaan

### 1) Mendapatkan margin rate untuk order BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil margin rate untuk order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margin Rate Order BUY:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) Membandingkan margin rate BUY vs SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil margin rate BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Ambil margin rate SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Margin Rate XAUUSD:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Margin rate sama untuk kedua arah (akun hedge)")
else:
    print("  Margin rate berbeda (periksa tipe akun)")
```

### 3) Menghitung margin yang dibutuhkan sebelum trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Menghitung margin yang dibutuhkan untuk membuka posisi"""

    # Ambil margin rate
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Ambil contract size
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Ambil harga saat ini (ASK untuk BUY, BID untuk SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Hitung margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Penggunaan
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margin yang dibutuhkan untuk 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Memeriksa apakah margin yang tersedia cukup

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Memeriksa apakah akun memiliki margin yang cukup untuk membuka posisi"""

    # Hitung margin yang dibutuhkan (dari contoh sebelumnya)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Ambil margin bebas
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Periksa apakah cukup
    if free_margin >= required_margin:
        print(f"[OK] Margin mencukupi:")
        print(f"  Dibutuhkan: ${required_margin:.2f}")
        print(f"  Tersedia: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Margin tidak cukup:")
        print(f"  Dibutuhkan: ${required_margin:.2f}")
        print(f"  Tersedia: ${free_margin:.2f}")
        print(f"  Kekurangan: ${required_margin - free_margin:.2f}")
        return False

# Penggunaan
if await can_open_position(account, "EURUSD", 2.0):
    print("Akun memiliki cukup margin bebas untuk membuka posisi 2.0 lot (menurut estimasi ini)")
```

### 5) Mendapatkan margin rate dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Atur deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin rate diperoleh: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 6) Membandingkan kebutuhan margin antar simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Membandingkan kebutuhan margin untuk beberapa simbol"""

    print(f"{'Simbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Penggunaan
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Lihat juga

* [symbol_info_double](./symbol_info_double.md) - Mendapatkan properti double simbol (contract size, harga)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Menghitung margin untuk parameter order tertentu
* [account_info_double](../1. Account_Information/account_info_double.md) - Mendapatkan informasi margin akun
