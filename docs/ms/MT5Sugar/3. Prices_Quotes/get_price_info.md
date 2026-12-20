# Dapatkan Maklumat Harga Lengkap (`get_price_info`)

> **Kaedah Sugar:** Mengembalikan data harga lengkap (BID, ASK, spread, cap masa) dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Pulangan:** dataclass `PriceInfo` dengan bid, ask, spread, time, symbol
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Nama simbol (guna lalai jika tidak dinyatakan) |

---

## Nilai Pulangan

| Medan | Jenis | Penerangan |
|-------|------|-------------|
| `symbol` | `str` | Nama simbol |
| `bid` | `float` | Harga BID semasa (harga jual) |
| `ask` | `float` | Harga ASK semasa (harga beli) |
| `spread` | `float` | Spread semasa (ask - bid) |
| `time` | `datetime` | Cap masa harga |

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Mengambil data tick lengkap daripada terminal MT5
- Mengira spread secara automatik
- Mengembalikan dataclass PriceInfo berstruktur
- Menggunakan simbol lalai jika tidak dinyatakan

**Tingkah laku utama:**

- Membangkitkan `ValueError` jika tiada simbol dinyatakan dan tiada lalai ditetapkan
- Mengembalikan data pasaran masa nyata
- Spread dikira (bukan daripada medan spread terminal)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_price_info()
    ↓ memanggil
MT5Service.get_symbol_tick()
    ↓ memanggil
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mengesahkan simbol (guna lalai atau membangkitkan ralat)
2. Service mendapatkan tick melalui lapisan Account
3. Account menghantar permintaan gRPC ke terminal
4. Sugar membalut keputusan dalam dataclass PriceInfo dengan spread dikira

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Bila Hendak Guna

**Guna `get_price_info()` apabila:**

- Anda perlukan petikan harga lengkap dengan cap masa
- Membina sistem pemantauan harga
- Perlu log data harga dengan masa tepat
- Mahu data berstruktur dan bukan panggilan berasingan

**Jangan guna apabila:**

- Anda hanya perlukan BID atau ASK (guna `get_bid()` atau `get_ask()`)
- Anda hanya perlukan spread (guna `get_spread()`)
- Perlu kemas kini penstriman (guna penstriman keuntungan posisi sebaliknya)

---

## 🔗 Contoh

### Contoh 1: Maklumat Harga Asas

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan maklumat harga lengkap
    price = await sugar.get_price_info()

    print(f"Simbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Masa: {price.time}")

    await sugar.disconnect()

# Output:
# Simbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Masa: 2026-02-03 14:23:15
```

### Contoh 2: Harga untuk Simbol Tertentu

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan harga untuk berbilang simbol
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Contoh 3: Sistem Pengelogan Harga

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Log harga setiap 5 saat
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Perangkap Lazim

**Perangkap 1: Tiada simbol lalai ditetapkan**
```python
# RALAT: Tiada simbol dinyatakan
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Membangkitkan ValueError
```

**Penyelesaian:** Sentiasa nyatakan simbol atau tetapkan lalai
```python
# Pilihan 1: Tetapkan lalai
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Pilihan 2: Hantar secara jelas
price = await sugar.get_price_info("EURUSD")
```

**Perangkap 2: Menggunakan data harga lapuk**
```python
# Harga ialah petikan, bukan kemas kini langsung
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Menunjukkan harga lama dari 60 saat lalu
```

**Penyelesaian:** Sentiasa ambil data segar sebelum menggunakan
```python
# Dapatkan petikan baharu apabila diperlukan
price = await sugar.get_price_info()
print(price.bid)  # Harga semasa
```

---

## Petua Pro

**Petua 1: Data berstruktur untuk akses mudah**

```python
price = await sugar.get_price_info()

# Akses bersih kepada semua medan
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Petua 2: Guna untuk pengesahan harga**

```python
price = await sugar.get_price_info()

# Semak jika spread terlalu lebar
if price.spread > 0.0005:  # 5 pips untuk EURUSD
    print(f"Amaran: Spread lebar dikesan ({price.spread})")
```

**Petua 3: Gabungkan dengan maklumat simbol**

```python
# Dapatkan harga dan kira dalam mata wang akaun
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Guna harga dengan digits simbol untuk pemformatan yang betul
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Dapatkan hanya harga BID
- [get_ask](get_ask.md) - Dapatkan hanya harga ASK
- [get_spread](get_spread.md) - Dapatkan hanya spread
- [wait_for_price](wait_for_price.md) - Tunggu kemas kini harga dengan tamat masa
