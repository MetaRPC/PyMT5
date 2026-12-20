# Menunggu Pembaruan Harga (`wait_for_price`)

> **Metode Sugar:** Menunggu pembaruan harga yang valid dengan timeout yang dapat dikonfigurasi.

**Informasi API:**

* **Metode:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Mengembalikan:** dataclass `PriceInfo` saat harga diterima
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Nama simbol (menggunakan default jika tidak ditentukan) |
| `timeout` | `float` | Tidak | `5.0` | Waktu tunggu maksimum dalam detik |

---

## Nilai yang Dikembalikan

| Field | Tipe | Deskripsi |
|-------|------|-------------|
| `symbol` | `str` | Nama simbol |
| `bid` | `float` | Harga BID saat ini (harga jual) |
| `ask` | `float` | Harga ASK saat ini (harga beli) |
| `spread` | `float` | Spread saat ini (ask - bid) |
| `time` | `datetime` | Timestamp harga |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mencoba mengambil harga dalam periode timeout
- Menggunakan asyncio.timeout untuk operasi dengan batas waktu
- Memunculkan TimeoutError jika tidak ada harga yang diterima tepat waktu
- Mengembalikan PriceInfo saat berhasil

**Perilaku utama:**

- Memunculkan `ValueError` jika tidak ada simbol yang ditentukan dan tidak ada default yang diatur
- Memunculkan `TimeoutError` jika timeout habis sebelum harga diterima
- Timeout default adalah 5 detik
- Secara internal memanggil `get_price_info()`

---

## ⚡ Di Balik Layar

```
MT5Sugar.wait_for_price()
    ↓ membungkus dengan timeout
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

1. Sugar membungkus get_price_info() dengan konteks asyncio.timeout
2. Jika harga diterima dalam timeout, mengembalikan PriceInfo
3. Jika timeout habis, memunculkan TimeoutError dengan pesan deskriptif
4. Mekanisme timeout mencegah hang tanpa batas

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Panggilan internal ke get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Kapan Menggunakan

**Gunakan `wait_for_price()` saat:**

- Memulai dan perlu memastikan koneksi pasar
- Memvalidasi simbol memiliki kuotasi langsung
- Membutuhkan harga dengan jaminan timeout
- Membangun urutan startup yang andal

**Jangan gunakan saat:**

- Anda tahu pasar sedang buka (gunakan `get_price_info()`)
- Membutuhkan pembaruan streaming (gunakan streaming keuntungan posisi)
- Timeout tidak penting (gunakan `get_price_info()`)

---

## 🔗 Contoh

### Contoh 1: Startup Koneksi yang Aman

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Menunggu hingga 10 detik untuk harga yang valid
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Koneksi tervalidasi! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Gagal mendapatkan harga: {e}")
        await sugar.disconnect()
        return

    # Lanjutkan dengan logika trading
    await sugar.disconnect()
```

### Contoh 2: Validasi Beberapa Simbol

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Tidak ada kuotasi tersedia")

    await sugar.disconnect()
```

### Contoh 3: Coba Ulang dengan Exponential Backoff

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Berhasil pada percobaan {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Percobaan {attempt + 1} gagal, mencoba ulang...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("Semua percobaan gagal")

    await sugar.disconnect()
```

---

## Kesalahan Umum

**Kesalahan 1: Timeout terlalu pendek**
```python
# ERROR: Timeout terlalu pendek untuk koneksi lambat
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Gagal bahkan dengan koneksi yang valid
    pass
```

**Solusi:** Gunakan timeout yang wajar (5-10 detik)
```python
# Beri cukup waktu untuk jaringan dan terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Kesalahan 2: Menggunakan saat pasar tutup**
```python
# Pasar tutup, akan selalu timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Wajar terjadi saat akhir pekan/hari libur
    pass
```

**Solusi:** Periksa jam pasar terlebih dahulu atau tangani timeout dengan baik
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Pasar mungkin tutup atau simbol tidak tersedia")
```

**Kesalahan 3: Tidak menangani TimeoutError**
```python
# ERROR: Exception yang tidak ditangani membuat program crash
price = await sugar.wait_for_price(timeout=3.0)  # Bisa memunculkan exception!
```

**Solusi:** Selalu bungkus dalam try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Tangani timeout dengan baik
    logger.error(f"Timeout harga: {e}")
```

---

## Tips Pro

**Tip 1: Validasi koneksi setelah connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# Pastikan koneksi beroperasi penuh
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Koneksi siap")
except TimeoutError:
    print("Koneksi terbangun tetapi tidak ada data pasar")
```

**Tip 2: Gunakan untuk deteksi jam pasar**
```python
# Pemeriksaan cepat ketersediaan pasar
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Pasar {'open' if market_open else 'closed'}")
```

**Tip 3: Kombinasikan dengan pemilihan simbol**
```python
# Pastikan simbol dipilih dan memiliki kuotasi
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Tunggu harga untuk mengonfirmasi pemilihan berhasil
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} dipilih dan menerima kuotasi")
except TimeoutError:
    print(f"{symbol} pemilihan gagal atau tidak ada kuotasi")
```

---

## 📚 Lihat Juga

- [get_price_info](get_price_info.md) - Mendapatkan harga tanpa timeout
- [get_bid](get_bid.md) - Mendapatkan hanya harga BID
- [get_ask](get_ask.md) - Mendapatkan hanya harga ASK
- [get_spread](get_spread.md) - Mendapatkan hanya spread
