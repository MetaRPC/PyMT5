# Hitung Ukuran Posisi (`calculate_position_size`)

> **Method Sugar:** Menghitung ukuran posisi optimal berdasarkan persentase risiko akun dan stop loss.

**Informasi API:**

* **Method:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Mengembalikan:** Ukuran posisi dalam lots (float)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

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

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |
| `risk_percent` | `float` | Ya | - | Risiko sebagai persentase dari saldo (mis. 2.0 untuk 2%) |
| `sl_pips` | `float` | Ya | - | Jarak Stop Loss dalam pips |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Ukuran posisi optimal dalam lots, disesuaikan dengan batasan simbol |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menghitung ukuran posisi berdasarkan persentase risiko tetap
- Menggunakan formula manajemen risiko forex standar
- Secara otomatis menyesuaikan dengan batasan volume simbol
- Mengembalikan volume yang siap digunakan dalam order

**Perilaku utama:**

- Formula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Nilai pip dihitung sebagai: `point × 10 × contract_size`
- Membulatkan ke volume_step simbol
- Membatasi ke volume_min dan volume_max
- Berdasarkan saldo akun saat ini

**Formula manajemen risiko:**

1. Hitung jumlah risiko dalam mata uang akun
2. Hitung nilai pip untuk 1 lot
3. Hitung volume = risk_amount / (sl_pips × pip_value)
4. Bulatkan dan batasi ke batasan simbol

---

## ⚡ Di Balik Layar

```
MT5Sugar.calculate_position_size()
    ↓ memanggil
MT5Sugar.get_balance()
    ↓ memanggil
MT5Sugar.get_symbol_info(symbol)
    ↓ menghitung:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ membulatkan ke volume_step
    ↓ membatasi ke volume_min/volume_max
    ↓ mengembalikan volume yang disesuaikan
```

**Rantai pemanggilan:**

1. Sugar memanggil get_balance() untuk mendapatkan saldo saat ini
2. Sugar memanggil get_symbol_info() untuk parameter simbol
3. Sugar menghitung risk_amount dari saldo dan risk_percent
4. Sugar menghitung pip_value menggunakan point dan contract_size
5. Sugar menghitung volume mentah menggunakan formula
6. Sugar membulatkan volume ke volume_step
7. Sugar membatasi ke volume_min dan volume_max
8. Mengembalikan volume akhir

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Menggunakan: get_balance (baris 386), get_symbol_info (baris 1615)

---

## Kapan Digunakan

**Gunakan `calculate_position_size()` ketika:**

- Menerapkan manajemen risiko persentase tetap
- Membangun sistem trading otomatis
- Menghitung ukuran posisi yang aman
- Penentuan ukuran posisi berbasis risiko
- Mengikuti aturan money management

**Jangan gunakan ketika:**

- Menggunakan ukuran lot tetap
- Penentuan ukuran posisi manual
- Tidak menggunakan stop loss
- Perlu penghitungan risiko yang lebih kompleks
- Ukuran posisi sudah ditentukan sebelumnya

---

## 🔗 Contoh

### Contoh 1: Risiko Dasar 2% Per Trade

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
    risk_percent = 2.0  # Risiko 2% per trade
    sl_pips = 50  # Stop loss 50 pip

    # Hitung ukuran posisi
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Ambil info akun
    balance = await sugar.get_balance()

    print(f"Saldo akun: ${balance:.2f}")
    print(f"Risiko per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Ukuran posisi: {volume} lots")

    # Tempatkan order dengan ukuran yang dihitung
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order ditempatkan: {ticket}")

# Output:
# Saldo akun: $10000.00
# Risiko per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Ukuran posisi: 0.4 lots
# Order ditempatkan: 123456789
```

### Contoh 2: Level Risiko Berbeda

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

    # Coba level risiko berbeda
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Ukuran posisi untuk {symbol} dengan SL {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Risiko {risk_pct}%: {volume} lots")

# Output:
# Ukuran posisi untuk EURUSD dengan SL 30 pip:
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

    # Ukuran stop loss berbeda
    stop_losses = [20, 50, 100, 200]

    print(f"Ukuran posisi pada risiko {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lots")

# Output:
# Ukuran posisi pada risiko 2.0%:
#   SL 20 pip: 1.0 lots
#   SL 50 pip: 0.4 lots
#   SL 100 pip: 0.2 lots
#   SL 200 pip: 0.1 lots
```

---

## Kesalahan Umum

**Kesalahan 1: Menggunakan points alih-alih pips**
```python
# ERROR: sl_pips mengharapkan pips, bukan points
sl_points = 200  # 200 points = 20 pips untuk EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Menghitung untuk 200 pips alih-alih 20 pips, volume akan 10x terlalu kecil
```

**Solusi:** Konversi points ke pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Kesalahan 2: Tidak memeriksa volume minimum**
```python
# SL yang sangat ketat atau risiko rendah mungkin menghasilkan volume < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Mengembalikan volume_min (0.01) meskipun penghitungan menghasilkan 0.001
```

**Solusi:** Periksa apa yang Anda dapatkan
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Peringatan: Menggunakan volume minimum {volume}")
    print("Pertimbangkan untuk meningkatkan risk% atau memperlebar stop loss")
```

**Kesalahan 3: Saldo berubah selama trading**
```python
# Volume dihitung berdasarkan saldo awal
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Setelah beberapa trade, saldo berubah
# Tetapi menggunakan penghitungan volume lama
await sugar.buy_market("EURUSD", volume=volume)  # Mungkin berisiko lebih/kurang dari 2%
```

**Solusi:** Hitung ulang sebelum setiap trade
```python
# Selalu hitung baru sebelum setiap trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Segera gunakan
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Tips Pro

**Tip 1: Penentu ukuran posisi yang aman dengan validasi**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Hitung ukuran posisi dengan validasi."""
    # Hitung
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Ambil batasan
    info = await sugar.get_symbol_info(symbol)

    # Periksa apakah pada minimum
    if volume == info.volume_min:
        print(f"PERINGATAN: Pada volume minimum {volume}")
        print(f"Risiko aktual mungkin lebih tinggi dari {risk_pct}%")

    # Periksa apakah pada maksimum
    if volume == info.volume_max:
        print(f"PERINGATAN: Pada volume maksimum {volume}")
        print(f"Risiko melebihi {risk_pct}% - kurangi risiko atau perlebar SL")

    return volume

# Penggunaan
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tip 2: Hitung risiko dolar aktual**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Hitung dan tampilkan risiko dolar."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Ambil info simbol
    info = await sugar.get_symbol_info(symbol)

    # Hitung nilai pip
    pip_value = info.point * 10 * info.contract_size

    # Hitung risiko dolar
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risiko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Risiko aktual: ${dollar_risk:.2f}")

# Penggunaan
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tip 3: Alokasi risiko multi-posisi**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Alokasikan total risiko ke beberapa posisi."""
    # Bagi risiko secara merata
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

- [calculate_required_margin](calculate_required_margin.md) - Hitung margin untuk posisi
- [can_open_position](can_open_position.md) - Periksa apakah posisi dapat dibuka
- [get_balance](../2.%20Account_Properties/get_balance.md) - Ambil saldo akun
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Ambil parameter simbol
