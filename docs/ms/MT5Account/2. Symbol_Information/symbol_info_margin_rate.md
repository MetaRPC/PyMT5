# Dapatkan Kadar Margin Simbol

> **Permintaan:** dapatkan kadar margin untuk simbol dan jenis order.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.symbol_info_margin_rate(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `SymbolInfoMarginRate` (ditakrifkan dalam `mt5-term-api-market-info.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Hanya yang penting

* **Apa itu.** Dapatkan kadar margin awal dan penyelenggaraan untuk simbol dan jenis order tertentu.
* **Mengapa anda perlukannya.** Kira keperluan margin sebelum meletak order, fahami syarat leveraj.
* **Bila hendak guna.** Gunakan sebelum berdagang untuk menganggar keperluan margin, terutamanya untuk jenis order berbeza (BUY/SELL).

---

## 🎯 Tujuan

Gunakannya untuk menanya keperluan margin:

* Kira margin yang diperlukan sebelum membuka posisi
* Fahami perbezaan margin antara order BUY dan SELL
* Anggar impak leveraj terhadap margin
* Sahkan margin yang tersedia sebelum berdagang
* Bandingkan keperluan margin merentas simbol
* Rancang saiz posisi berdasarkan ketersediaan margin

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Tandatangan Kaedah

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Mesej permintaan:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Mesej balasan:**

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

| Parameter    | Jenis                    | Penerangan                            |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (diperlukan)       | Nama simbol                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Jenis order (BUY, SELL, dll.)         |
| `deadline`    | `datetime` (pilihan)   | Deadline untuk panggilan gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi |

---

## ⬆️ Output

| Medan                     | Jenis    | Jenis Python | Penerangan                      |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Kadar margin awal               |
| `maintenance_margin_rate` | `double` | `float`     | Kadar margin penyelenggaraan    |

**Nilai pulangan:** Kaedah ini mengembalikan objek `SymbolInfoMarginRateData` dengan medan kadar margin.

---

## 🧱 Enum berkaitan (daripada proto)

> **Nota:** Dalam kod Python, guna laluan enum penuh daripada modul market_info.

### `ENUM_ORDER_TYPE`

Ditakrifkan dalam `mt5-term-api-market-info.proto`.

| Pemalar | Nilai | Penerangan |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Order market Buy |
| `ORDER_TYPE_SELL` | 1 | Order market Sell |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Pending order Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Pending order Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Tutup dengan order bertentangan |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan kadar margin untuk order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Initial margin rate: {rates.initial_margin_rate}")
print(f"Maintenance margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah ini akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Maksud kadar margin:**
  - **Kadar margin awal:** Kadar yang digunakan apabila membuka posisi (didarab dengan nilai kontrak)
  - **Kadar margin penyelenggaraan:** Kadar yang digunakan untuk mengekalkan posisi terbuka
* **Perbezaan kadar:** Order BUY dan SELL mungkin mempunyai kadar margin berbeza untuk simbol yang sama.
* **Akaun hedge:** Pada akaun hedge, kadar margin biasanya sama untuk BUY dan SELL.
* **Akaun netting:** Pada akaun netting, pengiraan margin mungkin berbeza berdasarkan arah posisi.
* **Pengiraan:** Margin diperlukan = (Saiz Kontrak × Volume × Harga) × Kadar Margin
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak disediakan. 
  Untuk kawalan eksplisit (cth. dalam senario penstriman), hantar `id_=uuid4()` ke konstruktor.
  
---

## 🔗 Contoh Penggunaan

### 1) Dapatkan kadar margin untuk order BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan kadar margin untuk order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Kadar Margin Order BUY:")
print(f"  Initial: {rates.initial_margin_rate}")
print(f"  Maintenance: {rates.maintenance_margin_rate}")
```

### 2) Bandingkan kadar margin BUY vs SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan kadar margin BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Dapatkan kadar margin SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Kadar Margin XAUUSD:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Kadar margin sama untuk kedua-dua arah (akaun hedge)")
else:
    print("  Kadar margin berbeza (semak jenis akaun)")
```

### 3) Kira margin yang diperlukan sebelum berdagang

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Kira margin yang diperlukan untuk membuka posisi"""

    # Dapatkan kadar margin
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Dapatkan saiz kontrak
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Dapatkan harga semasa (ASK untuk BUY, BID untuk SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Kira margin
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

print(f"Margin diperlukan untuk 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Semak sama ada margin mencukupi tersedia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Semak sama ada akaun mempunyai margin yang cukup untuk membuka posisi"""

    # Kira margin diperlukan (daripada contoh sebelumnya)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Dapatkan margin bebas
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Semak sama ada mencukupi
    if free_margin >= required_margin:
        print(f"[OK] Margin mencukupi:")
        print(f"  Diperlukan: ${required_margin:.2f}")
        print(f"  Tersedia: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Margin tidak mencukupi:")
        print(f"  Diperlukan: ${required_margin:.2f}")
        print(f"  Tersedia: ${free_margin:.2f}")
        print(f"  Defisit: ${required_margin - free_margin:.2f}")
        return False

# Penggunaan
if await can_open_position(account, "EURUSD", 2.0):
    print("Akaun mempunyai margin bebas yang cukup untuk membuka posisi 2.0 lot (mengikut anggaran ini)")
```

### 5) Dapatkan kadar margin dengan timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Tetapkan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Kadar margin diperoleh: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout atau error: {e}")
```

### 6) Bandingkan keperluan margin merentas simbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Bandingkan keperluan margin untuk berbilang simbol"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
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

* [symbol_info_double](./symbol_info_double.md) - Dapatkan sifat double simbol (saiz kontrak, harga)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Kira margin untuk parameter order tertentu
* [account_info_double](../1. Account_Information/account_info_double.md) - Dapatkan maklumat margin akaun
