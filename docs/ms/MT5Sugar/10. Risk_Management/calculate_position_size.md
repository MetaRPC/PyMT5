# Kira Saiz Posisi (`calculate_position_size`)

> **Kaedah Sugar:** Mengira saiz posisi optimum berdasarkan peratusan risiko akaun dan stop loss.

**Maklumat API:**

* **Kaedah:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Pulangan:** Saiz posisi dalam lots (float)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |
| `risk_percent` | `float` | Ya | - | Risiko sebagai peratusan baki (cth., 2.0 untuk 2%) |
| `sl_pips` | `float` | Ya | - | Jarak Stop Loss dalam pips |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Saiz posisi optimum dalam lots, dilaraskan kepada kekangan simbol |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengira saiz posisi berdasarkan peratusan risiko tetap
- Menggunakan formula pengurusan risiko forex standard
- Melaraskan secara automatik kepada kekangan volume simbol
- Mengembalikan volume sedia untuk digunakan dalam order

**Tingkah laku utama:**

- Formula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Nilai pip dikira sebagai: `point × 10 × contract_size`
- Membundarkan kepada volume_step simbol
- Menghadkan kepada volume_min dan volume_max
- Berdasarkan baki akaun semasa

**Formula pengurusan risiko:**

1. Kira jumlah risiko dalam mata wang akaun
2. Kira nilai pip untuk 1 lot
3. Kira volume = risk_amount / (sl_pips × pip_value)
4. Bundarkan dan hadkan kepada kekangan simbol

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.calculate_position_size()
    ↓ memanggil
MT5Sugar.get_balance()
    ↓ memanggil
MT5Sugar.get_symbol_info(symbol)
    ↓ mengira:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ membundarkan kepada volume_step
    ↓ menghadkan kepada volume_min/volume_max
    ↓ mengembalikan volume yang dilaraskan
```

**Rantaian panggilan:**

1. Sugar memanggil get_balance() untuk mendapatkan baki semasa
2. Sugar memanggil get_symbol_info() untuk parameter simbol
3. Sugar mengira risk_amount daripada baki dan risk_percent
4. Sugar mengira pip_value menggunakan point dan contract_size
5. Sugar mengira volume mentah menggunakan formula
6. Sugar membundarkan volume kepada volume_step
7. Sugar menghadkan kepada volume_min dan volume_max
8. Mengembalikan volume akhir

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Menggunakan: get_balance (baris 386), get_symbol_info (baris 1615)

---

## Bila Hendak Guna

**Guna `calculate_position_size()` apabila:**

- Melaksanakan pengurusan risiko peratusan tetap
- Membina sistem dagangan automatik
- Mengira saiz posisi yang selamat
- Penentuan saiz posisi berasaskan risiko
- Mengikut peraturan pengurusan wang

**Jangan guna apabila:**

- Menggunakan saiz lot tetap
- Penentuan saiz posisi manual
- Tidak menggunakan stop loss
- Perlu pengiraan risiko yang lebih kompleks
- Saiz posisi telah ditentukan terlebih dahulu

---

## 🔗 Contoh

### Contoh 1: Risiko Asas 2% Setiap Dagangan

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risiko 2% setiap dagangan
    sl_pips = 50  # Stop loss 50 pip

    # Kira saiz posisi
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Dapatkan maklumat akaun
    balance = await sugar.get_balance()

    print(f"Baki akaun: ${balance:.2f}")
    print(f"Risiko setiap dagangan: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Saiz posisi: {volume} lots")

    # Tempatkan order dengan saiz yang dikira
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order ditempatkan: {ticket}")

# Output:
# Baki akaun: $10000.00
# Risiko setiap dagangan: 2.0% = $200.00
# Stop loss: 50 pips
# Saiz posisi: 0.4 lots
# Order ditempatkan: 123456789
```

