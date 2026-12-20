# Dapat Membuka Posisi (`can_open_position`)

> **Metode Sugar:** Memvalidasi apakah sebuah posisi dapat dibuka dengan parameter yang ditentukan.

**Informasi API:**

* **Metode:** `sugar.can_open_position(symbol, volume)`
* **Mengembalikan:** Tuple berisi (can_open: bool, reason: str)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |
| `volume` | `float` | Ya | - | Volume posisi dalam lots |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `Tuple[bool, str]` | Elemen pertama: True jika dapat membuka, False jika tidak. Elemen kedua: string alasan ("OK" atau deskripsi error) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Memvalidasi order sebelum penempatan aktual
- Memeriksa kebutuhan margin
- Memeriksa ketersediaan simbol
- Memeriksa batasan volume
- Mengembalikan hasil validasi dengan alasan

**Perilaku utama:**

- Mensimulasikan order BUY pada harga ASK saat ini
- TIDAK benar-benar menempatkan order
- Menggunakan fungsi order_check milik MT5
- Mengembalikan tuple (success, message)
- Return code 0 = OK
- Code bukan nol = validasi gagal

---

## ⚡ Di Balik Layar

```
MT5Sugar.can_open_position()
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ membuat MrpcMqlTradeRequest (BUY pada ASK)
    ↓ membungkus dalam OrderCheckRequest
    ↓ memanggil
MT5Service.check_order(request)
    ↓ memanggil
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ Terminal MT5 memvalidasi order
    ↓ mengembalikan (returned_code, comment)
```

**Rantai panggilan:**

1. Sugar memanggil Service.get_symbol_tick() untuk harga saat ini
2. Sugar membuat MrpcMqlTradeRequest dengan order BUY
3. Sugar membungkus request dalam OrderCheckRequest
4. Sugar memanggil Service.check_order()
5. Service meneruskan ke Account.order_check()
6. Account mengirim request order check gRPC
7. Terminal memvalidasi parameter order
8. Mengembalikan hasil dengan code dan comment
9. Sugar mengembalikan tuple (success: bool, reason: str)

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Kapan Menggunakan

**Gunakan `can_open_position()` saat:**
- Memvalidasi order sebelum penempatan
- Memeriksa ketersediaan margin
- Pemeriksaan pra-eksekusi di sistem trading
- Pencegahan error
- Membangun aplikasi trading yang aman

**Jangan gunakan saat:**
- Sudah yakin order akan berhasil
- Performa sangat penting (menambah panggilan ekstra)
- Validasi order redundan
- Pengujian dengan akun demo

---

## 🔗 Contoh

### Contoh 1: Validasi Sebelum Membuka

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # Periksa apakah dapat membuka
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validasi lolos: {reason}")

        # Aman untuk membuka
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order dibuka: {ticket}")
    else:
        print(f"Tidak dapat membuka posisi: {reason}")

# Output:
# Validasi lolos: OK
# Order dibuka: 123456789
```

### Contoh 2: Periksa Margin Sebelum Trading

```python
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

    # Ingin membuka posisi besar
    desired_volume = 10.0

    # Periksa apakah memungkinkan
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Tidak dapat membuka {desired_volume} lots: {reason}")

        # Coba ukuran lebih kecil
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Dapat membuka {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Dibuka: {ticket}")
                break
    else:
        print(f"Dapat membuka penuh {desired_volume} lots")

# Output:
# Tidak dapat membuka 10.0 lots: Check failed: code=1
# Dapat membuka 2.0 lots
# Dibuka: 123456789
```

### Contoh 3: Validasi Beberapa Simbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Periksa beberapa simbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Memeriksa simbol mana yang dapat ditradingkan:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nDapat ditradingkan ({len(tradable)}): {tradable}")
    print(f"Tidak dapat ditradingkan ({len(not_tradable)}): {not_tradable}")
```

---

## Kesalahan Umum

**Kesalahan 1: Mengharapkan pesan error yang detail**
```python
# ERROR: String alasan mungkin tidak terlalu deskriptif
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Mungkin hanya "Check failed: code=1"
```

**Solusi:** Periksa kondisi spesifik secara terpisah
```python
# Periksa margin secara terpisah
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margin tidak cukup: butuh ${margin_needed:.2f}, tersedia ${free_margin:.2f}")
```

**Kesalahan 2: Mengasumsikan validasi menjamin keberhasilan**
```python
# Validasi lolos tetapi order masih mungkin gagal
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Kondisi pasar mungkin berubah antara pemeriksaan dan eksekusi
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Masih mungkin gagal
```

**Solusi:** Tangani error order
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order gagal meski sudah divalidasi: {e}")
```

**Kesalahan 3: Hanya memvalidasi order BUY**
```python
# can_open_position hanya memeriksa order BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Tetapi Anda mungkin ingin membuka SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Solusi:** Validasi bersifat agnostik-arah untuk margin
```python
# Untuk keperluan margin, validasi BUY/SELL serupa
# Kebutuhan volume dan margin sama
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Arah mana pun seharusnya berfungsi
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Tips Pro

**Tip 1: Wrapper trading yang aman**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Membuka posisi BUY dengan validasi."""
    # Validasi terlebih dahulu
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Tidak dapat membuka posisi: {reason}")

    # Buka posisi
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Penggunaan
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Dibuka: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```

**Tip 2: Temukan volume maksimum yang dapat ditradingkan**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Temukan volume maksimum yang dapat dibuka."""
    volume = start_volume

    # Binary search untuk maksimum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Coba setengah
        volume = volume / 2

    return 0.01  # Minimum

# Penggunaan
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume maksimum: {max_vol} lots")
```

**Tip 3: Checklist validasi pra-trade**
```python
async def validate_trade(sugar, symbol, volume):
    """Validasi trade lengkap."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Pemeriksaan 1: Simbol ada
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Simbol tidak tersedia"

    # Pemeriksaan 2: Dapat membuka posisi
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validasi gagal: {reason}"

    # Pemeriksaan 3: Pemeriksaan margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Margin tidak cukup: ${margin_needed:.2f} dibutuhkan, ${free_margin:.2f} tersedia"

    return checks, "Semua pemeriksaan lolos"

# Penggunaan
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validasi: {message}")
print(f"Pemeriksaan: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Lihat Juga

- [calculate_required_margin](calculate_required_margin.md) - Menghitung margin yang dibutuhkan
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Memeriksa margin yang tersedia
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Membuka posisi BUY
- [calculate_position_size](calculate_position_size.md) - Menghitung ukuran posisi yang aman
