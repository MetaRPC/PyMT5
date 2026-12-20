# Dapatkan Saiz Lot Maksimum (`get_max_lot_size`)

> **Kaedah Sugar:** Mengembalikan saiz posisi maksimum dibenarkan untuk simbol dagangan.

**Maklumat API:**

* **Kaedah:** `sugar.get_max_lot_size(symbol)`
* **Pulangan:** Volume maksimum dalam lots (float)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Volume maksimum dalam lots (cth., 100.0 untuk kebanyakan pasangan forex) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mendapatkan saiz lot maksimum dibenarkan broker
- Kekangan khusus simbol
- Penting untuk pengesahan volume
- Sebahagian daripada parameter dagangan simbol

**Tingkah laku utama:**

- Mengembalikan maksimum yang ditakrifkan broker
- Biasanya 100.0 lots untuk forex major
- Boleh berbeza mengikut jenis simbol
- Melebihi had ini menyebabkan penolakan order
- Sama seperti SymbolInfo.volume_max

---

## ⚡ Di Sebalik Tabir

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

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_double() dengan sifat SYMBOL_VOLUME_MAX
2. Service menghantar ke Account.symbol_info_double()
3. Account menghantar permintaan gRPC dengan enum sifat
4. Terminal mendapatkan volume maksimum untuk simbol
5. Mengembalikan nilai float (lots maksimum)

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Bila Hendak Guna

**Guna `get_max_lot_size()` apabila:**

- Mengesahkan saiz posisi besar
- Membina pengesah saiz posisi
- Menyemak had dagangan
- Menghadkan volume yang dikira
- Membina sistem pengurusan risiko

**Jangan guna apabila:**

- Sudah ada SymbolInfo (guna info.volume_max)
- Berdagang posisi kecil (tidak mungkin mencecah had)
- Maksimum dikodkan tetap dan diketahui
- Tidak mengesahkan volume

---

## 🔗 Contoh

### Contoh 1: Semak Saiz Lot Maksimum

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

    print("Saiz lot maksimum:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Saiz lot maksimum:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Contoh 2: Sahkan Volume Sebelum Berdagang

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
        print(f"Mengurangkan kepada maksimum: {max_volume}")
        desired_volume = max_volume

    # Kini selamat untuk berdagang
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order ditempatkan: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots melebihi maksimum 100.0
# Mengurangkan kepada maksimum: 100.0
# Order ditempatkan: 123456789 (100.0 lots)
```

### Contoh 3: Hadkan Volume yang Dikira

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

    # Kira saiz posisi berdasarkan risiko
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Risiko tinggi
        sl_pips=10  # SL ketat
    )

    print(f"Volume dikira: {calculated_volume} lots")

    # Dapatkan had
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Hadkan kepada julat
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume dihadkan kepada: {final_volume} lots")

    # Berdagang dengan volume selamat
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order ditempatkan: {ticket}")

# Output:
# Volume dikira: 200.0 lots
# Volume dihadkan kepada: 100.0 lots
# Order ditempatkan: 123456789
```

---

## Perangkap Biasa

**Perangkap 1: Menganggap maksimum sama untuk semua simbol**
```python
# ERROR: Maksimum berbeza mengikut simbol
max_forex = 100.0  # Dikodkan tetap untuk forex

# Kripto mungkin ada maksimum berbeza
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Mungkin gagal
```

**Penyelesaian:** Sentiasa ambil secara dinamik
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Perangkap 2: Tidak menyemak minimum juga**
```python
# Hanya menyemak maksimum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Tetapi minimum mungkin 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Gagal
```

**Penyelesaian:** Semak kedua-dua min dan max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Perangkap 3: Melebihi akibat error pembundaran kecil**
```python
# Pengiraan mungkin melebihi sedikit akibat floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Perbandingan ketat gagal
if calculated > max_vol:
    # Membundar ke bawah secara tidak perlu
```

**Penyelesaian:** Bundarkan kepada langkah volume dahulu
```python
info = await sugar.get_symbol_info("EURUSD")

# Bundarkan kepada langkah
volume = round(calculated / info.volume_step) * info.volume_step

# Kemudian hadkan
volume = min(volume, info.volume_max)
```

---

## Petua Pro

**Petua 1: Pembantu pengesah volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Sahkan dan laras volume kepada kekangan."""
    info = await sugar.get_symbol_info(symbol)

    # Bundarkan kepada langkah
    volume = round(volume / info.volume_step) * info.volume_step

    # Hadkan kepada julat
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Penggunaan
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Dilaraskan dari {desired} kepada {safe_volume}")
```

**Petua 2: Dapatkan semua kekangan volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Dapatkan semua kekangan berkaitan volume."""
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
print(f"Julat volume: {constraints['range']}")
print(f"Langkah: {constraints['step']}")
print(f"Nilai mungkin: {constraints['step_count']}")

# Output:
# Julat volume: 0.01 - 100.0
# Langkah: 0.01
# Nilai mungkin: 9991
```

**Petua 3: Kalkulator volume selamat**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Kira volume memastikan semua kekangan."""
    info = await sugar.get_symbol_info(symbol)

    # Bundarkan kepada langkah
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Hadkan kepada julat
    if volume < info.volume_min:
        print(f"Volume {desired_volume} di bawah minimum {info.volume_min}, menggunakan minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} melebihi maksimum {info.volume_max}, menggunakan maksimum")
        volume = info.volume_max

    # Pengesahan akhir
    if volume != desired_volume:
        print(f"Volume dilaraskan: {desired_volume} → {volume}")

    return volume

# Penggunaan
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 melebihi maksimum 100.0, menggunakan maksimum
# Output: Volume dilaraskan: 150.0 → 100.0
```

---

## 📚 Lihat Juga

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Dapatkan maklumat simbol lengkap (termasuk volume_max)
- [calculate_position_size](calculate_position_size.md) - Kira saiz posisi dengan risiko
- [can_open_position](can_open_position.md) - Sahkan sama ada posisi boleh dibuka
