# Mendapatkan Tick Value dan Contract Size untuk Simbol

> **Permintaan:** informasi tick value dan contract size untuk beberapa simbol.

**Informasi API:**

* **API level rendah:** `MT5Account.tick_value_with_size(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi proto:** `TickValueWithSize` (didefinisikan di `mt5-term-api-account-helper.proto`)
* **Enum di metode ini:** 0 enum (struktur data sederhana)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Klien level rendah (dihasilkan):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Hanya hal yang penting

* **Apa ini.** Mendapatkan tick value dan contract size untuk beberapa simbol dalam satu panggilan.
* **Mengapa Anda membutuhkannya.** Menghitung nilai posisi, kebutuhan margin, dan keuntungan/kerugian dalam mata uang akun.
* **Kapan menggunakannya.** Gunakan sebelum berdagang untuk memahami tick value dan contract size untuk perhitungan risiko.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan parameter perdagangan yang kritis:

* Mendapatkan tick value (nilai dari satu pergerakan tick)
* Mendapatkan tick size (perubahan harga minimum)
* Mendapatkan contract size (ukuran lot)
* Menghitung keuntungan/kerugian per tick
* Memahami kebutuhan margin
* Kueri batch beberapa simbol secara efisien

---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Signature Metode

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Pesan permintaan:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Pesan balasan:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Input

| Parameter     | Tipe                    | Deskripsi                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (wajib)     | Daftar nama simbol untuk dikueri                        |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                  |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone

# Kueri beberapa simbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Output - `TickValueWithSizeData`

| Field                    | Tipe                      | Tipe Python            | Deskripsi                                |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Daftar info tick value/size per simbol   |

**Setiap TickSizeSymbol berisi:**

| Field                  | Tipe     | Tipe Python | Deskripsi                                            |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeks dalam kumpulan hasil                          |
| `Name`                 | `string` | `str`       | Nama simbol                                          |
| `TradeTickValue`       | `double` | `float`     | Tick value (untuk keuntungan maupun kerugian)        |
| `TradeTickValueProfit` | `double` | `float`     | Tick value untuk perhitungan keuntungan              |
| `TradeTickValueLoss`   | `double` | `float`     | Tick value untuk perhitungan kerugian                |
| `TradeTickSize`        | `double` | `float`     | Perubahan harga minimum (tick size)                  |
| `TradeContractSize`    | `double` | `float`     | Contract size (ukuran lot, mis., 100000 untuk EURUSD)|

---

## 🧩 Catatan & Tips

* **Kueri batch:** Kueri beberapa simbol dalam satu panggilan untuk efisiensi.
* **Tick value:** Nilai dalam mata uang akun dari satu pergerakan tick.
* **Contract size:** Ukuran satu lot standar (mis., 100000 unit untuk EURUSD).
* **Perhitungan keuntungan/kerugian:** Gunakan tick value dan tick size untuk menghitung P/L per pip/tick.
* **Rekoneksi otomatis:** Perlindungan bawaan terhadap error gRPC sementara.
* **Koneksi diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` terlebih dahulu.
* **Thread safety:** Aman dipanggil secara bersamaan dari beberapa task asyncio.

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan tick value untuk beberapa simbol

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick Value: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  Contract Size: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Menghitung keuntungan per pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Hitung keuntungan per pip untuk simbol dan volume tertentu"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Hitung keuntungan per pip (asumsi 10 tick per pip untuk sebagian besar pasangan)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Keuntungan per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Penggunaan:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Menghitung kebutuhan margin

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Hitung kebutuhan margin untuk posisi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Contract Size * Lots * Price) / Leverage
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Perhitungan margin untuk {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Harga: {price}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Margin yang dibutuhkan: ${margin:.2f}")

    return margin

# Penggunaan:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Mendapatkan info tick untuk semua pasangan mayor

```python
async def get_major_pairs_info(account: MT5Account):
    """Ambil info tick value untuk pasangan mata uang mayor"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformasi Tick Pasangan Mayor:")
    print(f"{'Simbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Penggunaan:
await get_major_pairs_info(account)
```

### 5) Menghitung nilai posisi

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Hitung total nilai posisi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Position value = Contract Size * Lots * Price
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nPerhitungan Nilai Posisi:")
    print(f"  Simbol: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Harga: {price}")
    print(f"  Contract Size: {info.TradeContractSize:.0f}")
    print(f"  Nilai Posisi: ${position_value:,.2f}")

    return result

# Penggunaan:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Membandingkan tick value antar simbol

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Bandingkan tick value antar beberapa simbol"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Urutkan berdasarkan tick value
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSimbol diurutkan berdasarkan tick value:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Menghitung jarak stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Hitung jarak SL maksimum untuk kerugian maks tertentu"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Hitung pips yang diizinkan
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nPerhitungan Stop Loss untuk {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Kerugian Maks: ${max_loss:.2f}")
    print(f"  Keuntungan per pip: ${profit_per_pip:.2f}")
    print(f"  Jarak SL maks: {max_pips:.1f} pips")

    return max_pips

# Penggunaan:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Memvalidasi simbol ada

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Periksa simbol mana yang valid dan tersedia"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nValidasi Simbol:")
    print(f"  Simbol valid: {valid}")
    if invalid:
        print(f"  Simbol tidak valid: {invalid}")

    return result

# Penggunaan:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Pola Umum

### Mendapatkan tick value untuk satu simbol

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Ambil tick value untuk satu simbol"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Menghitung risiko per posisi

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Hitung jumlah risiko untuk posisi dengan SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Lihat juga

* [opened_orders](./opened_orders.md) - Mendapatkan posisi yang sedang terbuka
* [positions_total](./positions_total.md) - Mendapatkan jumlah posisi terbuka