### Contoh 2: Tahap Risiko Berbeza

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Cuba tahap risiko berbeza
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Saiz posisi untuk {symbol} dengan SL {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Risiko {risk_pct}%: {volume} lots")

# Output:
# Saiz posisi untuk EURUSD dengan SL 30 pip:
#   Risiko 0.5%: 0.17 lots
#   Risiko 1.0%: 0.33 lots
#   Risiko 2.0%: 0.67 lots
#   Risiko 5.0%: 1.67 lots
```

### Contoh 3: Stop Loss Ketat vs Lebar

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Saiz stop loss berbeza
    stop_losses = [20, 50, 100, 200]

    print(f"Saiz posisi pada risiko {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lots")

# Output:
# Saiz posisi pada risiko 2.0%:
#   SL 20 pip: 1.0 lots
#   SL 50 pip: 0.4 lots
#   SL 100 pip: 0.2 lots
#   SL 200 pip: 0.1 lots
```

---

## Perangkap Biasa

**Perangkap 1: Menggunakan points bukannya pips**
```python
# ERROR: sl_pips menjangka pips, bukan points
sl_points = 200  # 200 points = 20 pips untuk EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Mengira untuk 200 pips bukannya 20 pips, volume akan 10x terlalu kecil
```

**Penyelesaian:** Tukar points kepada pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Perangkap 2: Tidak menyemak volume minimum**
```python
# SL sangat ketat atau risiko rendah mungkin memberi volume < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Mengembalikan volume_min (0.01) walaupun pengiraan memberi 0.001
```

**Penyelesaian:** Semak apa yang anda dapat
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Amaran: Menggunakan volume minimum {volume}")
    print("Pertimbangkan menaikkan risk% atau melebarkan stop loss")
```

**Perangkap 3: Baki berubah semasa berdagang**
```python
# Volume dikira berdasarkan baki permulaan
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Selepas beberapa dagangan, baki berubah
# Tetapi menggunakan pengiraan volume lama
await sugar.buy_market("EURUSD", volume=volume)  # Mungkin berisiko lebih/kurang daripada 2%
```

**Penyelesaian:** Kira semula sebelum setiap dagangan
```python
# Sentiasa kira baharu sebelum setiap dagangan
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Guna segera
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Petua Pro

**Petua 1: Penentu saiz posisi selamat dengan pengesahan**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Kira saiz posisi dengan pengesahan."""
    # Kira
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Dapatkan kekangan
    info = await sugar.get_symbol_info(symbol)

    # Semak sama ada pada minimum
    if volume == info.volume_min:
        print(f"AMARAN: Pada volume minimum {volume}")
        print(f"Risiko sebenar mungkin lebih tinggi daripada {risk_pct}%")

    # Semak sama ada pada maksimum
    if volume == info.volume_max:
        print(f"AMARAN: Pada volume maksimum {volume}")
        print(f"Risiko melebihi {risk_pct}% - kurangkan risiko atau lebarkan SL")

    return volume

# Penggunaan
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Petua 2: Kira risiko dolar sebenar**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Kira dan paparkan risiko dolar."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Dapatkan maklumat simbol
    info = await sugar.get_symbol_info(symbol)

    # Kira nilai pip
    pip_value = info.point * 10 * info.contract_size

    # Kira risiko dolar
    dollar_risk = sl_pips * pip_value * volume

    print(f"Baki: ${balance:.2f}")
    print(f"Risiko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Risiko sebenar: ${dollar_risk:.2f}")

# Penggunaan
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Petua 3: Peruntukan risiko berbilang posisi**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Peruntukkan jumlah risiko merentasi berbilang posisi."""
    # Bahagikan risiko sama rata
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Penggunaan
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Setiap posisi berisiko 2% (6% / 3 posisi)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Lihat Juga

- [calculate_required_margin](calculate_required_margin.md) - Kira margin untuk posisi
- [can_open_position](can_open_position.md) - Semak sama ada posisi boleh dibuka
- [get_balance](../2.%20Account_Properties/get_balance.md) - Dapatkan baki akaun
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Dapatkan parameter simbol
