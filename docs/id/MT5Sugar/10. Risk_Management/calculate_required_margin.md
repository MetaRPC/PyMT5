# Hitung Margin yang Dibutuhkan (`calculate_required_margin`)

> **Method Sugar:** Menghitung margin yang dibutuhkan untuk membuka posisi dengan parameter yang ditentukan.

**Informasi API:**

* **Method:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Mengembalikan:** Margin yang dibutuhkan dalam mata uang akun (float)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |
| `volume` | `float` | Ya | - | Volume posisi dalam lots |
| `order_type` | `Optional[int]` | Tidak | `None` | Enum tipe order (default ke BUY) |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Margin yang dibutuhkan dalam mata uang akun (mis. USD) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menghitung margin yang dibutuhkan untuk membuka posisi
- Menggunakan penghitungan margin bawaan MT5
- Memperhitungkan leverage dan spesifikasi simbol
- Mengembalikan jumlah dalam mata uang akun

**Perilaku utama:**

- Default ke order BUY jika tipe tidak ditentukan
- Menggunakan harga pasar saat ini (ASK untuk BUY, BID untuk SELL)
- Penghitungan: `margin = (volume × contract_size × price) / leverage`
- Melewati layer Service, memanggil Account secara langsung
- Mengembalikan persyaratan margin aktual dari MT5

**Formula:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Di Balik Layar

```
MT5Sugar.calculate_required_margin()
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ membuat OrderCalcMarginRequest
    ↓ memanggil
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ Terminal MT5 menghitung margin
    ↓ mengembalikan result.margin
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_symbol_tick() untuk harga saat ini
2. Sugar menentukan harga berdasarkan order_type (ASK untuk BUY, BID untuk SELL)
3. Sugar membuat OrderCalcMarginRequest dengan symbol, type, volume, price
4. Sugar mendapatkan instance Account dari Service
5. Sugar memanggil Account.order_calc_margin() secara langsung
6. Account mengirim request penghitungan margin gRPC
7. Terminal menghitung persyaratan margin yang tepat
8. Mengembalikan nilai margin sebagai float

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Kapan Digunakan

**Gunakan `calculate_required_margin()` ketika:**

- Memeriksa apakah margin cukup sebelum trading
- Menghitung ukuran posisi maksimum yang terjangkau
- Penghitungan manajemen risiko
- Validasi sebelum trade
- Pemantauan margin level

**Jangan gunakan ketika:**

- Tidak perlu margin yang tepat (gunakan perkiraan)
- Sudah mengetahui margin perkiraan
- Tidak dibatasi margin
- Performa sangat penting

---

## 🔗 Contoh

### Contoh 1: Periksa Margin Sebelum Trading

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Hitung margin yang dibutuhkan
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Ambil margin yang tersedia
    free_margin = await sugar.get_free_margin()

    print(f"Margin yang dibutuhkan: ${margin_needed:.2f}")
    print(f"Margin yang tersedia: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margin cukup - membuka posisi")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order dibuka: {ticket}")
    else:
        print("Margin tidak cukup")
        shortage = margin_needed - free_margin
        print(f"Kekurangan: ${shortage:.2f}")

# Output:
# Margin yang dibutuhkan: $1084.32
# Margin yang tersedia: $5000.00
# Margin cukup - membuka posisi
# Order dibuka: 123456789
```

### Contoh 2: Hitung Volume Maksimum yang Terjangkau

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ambil margin yang tersedia
    free_margin = await sugar.get_free_margin()

    print(f"Margin yang tersedia: ${free_margin:.2f}")

    # Pencarian biner untuk volume maksimum
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Bulatkan ke langkah simbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume maksimum yang terjangkau: {best_volume} lots")
    print(f"Margin yang dibutuhkan: ${margin_for_best:.2f}")

# Output:
# Margin yang tersedia: $5000.00
# Volume maksimum yang terjangkau: 4.61 lots
# Margin yang dibutuhkan: $4998.23
```

### Contoh 3: Bandingkan Margin untuk Simbol Berbeda

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin yang dibutuhkan untuk {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Ambil margin yang tersedia
    free_margin = await sugar.get_free_margin()
    print(f"\nMargin yang tersedia: ${free_margin:.2f}")

    # Temukan simbol termurah
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nTermurah untuk ditradingkan: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin yang dibutuhkan untuk 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margin yang tersedia: $5000.00
#
# Termurah untuk ditradingkan: EURUSD ($1084.32)
```

---

## Kesalahan Umum

**Kesalahan 1: Tidak memperhitungkan posisi yang ada**
```python
# ERROR: Free margin sudah memperhitungkan posisi terbuka
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Ini benar - free_margin sudah dikurangi oleh posisi terbuka
if margin_needed <= free_margin:
    # Aman untuk membuka
```

**Kesalahan 2: Menggunakan penghitungan margin lama**
```python
# ERROR: Harga berubah, margin berubah
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Penghitungan margin sekarang usang
if margin <= free_margin:  # Nilai margin lama
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Solusi:** Hitung segera sebelum trading
```python
# Hitung margin baru tepat sebelum trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Segera eksekusi
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Kesalahan 3: Mengabaikan parameter order_type**
```python
# Untuk sebagian besar kasus, margin BUY/SELL sama
# Tetapi sebagian simbol mungkin memiliki perbedaan margin direksional

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Default ke BUY
```

**Solusi:** Tentukan tipe order jika diperlukan
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Untuk BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Untuk SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Tips Pro

**Tip 1: Helper pemeriksa margin**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Periksa apakah margin cukup untuk posisi."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Margin tidak cukup: butuh ${margin_needed:.2f}, "
            f"ada ${free_margin:.2f}, kurang ${shortage:.2f}"
        )

    return True

# Penggunaan
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Tidak dapat membuka: {e}")
```

**Tip 2: Hitung margin level setelah trade**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Tampilkan bagaimana margin level akan berubah setelah trade."""
    # Keadaan saat ini
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Hitung margin tambahan yang dibutuhkan
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Keadaan tersimulasi setelah trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Keadaan saat ini:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Free margin: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nSetelah membuka {volume} lots dari {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Free margin: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nPERINGATAN: Margin level akan turun di bawah 100%!")

# Penggunaan
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tip 3: Temukan volume optimal untuk target margin level**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Hitung volume yang mempertahankan target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Hitung margin tambahan maksimum yang diizinkan
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Sudah di bawah target margin level")
        return 0.0

    # Pencarian biner untuk volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Bulatkan ke langkah simbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Penggunaan
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume aman untuk mempertahankan margin level 200%: {volume} lots")
```

---

## 📚 Lihat Juga

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Ambil margin yang tersedia
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Ambil persentase margin level
- [can_open_position](can_open_position.md) - Validasi apakah posisi dapat dibuka
- [calculate_position_size](calculate_position_size.md) - Hitung ukuran posisi berdasarkan risiko
