# Ambil Minimum Stop Level (`get_min_stop_level`)

> **Method Sugar:** Mengembalikan jarak minimum yang diizinkan untuk Stop Loss dan Take Profit dalam points.

**Informasi API:**

* **Method:** `sugar.get_min_stop_level(symbol)`
* **Mengembalikan:** Minimum stop level dalam points (integer)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Minimum stop level dalam points (0 berarti tidak ada pembatasan) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil jarak minimum yang diizinkan antara harga dan SL/TP
- Mengembalikan nilai dalam points (bukan pips)
- Digunakan untuk memvalidasi penempatan SL/TP
- Pembatasan yang ditentukan broker

**Perilaku utama:**

- Mengembalikan 0 jika tidak ada pembatasan minimum
- Nilai dalam points (EURUSD: 1 point = 0.00001)
- Minimum yang sama berlaku untuk SL dan TP keduanya
- Diukur dari harga saat ini, bukan harga open
- Melanggar ini menyebabkan penolakan trade

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_min_stop_level()
    ↓ memanggil
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ memanggil
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ Terminal MT5
    ↓ mengembalikan minimum stop level
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_symbol_integer() dengan properti SYMBOL_TRADE_STOPS_LEVEL
2. Service meneruskan ke Account.symbol_info_integer()
3. Account mengirim request gRPC dengan enum properti
4. Terminal mengambil minimum stop level untuk simbol
5. Mengembalikan nilai integer dalam points

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kapan Digunakan

**Gunakan `get_min_stop_level()` ketika:**

- Memvalidasi SL/TP sebelum penempatan order
- Menghitung jarak SL/TP yang aman
- Membangun logika validasi order
- Pencegahan error dalam trading otomatis
- Menyesuaikan SL/TP dengan persyaratan broker

**Jangan gunakan ketika:**

- Broker tidak memiliki pembatasan (tetap mengembalikan 0)
- Sudah mengetahui level minimum
- Tidak menggunakan SL/TP dalam order
- Hanya melakukan market order tanpa SL/TP

---

## 🔗 Contoh

### Contoh 1: Periksa Minimum Stop Level

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ambil minimum stop level
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Tidak ada pembatasan minimum stop level")
    else:
        print(f"{symbol}: Minimum stop level = {min_level} points")

        # Ambil info simbol untuk mengonversi points ke harga
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Jarak SL/TP minimum: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Jarak SL/TP minimum: 0.00020
```

### Contoh 2: Validasi SL/TP Sebelum Order

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ambil harga saat ini dan min level
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL yang diinginkan 10 points dari harga
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validasi
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL terlalu dekat dengan harga")
        print(f"Diinginkan: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Sesuaikan ke minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL disesuaikan: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Validasi SL lolos")

        # Aman untuk menempatkan order
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL terlalu dekat dengan harga
# Diinginkan: 10 points
# Minimum: 20 points
# SL disesuaikan: 1.08412
```

### Contoh 3: Kalkulator SL/TP yang Aman

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ambil persyaratan
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Pengguna menginginkan SL/TP 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Periksa terhadap minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Disesuaikan dari {desired_pips} ke {actual_points/10} pips (minimum broker)")

    # Hitung SL/TP untuk order BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Tempatkan order
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order ditempatkan: {ticket}")
```

---

## Kesalahan Umum

**Kesalahan 1: Keliru antara points dan pips**
```python
# ERROR: min_level dalam points, bukan pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Mengembalikan 20 (points), bukan 2 (pips)

# Mengatur SL 20 pips jauhnya alih-alih 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # SALAH! Terlalu jauh
```

**Solusi:** Gunakan points secara langsung
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Benar: min_level sudah dalam points
sl = bid - (min_level * info.point)
```

**Kesalahan 2: Tidak memeriksa nilai nol**
```python
# Mengasumsikan minimum selalu ada
min_level = await sugar.get_min_stop_level("EURUSD")

# Jika mengembalikan 0, tidak ada minimum yang diperlukan
# Logika validasi Anda mungkin gagal
if desired_points < min_level:  # Selalu False jika min_level=0
    print("Terlalu dekat")
```

**Solusi:** Periksa nilai nol secara eksplisit
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Terlalu dekat, minimum adalah {min_level} points")
```

**Kesalahan 3: Menggunakan harga open alih-alih harga saat ini**
```python
# ERROR: Minimum dari harga SAAT INI, bukan harga open
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Jika harga saat ini bergerak, SL ini mungkin melanggar minimum
```

**Solusi:** Selalu gunakan harga pasar saat ini
```python
# Untuk posisi BUY (periksa terhadap BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Untuk posisi SELL (periksa terhadap ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Tips Pro

**Tip 1: Helper validator SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validasi SL/TP memenuhi persyaratan jarak minimum."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Tidak ada pembatasan

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Periksa SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL terlalu dekat: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Periksa TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP terlalu dekat: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Penggunaan
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tip 2: Sesuaikan otomatis ke minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Pastikan SL/TP memenuhi persyaratan minimum."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Gunakan yang lebih besar antara yang diinginkan atau minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Disesuaikan dari {desired_points} ke {actual_points} points (minimum broker)")

    return actual_points

# Penggunaan
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tip 3: Helper konversi points ke harga**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Hitung harga SL/TP dengan memastikan jarak minimum."""
    # Ambil minimum dan sesuaikan
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Penggunaan
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Ambil parameter simbol termasuk nilai point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka BUY dengan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifikasi SL/TP pada posisi
