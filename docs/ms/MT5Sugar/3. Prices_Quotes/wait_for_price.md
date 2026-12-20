# Tunggu Kemas Kini Harga (`wait_for_price`)

> **Kaedah Sugar:** Menunggu kemas kini harga sah dengan tamat masa boleh dikonfigurasi.

**Maklumat API:**

* **Kaedah:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Pulangan:** dataclass `PriceInfo` apabila harga diterima
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Nama simbol (guna lalai jika tidak dinyatakan) |
| `timeout` | `float` | Tidak | `5.0` | Masa tunggu maksimum dalam saat |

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

- Cuba mengambil harga dalam tempoh tamat masa
- Menggunakan asyncio.timeout untuk operasi terhad masa
- Membangkitkan TimeoutError jika tiada harga diterima tepat masa
- Mengembalikan PriceInfo apabila berjaya

**Tingkah laku utama:**

- Membangkitkan `ValueError` jika tiada simbol dinyatakan dan tiada lalai ditetapkan
- Membangkitkan `TimeoutError` jika tamat masa luput sebelum harga diterima
- Tamat masa lalai ialah 5 saat
- Secara dalaman memanggil `get_price_info()`

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.wait_for_price()
    ↓ membalut dengan tamat masa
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

1. Sugar membalut get_price_info() dengan konteks asyncio.timeout
2. Jika harga diterima dalam tamat masa, mengembalikan PriceInfo
3. Jika tamat masa luput, membangkitkan TimeoutError dengan mesej deskriptif
4. Mekanisme tamat masa mencegah tergantung tanpa henti

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Panggilan dalaman ke get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Bila Hendak Guna

**Guna `wait_for_price()` apabila:**

- Sedang bermula dan perlu memastikan sambungan pasaran
- Mengesahkan simbol mempunyai sebut harga langsung
- Perlu harga dengan jaminan tamat masa
- Membina urutan permulaan teguh

**Jangan guna apabila:**

- Anda tahu pasaran terbuka (guna `get_price_info()`)
- Perlu kemas kini penstriman (guna penstriman keuntungan posisi)
- Tamat masa tidak penting (guna `get_price_info()`)

---

## 🔗 Contoh

### Contoh 1: Permulaan Sambungan Selamat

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
        # Tunggu sehingga 10 saat untuk harga sah
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Sambungan disahkan! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Gagal mendapatkan harga: {e}")
        await sugar.disconnect()
        return

    # Teruskan dengan logik dagangan
    await sugar.disconnect()
```

### Contoh 2: Pengesahan Berbilang Simbol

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
            print(f"{symbol}: Tiada sebut harga tersedia")

    await sugar.disconnect()
```

### Contoh 3: Cuba Semula dengan Exponential Backoff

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
            print(f"Berjaya pada percubaan {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Percubaan {attempt + 1} gagal, mencuba semula...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("Semua percubaan gagal")

    await sugar.disconnect()
```

---

## Perangkap Lazim

**Perangkap 1: Tamat masa terlalu pendek**
```python
# RALAT: Tamat masa terlalu pendek untuk sambungan perlahan
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Gagal walaupun dengan sambungan sah
    pass
```

**Penyelesaian:** Guna tamat masa munasabah (5-10 saat)
```python
# Beri masa cukup untuk rangkaian dan terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Perangkap 2: Menggunakan semasa pasaran tutup**
```python
# Pasaran ditutup, akan sentiasa tamat masa
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Dijangka semasa hujung minggu/cuti
    pass
```

**Penyelesaian:** Semak waktu pasaran dahulu atau kendalikan tamat masa dengan baik
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Pasaran mungkin ditutup atau simbol tidak tersedia")
```

**Perangkap 3: Tidak mengendalikan TimeoutError**
```python
# RALAT: Exception tidak dikendalikan meranapkan program
price = await sugar.wait_for_price(timeout=3.0)  # Mungkin membangkitkan!
```

**Penyelesaian:** Sentiasa balut dalam try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Kendalikan tamat masa dengan baik
    logger.error(f"Tamat masa harga: {e}")
```

---

## Petua Pro

**Petua 1: Sahkan sambungan selepas connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# Pastikan sambungan beroperasi sepenuhnya
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Sambungan sedia")
except TimeoutError:
    print("Sambungan diwujudkan tetapi tiada data pasaran")
```

**Petua 2: Guna untuk pengesanan waktu pasaran**
```python
# Pemeriksaan ketersediaan pasaran pantas
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Pasaran {'terbuka' if market_open else 'ditutup'}")
```

**Petua 3: Gabungkan dengan pemilihan simbol**
```python
# Pastikan simbol dipilih dan mempunyai sebut harga
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Tunggu harga untuk mengesahkan pemilihan berjaya
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} dipilih dan menerima sebut harga")
except TimeoutError:
    print(f"{symbol} pemilihan gagal atau tiada sebut harga")
```

---

## 📚 Lihat Juga

- [get_price_info](get_price_info.md) - Dapatkan harga tanpa tamat masa
- [get_bid](get_bid.md) - Dapatkan hanya harga BID
- [get_ask](get_ask.md) - Dapatkan hanya harga ASK
- [get_spread](get_spread.md) - Dapatkan hanya spread
