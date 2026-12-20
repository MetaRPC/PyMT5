# Boleh Buka Posisi (`can_open_position`)

> **Kaedah Sugar:** Mengesahkan sama ada posisi boleh dibuka dengan parameter yang dinyatakan.

**Maklumat API:**

* **Kaedah:** `sugar.can_open_position(symbol, volume)`
* **Pulangan:** Tuple (can_open: bool, reason: str)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |
| `volume` | `float` | Ya | - | Volume posisi dalam lots |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `Tuple[bool, str]` | Elemen pertama: True jika boleh buka, False jika sebaliknya. Elemen kedua: string sebab ("OK" atau keterangan error) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengesahkan order sebelum penempatan sebenar
- Menyemak keperluan margin
- Menyemak ketersediaan simbol
- Menyemak kekangan volume
- Mengembalikan hasil pengesahan dengan sebab

**Tingkah laku utama:**

- Mensimulasikan order BUY pada harga ASK semasa
- TIDAK menempatkan order sebenarnya
- Menggunakan fungsi order_check MT5
- Mengembalikan tuple (success, message)
- Kod pulangan 0 = OK
- Kod bukan sifar = pengesahan gagal

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.can_open_position()
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ mencipta MrpcMqlTradeRequest (BUY pada ASK)
    ↓ membalut dalam OrderCheckRequest
    ↓ memanggil
MT5Service.check_order(request)
    ↓ memanggil
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ Terminal MT5 mengesahkan order
    ↓ mengembalikan (returned_code, comment)
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_tick() untuk harga semasa
2. Sugar mencipta MrpcMqlTradeRequest dengan order BUY
3. Sugar membalut permintaan dalam OrderCheckRequest
4. Sugar memanggil Service.check_order()
5. Service menghantar ke Account.order_check()
6. Account menghantar permintaan semakan order gRPC
7. Terminal mengesahkan parameter order
8. Mengembalikan hasil dengan kod dan komen
9. Sugar mengembalikan tuple (success: bool, reason: str)

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Bila Hendak Guna

**Guna `can_open_position()` apabila:**
- Mengesahkan order sebelum penempatan
- Menyemak ketersediaan margin
- Semakan pra-terbang dalam sistem dagangan
- Pencegahan error
- Membina aplikasi dagangan yang selamat

**Jangan guna apabila:**
- Sudah yakin order akan berjaya
- Prestasi adalah kritikal (menambah panggilan tambahan)
- Pengesahan order adalah berlebihan
- Menguji dengan akaun demo

---

## 🔗 Contoh

### Contoh 1: Sahkan Sebelum Membuka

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

    # Semak sama ada boleh buka
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Pengesahan lulus: {reason}")

        # Selamat untuk membuka
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order dibuka: {ticket}")
    else:
        print(f"Tidak boleh buka posisi: {reason}")

# Output:
# Pengesahan lulus: OK
# Order dibuka: 123456789
```

### Contoh 2: Semak Margin Sebelum Berdagang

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

    # Mahu membuka posisi besar
    desired_volume = 10.0

    # Semak sama ada boleh
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Tidak boleh buka {desired_volume} lots: {reason}")

        # Cuba saiz lebih kecil
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Boleh buka {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Dibuka: {ticket}")
                break
    else:
        print(f"Boleh buka penuh {desired_volume} lots")

# Output:
# Tidak boleh buka 10.0 lots: Check failed: code=1
# Boleh buka 2.0 lots
# Dibuka: 123456789
```

### Contoh 3: Sahkan Berbilang Simbol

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

    # Semak berbilang simbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Menyemak simbol mana yang boleh didagangkan:")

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

    print(f"\nBoleh didagangkan ({len(tradable)}): {tradable}")
    print(f"Tidak boleh didagangkan ({len(not_tradable)}): {not_tradable}")
```

---

## Perangkap Biasa

**Perangkap 1: Menjangka mesej error terperinci**
```python
# ERROR: String sebab mungkin tidak begitu deskriptif
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Mungkin hanya "Check failed: code=1"
```

**Penyelesaian:** Semak keadaan tertentu secara berasingan
```python
# Semak margin secara berasingan
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margin tidak mencukupi: perlu ${margin_needed:.2f}, ada ${free_margin:.2f}")
```

**Perangkap 2: Menganggap pengesahan menjamin kejayaan**
```python
# Pengesahan lulus tetapi order masih mungkin gagal
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Keadaan pasaran mungkin berubah antara semakan dan pelaksanaan
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Mungkin masih gagal
```

**Penyelesaian:** Kendalikan error order
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order gagal walaupun telah disahkan: {e}")
```

**Perangkap 3: Hanya mengesahkan order BUY**
```python
# can_open_position hanya menyemak order BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Tetapi anda mungkin mahu membuka SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Penyelesaian:** Pengesahan adalah agnostik-arah untuk margin
```python
# Untuk tujuan margin, pengesahan BUY/SELL adalah serupa
# Keperluan volume dan margin adalah sama
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Mana-mana arah sepatutnya berfungsi
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Petua Pro

**Petua 1: Pembalut dagangan selamat**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Buka posisi BUY dengan pengesahan."""
    # Sahkan dahulu
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Buka posisi
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Penggunaan
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Dibuka: {ticket}")
except ValueError as e:
    print(f"Ralat: {e}")
```

**Petua 2: Cari volume maksimum boleh didagangkan**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Cari volume maksimum yang boleh dibuka."""
    volume = start_volume

    # Carian binari untuk maksimum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Cuba separuh
        volume = volume / 2

    return 0.01  # Minimum

# Penggunaan
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume maksimum: {max_vol} lots")
```

**Petua 3: Senarai semak pengesahan pra-dagangan**
```python
async def validate_trade(sugar, symbol, volume):
    """Pengesahan dagangan lengkap."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Semakan 1: Simbol wujud
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Simbol tidak tersedia"

    # Semakan 2: Boleh buka posisi
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Pengesahan gagal: {reason}"

    # Semakan 3: Semakan margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Margin tidak mencukupi: ${margin_needed:.2f} diperlukan, ${free_margin:.2f} tersedia"

    return checks, "Semua semakan lulus"

# Penggunaan
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Pengesahan: {message}")
print(f"Semakan: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Lihat Juga

- [calculate_required_margin](calculate_required_margin.md) - Kira margin diperlukan
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Semak margin tersedia
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka posisi BUY
- [calculate_position_size](calculate_position_size.md) - Kira saiz posisi yang selamat
