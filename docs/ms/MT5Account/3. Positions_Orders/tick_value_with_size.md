# Dapatkan Nilai Tick dan Saiz Kontrak untuk Simbol

> **Permintaan:** maklumat nilai tick dan saiz kontrak untuk pelbagai simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.tick_value_with_size(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrif Proto:** `TickValueWithSize` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)
* **Enum dalam kaedah ini:** 0 enum (struktur data ringkas)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan nilai tick dan saiz kontrak untuk pelbagai simbol dalam satu panggilan.
* **Mengapa anda memerlukannya.** Kira nilai posisi, keperluan margin, dan keuntungan/kerugian dalam mata wang akaun.
* **Bila hendak menggunakannya.** Gunakan sebelum trading untuk memahami nilai tick dan saiz kontrak bagi pengiraan risiko.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan parameter trading penting:

* Dapatkan nilai tick (nilai satu pergerakan tick)
* Dapatkan saiz tick (perubahan harga minimum)
* Dapatkan saiz kontrak (saiz lot)
* Kira keuntungan/kerugian setiap tick
* Fahami keperluan margin
* Pertanyaan berkelompok pelbagai simbol dengan cekap

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [tick_value_with_size - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Tandatangan kaedah

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Mesej permintaan:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Keterangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (diperlukan) | Senarai nama simbol untuk dipertanyakan                |
| `deadline`    | `datetime` (pilihan)    | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)    |
| `cancellation_event` | `asyncio.Event` (pilihan) | Peristiwa untuk membatalkan operasi              |

**Penggunaan:**

```python
from datetime import datetime, timedelta, timezone

# Pertanyaan pelbagai simbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Output - `TickValueWithSizeData`

| Medan                    | Jenis                     | Jenis Python           | Keterangan                               |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Senarai maklumat nilai/saiz tick setiap simbol |

**Setiap TickSizeSymbol mengandungi:**

| Medan                  | Jenis    | Jenis Python | Keterangan                                           |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indeks dalam set hasil                               |
| `Name`                 | `string` | `str`       | Nama simbol                                          |
| `TradeTickValue`       | `double` | `float`     | Nilai tick (untuk kedua-dua keuntungan dan kerugian) |
| `TradeTickValueProfit` | `double` | `float`     | Nilai tick untuk pengiraan keuntungan                |
| `TradeTickValueLoss`   | `double` | `float`     | Nilai tick untuk pengiraan kerugian                  |
| `TradeTickSize`        | `double` | `float`     | Perubahan harga minimum (saiz tick)                  |
| `TradeContractSize`    | `double` | `float`     | Saiz kontrak (saiz lot, cth., 100000 untuk EURUSD)   |

---

## 🧩 Nota & Petua

* **Pertanyaan berkelompok:** Pertanyaan pelbagai simbol dalam satu panggilan untuk kecekapan.
* **Nilai tick:** Nilai dalam mata wang akaun bagi satu pergerakan tick.
* **Saiz kontrak:** Saiz satu lot standard (cth., 100000 unit untuk EURUSD).
* **Pengiraan Keuntungan/Kerugian:** Gunakan nilai tick dan saiz tick untuk mengira P/L setiap pip/tick.
* **Penyambungan semula automatik:** Perlindungan terbina dalam terhadap ralat gRPC sementara.
* **Sambungan diperlukan:** Panggil `connect_by_host_port()` atau `connect_by_server_name()` dahulu.
* **Keselamatan thread:** Selamat dipanggil serentak daripada berbilang tugas asyncio.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan nilai tick untuk pelbagai simbol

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
            print(f"  Nilai tick: ${info.TradeTickValue:.2f}")
            print(f"  Saiz tick: {info.TradeTickSize}")
            print(f"  Saiz kontrak: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kira keuntungan setiap pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Kira keuntungan setiap pip untuk simbol dan volum yang diberikan"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Kira keuntungan setiap pip (mengandaikan 10 ticks setiap pip untuk kebanyakan pasangan)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volum: {lots} lots")
    print(f"  Keuntungan setiap pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Penggunaan:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Kira keperluan margin

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Kira keperluan margin untuk posisi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Margin = (Saiz Kontrak * Lots * Harga) / Leveraj
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Pengiraan margin untuk {symbol}:")
    print(f"  Volum: {lots} lots")
    print(f"  Harga: {price}")
    print(f"  Leveraj: 1:{leverage}")
    print(f"  Saiz kontrak: {info.TradeContractSize:.0f}")
    print(f"  Margin diperlukan: ${margin:.2f}")

    return margin

# Penggunaan:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Dapatkan maklumat tick untuk semua pasangan utama

```python
async def get_major_pairs_info(account: MT5Account):
    """Dapatkan maklumat nilai tick untuk pasangan mata wang utama"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nMaklumat Tick Pasangan Utama:")
    print(f"{'Simbol':<10} {'Nilai tick':<12} {'Saiz tick':<12} {'Saiz kontrak':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Penggunaan:
await get_major_pairs_info(account)
```

### 5) Kira nilai posisi

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Kira jumlah nilai posisi"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Nilai posisi = Saiz Kontrak * Lots * Harga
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

    print(f"\nPengiraan Nilai Posisi:")
    print(f"  Simbol: {symbol}")
    print(f"  Volum: {lots} lots")
    print(f"  Harga: {price}")
    print(f"  Saiz kontrak: {info.TradeContractSize:.0f}")
    print(f"  Nilai Posisi: ${position_value:,.2f}")

    return result

# Penggunaan:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Bandingkan nilai tick merentas simbol

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Bandingkan nilai tick merentas pelbagai simbol"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Isih mengikut nilai tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSimbol diisih mengikut nilai tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} setiap tick")

    return sorted_infos

# Penggunaan:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Kira jarak Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Kira jarak SL maksimum untuk kerugian maksimum yang diberikan"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Kira pips yang dibenarkan
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nPengiraan Stop Loss untuk {symbol}:")
    print(f"  Volum: {lots} lots")
    print(f"  Kerugian maksimum: ${max_loss:.2f}")
    print(f"  Keuntungan setiap pip: ${profit_per_pip:.2f}")
    print(f"  Jarak SL maksimum: {max_pips:.1f} pips")

    return max_pips

# Penggunaan:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Sahkan simbol wujud

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Semak simbol yang sah dan tersedia"""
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

    print(f"\nPengesahan Simbol:")
    print(f"  Simbol sah: {valid}")
    if invalid:
        print(f"  Simbol tidak sah: {invalid}")

    return result

# Penggunaan:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Corak biasa

### Dapatkan nilai tick untuk simbol tunggal

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Dapatkan nilai tick untuk simbol tunggal"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Kira risiko setiap posisi

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Kira jumlah risiko untuk posisi dengan SL"""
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

* [opened_orders](./opened_orders.md) - Dapatkan posisi yang kini terbuka
* [positions_total](./positions_total.md) - Dapatkan bilangan posisi terbuka
