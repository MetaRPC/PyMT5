# Dapatkan Tahap Stop Minimum (`get_min_stop_level`)

> **Kaedah Sugar:** Mengembalikan jarak minimum dibenarkan untuk Stop Loss dan Take Profit dalam points.

**Maklumat API:**

* **Kaedah:** `sugar.get_min_stop_level(symbol)`
* **Pulangan:** Tahap stop minimum dalam points (integer)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Tahap stop minimum dalam points (0 bermaksud tiada sekatan) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mendapatkan jarak minimum dibenarkan antara harga dan SL/TP
- Mengembalikan nilai dalam points (bukan pips)
- Digunakan untuk mengesahkan penempatan SL/TP
- Sekatan yang ditakrifkan broker

**Tingkah laku utama:**

- Mengembalikan 0 jika tiada sekatan minimum
- Nilai dalam points (EURUSD: 1 point = 0.00001)
- Minimum sama terpakai untuk kedua-dua SL dan TP
- Diukur dari harga semasa, bukan harga buka
- Melanggar ini menyebabkan penolakan dagangan

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_min_stop_level()
    ↓ memanggil
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ memanggil
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ Terminal MT5
    ↓ mengembalikan tahap stop minimum
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_symbol_integer() dengan sifat SYMBOL_TRADE_STOPS_LEVEL
2. Service menghantar ke Account.symbol_info_integer()
3. Account menghantar permintaan gRPC dengan enum sifat
4. Terminal mendapatkan tahap stop minimum untuk simbol
5. Mengembalikan nilai integer dalam points

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Bila Hendak Guna

**Guna `get_min_stop_level()` apabila:**

- Mengesahkan SL/TP sebelum penempatan order
- Mengira jarak SL/TP yang selamat
- Membina logik pengesahan order
- Pencegahan error dalam dagangan automatik
- Melaraskan SL/TP kepada keperluan broker

**Jangan guna apabila:**

- Broker tiada sekatan (mengembalikan 0 juga)
- Sudah tahu tahap minimum
- Tidak menggunakan SL/TP dalam order
- Hanya membuat order pasaran tanpa SL/TP

---

## 🔗 Contoh

### Contoh 1: Semak Tahap Stop Minimum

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

    # Dapatkan tahap stop minimum
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Tiada sekatan tahap stop minimum")
    else:
        print(f"{symbol}: Tahap stop minimum = {min_level} points")

        # Dapatkan maklumat simbol untuk menukar points kepada harga
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Jarak SL/TP minimum: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Tahap stop minimum = 20 points
# Jarak SL/TP minimum: 0.00020
```

### Contoh 2: Sahkan SL/TP Sebelum Order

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

    # Dapatkan harga semasa dan tahap minimum
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL dikehendaki 10 points dari harga
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Sahkan
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL terlalu dekat dengan harga")
        print(f"Dikehendaki: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Laraskan kepada minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL dilaraskan: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Pengesahan SL lulus")

        # Selamat untuk menempatkan order
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL terlalu dekat dengan harga
# Dikehendaki: 10 points
# Minimum: 20 points
# SL dilaraskan: 1.08412
```

### Contoh 3: Kalkulator SL/TP Selamat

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

    # Dapatkan keperluan
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Pengguna mahu SL/TP 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Semak terhadap minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Dilaraskan dari {desired_pips} kepada {actual_points/10} pips (minimum broker)")

    # Kira SL/TP untuk order BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Kemasukan: {ask:.{info.digits}f}")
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

## Perangkap Biasa

**Perangkap 1: Mengelirukan points dan pips**
```python
# ERROR: min_level dalam points, bukan pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Mengembalikan 20 (points), bukan 2 (pips)

# Menetapkan SL 20 pips jauh bukannya 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # SALAH! Terlalu jauh
```

**Penyelesaian:** Guna points secara langsung
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Betul: min_level sudah dalam points
sl = bid - (min_level * info.point)
```

**Perangkap 2: Tidak menyemak sifar**
```python
# Menganggap minimum sentiasa wujud
min_level = await sugar.get_min_stop_level("EURUSD")

# Jika mengembalikan 0, tiada minimum diperlukan
# Logik pengesahan anda mungkin gagal
if desired_points < min_level:  # Sentiasa False jika min_level=0
    print("Terlalu dekat")
```

**Penyelesaian:** Semak sifar secara eksplisit
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Terlalu dekat, minimum ialah {min_level} points")
```

**Perangkap 3: Menggunakan harga buka bukannya harga semasa**
```python
# ERROR: Minimum adalah dari harga SEMASA, bukan harga buka
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Jika harga semasa bergerak, SL ini mungkin melanggar minimum
```

**Penyelesaian:** Sentiasa guna harga pasaran semasa
```python
# Untuk posisi BUY (semak terhadap BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Untuk posisi SELL (semak terhadap ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Petua Pro

**Petua 1: Pembantu pengesah SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Sahkan SL/TP memenuhi keperluan jarak minimum."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Tiada sekatan

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Semak SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL terlalu dekat: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Semak TP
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

**Petua 2: Auto-laras kepada minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Pastikan SL/TP memenuhi keperluan minimum."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Guna yang lebih besar antara dikehendaki atau minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Dilaraskan dari {desired_points} kepada {actual_points} points (minimum broker)")

    return actual_points

# Penggunaan
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Petua 3: Pembantu tukar points kepada harga**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Kira harga SL/TP memastikan jarak minimum."""
    # Dapatkan minimum dan laras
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
print(f"Kemasukan: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Dapatkan parameter simbol termasuk nilai point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka BUY dengan SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ubah suai SL/TP pada posisi
