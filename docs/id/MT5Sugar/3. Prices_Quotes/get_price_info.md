# Mendapatkan Informasi Harga Lengkap (`get_price_info`)

> **Metode Sugar:** Mengembalikan data harga lengkap (BID, ASK, spread, timestamp) dalam satu panggilan.

**Informasi API:**

* **Metode:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Mengembalikan:** dataclass `PriceInfo` dengan bid, ask, spread, time, symbol
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Nama simbol (menggunakan default jika tidak ditentukan) |

---

## Nilai Kembalian

| Field | Tipe | Deskripsi |
|-------|------|-------------|
| `symbol` | `str` | Nama simbol |
| `bid` | `float` | Harga BID saat ini (harga jual) |
| `ask` | `float` | Harga ASK saat ini (harga beli) |
| `spread` | `float` | Spread saat ini (ask - bid) |
| `time` | `datetime` | Timestamp harga |

---

## 🏛️ Esensial

**Apa yang dilakukannya:**

- Mengambil data tick lengkap dari terminal MT5
- Menghitung Spread secara otomatis
- Mengembalikan dataclass PriceInfo terstruktur
- Menggunakan simbol default jika tidak ditentukan

**Perilaku utama:**

- Memunculkan `ValueError` jika tidak ada simbol yang ditentukan dan tidak ada default yang diatur
- Mengembalikan data pasar secara real-time
- Spread dihitung (bukan dari field spread terminal)

---

## ⚡ Di Balik Layar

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

**Rantai panggilan:**

1. Sugar memvalidasi simbol (menggunakan default atau memunculkan error)
2. Service mengambil tick melalui lapisan Account
3. Account mengirim permintaan gRPC ke terminal
4. Sugar membungkus hasil dalam dataclass PriceInfo dengan Spread yang dihitung

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Kapan Digunakan

**Gunakan `get_price_info()` ketika:**

- Anda membutuhkan snapshot harga lengkap dengan timestamp
- Membangun sistem pemantauan harga
- Perlu mencatat data harga dengan waktu yang tepat
- Menginginkan data terstruktur alih-alih panggilan terpisah

**Jangan gunakan ketika:**

- Anda hanya membutuhkan BID atau ASK (gunakan `get_bid()` atau `get_ask()`)
- Anda hanya membutuhkan Spread (gunakan `get_spread()`)
- Membutuhkan pembaruan streaming (gunakan streaming keuntungan posisi sebagai gantinya)

---

## 🔗 Contoh

### Contoh 1: Informasi Harga Dasar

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

    # Dapatkan info harga lengkap
    price = await sugar.get_price_info()

    print(f"Simbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Waktu: {price.time}")

    await sugar.disconnect()

# Output:
# Simbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Waktu: 2026-02-03 14:23:15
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

    # Dapatkan harga untuk beberapa simbol
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Contoh 3: Sistem Pencatatan Harga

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

    # Catat harga setiap 5 detik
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

## Jebakan Umum

**Jebakan 1: Tidak ada simbol default yang diatur**
```python
# ERROR: Tidak ada simbol yang ditentukan
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Memunculkan ValueError
```

**Solusi:** Selalu tentukan simbol atau atur default
```python
# Opsi 1: Atur default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opsi 2: Berikan secara eksplisit
price = await sugar.get_price_info("EURUSD")
```

**Jebakan 2: Menggunakan data harga usang**
```python
# Harga adalah snapshot, bukan pembaruan langsung
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Menampilkan harga lama dari 60 detik yang lalu
```

**Solusi:** Selalu ambil data terbaru sebelum menggunakannya
```python
# Dapatkan snapshot baru saat diperlukan
price = await sugar.get_price_info()
print(price.bid)  # Harga saat ini
```

---

## Tips Pro

**Tip 1: Data terstruktur untuk akses mudah**

```python
price = await sugar.get_price_info()

# Akses bersih ke semua field
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tip 2: Gunakan untuk validasi harga**

```python
price = await sugar.get_price_info()

# Periksa apakah Spread terlalu lebar
if price.spread > 0.0005:  # 5 pips untuk EURUSD
    print(f"Peringatan: Spread lebar terdeteksi ({price.spread})")
```

**Tip 3: Kombinasikan dengan info simbol**

```python
# Dapatkan harga dan hitung dalam mata uang akun
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Gunakan harga dengan symbol digits untuk pemformatan yang tepat
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Mendapatkan hanya harga BID
- [get_ask](get_ask.md) - Mendapatkan hanya harga ASK
- [get_spread](get_spread.md) - Mendapatkan hanya Spread
- [wait_for_price](wait_for_price.md) - Menunggu pembaruan harga dengan timeout
