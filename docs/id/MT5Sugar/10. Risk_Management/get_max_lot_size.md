# Mendapatkan Ukuran Lot Maksimum (`get_max_lot_size`)

> **Metode Sugar:** Mengembalikan ukuran posisi maksimum yang diizinkan untuk simbol trading.

**Informasi API:**

* **Metode:** `sugar.get_max_lot_size(symbol)`
* **Mengembalikan:** Volume maksimum dalam lots (float)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Volume maksimum dalam lots (mis. 100.0 untuk sebagian besar pasangan forex) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil ukuran lot maksimum yang diizinkan broker
- Batasan spesifik per simbol
- Penting untuk validasi volume
- Bagian dari parameter trading simbol

**Perilaku utama:**

- Mengembalikan maksimum yang ditentukan broker
- Biasanya 100.0 lots untuk forex majors
- Dapat bervariasi menurut tipe simbol
- Melebihi batas ini menyebabkan penolakan order
- Sama dengan SymbolInfo.volume_max

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_max_lot_size()
    ↓ memanggil
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ memanggil
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ Terminal MT5
    ↓ mengembalikan volume maksimum
```

**Rantai panggilan:**

1. Sugar memanggil Service.get_symbol_double() dengan properti SYMBOL_VOLUME_MAX
2. Service meneruskan ke Account.symbol_info_double()
3. Account mengirim request gRPC dengan enum properti
4. Terminal mengambil volume maksimum untuk simbol
5. Mengembalikan nilai float (lots maksimum)

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Kapan Menggunakan

**Gunakan `get_max_lot_size()` saat:**

- Memvalidasi ukuran posisi besar
- Membangun validator ukuran posisi
- Memeriksa batas trading
- Membatasi (clamp) volume yang dihitung
- Membangun sistem manajemen risiko

**Jangan gunakan saat:**

- Sudah memiliki SymbolInfo (gunakan info.volume_max)
- Trading posisi kecil (kecil kemungkinan mencapai batas)
- Maksimum sudah hardcoded dan diketahui
- Tidak memvalidasi volume

---

## 🔗 Contoh

### Contoh 1: Periksa Ukuran Lot Maksimum

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Ukuran lot maksimum:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Ukuran lot maksimum:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Contoh 2: Validasi Volume Sebelum Trading

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Terlalu besar

    # Dapatkan maksimum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lots melebihi maksimum {max_volume}")
        print(f"Mengurangi ke maksimum: {max_volume}")
        desired_volume = max_volume

    # Sekarang aman untuk trading
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order ditempatkan: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots melebihi maksimum 100.0
# Mengurangi ke maksimum: 100.0
# Order ditempatkan: 123456789 (100.0 lots)
```

### Contoh 3: Clamp Volume yang Dihitung

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Hitung ukuran posisi berdasarkan risiko
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Risiko tinggi
        sl_pips=10  # SL ketat
    )

    print(f"Volume yang dihitung: {calculated_volume} lots")

    # Dapatkan batas
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Batasi ke rentang
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume dibatasi ke: {final_volume} lots")

    # Trading dengan volume aman
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order ditempatkan: {ticket}")

# Output:
# Volume yang dihitung: 200.0 lots
# Volume dibatasi ke: 100.0 lots
# Order ditempatkan: 123456789
```

---

## Kesalahan Umum

**Kesalahan 1: Mengasumsikan maksimum sama untuk semua simbol**
```python
# ERROR: Maksimum bervariasi menurut simbol
max_forex = 100.0  # Hardcoded untuk forex

# Crypto mungkin memiliki maksimum berbeda
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Mungkin gagal
```

**Solusi:** Selalu ambil secara dinamis
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Kesalahan 2: Tidak memeriksa minimum juga**
```python
# Hanya memeriksa maksimum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Tetapi minimum mungkin 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Gagal
```

**Solusi:** Periksa baik min maupun max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Kesalahan 3: Melebihi karena kesalahan pembulatan kecil**
```python
# Perhitungan mungkin sedikit melebihi karena floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Perbandingan ketat gagal
if calculated > max_vol:
    # Membulatkan ke bawah tanpa perlu
```

**Solusi:** Bulatkan ke volume step terlebih dahulu
```python
info = await sugar.get_symbol_info("EURUSD")

# Bulatkan ke step
volume = round(calculated / info.volume_step) * info.volume_step

# Lalu batasi (clamp)
volume = min(volume, info.volume_max)
```

---

## Tips Pro

**Tip 1: Helper validator volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Memvalidasi dan menyesuaikan volume ke batasan."""
    info = await sugar.get_symbol_info(symbol)

    # Bulatkan ke step
    volume = round(volume / info.volume_step) * info.volume_step

    # Batasi ke rentang
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Penggunaan
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Disesuaikan dari {desired} ke {safe_volume}")
```

**Tip 2: Dapatkan semua batasan volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Dapatkan semua batasan terkait volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Penggunaan
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Rentang volume: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Nilai yang mungkin: {constraints['step_count']}")

# Output:
# Rentang volume: 0.01 - 100.0
# Step: 0.01
# Nilai yang mungkin: 9991
```

**Tip 3: Kalkulator volume aman**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Menghitung volume dengan memastikan semua batasan."""
    info = await sugar.get_symbol_info(symbol)

    # Bulatkan ke step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Batasi ke rentang
    if volume < info.volume_min:
        print(f"Volume {desired_volume} di bawah minimum {info.volume_min}, menggunakan minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} di atas maksimum {info.volume_max}, menggunakan maksimum")
        volume = info.volume_max

    # Validasi akhir
    if volume != desired_volume:
        print(f"Volume disesuaikan: {desired_volume} → {volume}")

    return volume

# Penggunaan
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 di atas maksimum 100.0, menggunakan maksimum
# Output: Volume disesuaikan: 150.0 → 100.0
```

---

## 📚 Lihat Juga

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Mendapatkan info simbol lengkap (termasuk volume_max)
- [calculate_position_size](calculate_position_size.md) - Menghitung ukuran posisi dengan risiko
- [can_open_position](can_open_position.md) - Memvalidasi apakah posisi dapat dibuka
