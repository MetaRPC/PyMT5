# Buka Posisi BUY dengan SL/TP (`buy_market_with_sltp`)

> **Kaedah Sugar:** Membuka posisi BUY pada pasaran dengan Stop Loss dan Take Profit dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Pulangan:** Nombor tiket posisi (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume posisi dalam lots |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss (harga mutlak) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit (harga mutlak) |
| `sl_pips` | `Optional[float]` | Tidak | `None` | Stop Loss dalam pips (alternatif kepada sl) |
| `tp_pips` | `Optional[float]` | Tidak | `None` | Take Profit dalam pips (alternatif kepada tp) |
| `comment` | `str` | Tidak | `""` | Komen order (kelihatan dalam terminal) |
| `magic` | `int` | Tidak | `0` | Nombor magic untuk pengenalan order |

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `int` | Nombor tiket posisi (pengecam unik) |

**Membangkitkan:**

- `ValueError` jika simbol tidak dinyatakan dan tiada lalai ditetapkan
- `RuntimeError` jika pelaksanaan order gagal (returned_code != 10009)

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Membuka posisi BUY pada harga ASK semasa
- Menetapkan Stop Loss dan Take Profit secara automatik
- Menyokong kedua-dua harga mutlak dan notasi pips
- Mengira SL/TP daripada pips menggunakan nilai point simbol

**Tingkah laku utama:**

- BUY: SL di bawah kemasukan, TP di atas kemasukan
- Boleh guna harga mutlak (sl, tp) ATAU pips (sl_pips, tp_pips)
- Pengiraan pips: `price ± (pips × point × 10)`
- Mengambil maklumat simbol jika pips digunakan
- Slippage lalai: 10 points

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.buy_market_with_sltp()
    ↓ mengambil harga
MT5Service.get_symbol_tick()
    ↓ jika pips diberikan, mengambil
MT5Sugar.get_symbol_info()
    ↓ mengira harga SL/TP
    ↓ membina OrderSendRequest dengan SL/TP
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mengambil tick semasa (harga ASK)
2. Jika sl_pips atau tp_pips diberikan, mengambil maklumat simbol untuk nilai point
3. Mengira harga SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Membina OrderSendRequest dengan medan stop_loss dan take_profit
5. Menghantar order melalui Service → Account → gRPC
6. Mengembalikan nombor tiket apabila berjaya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `buy_market_with_sltp()` apabila:**

- Perlu pengurusan risiko dari kemasukan (SL/TP diperlukan)
- Mahu menetapkan SL/TP dalam pips (lebih mudah daripada mengira harga)
- Melaksanakan strategi automatik dengan risiko/ganjaran tetap
- Perlu posisi dibuka dengan perlindungan serta-merta

**Jangan guna apabila:**

- Mahu menambah SL/TP kemudian (guna `buy_market()` kemudian `modify_position_sltp()`)
- Perlu logik pengubahsuaian order kompleks
- SL/TP tidak diperlukan pada awalnya

---

## 🔗 Contoh

### Contoh 1: Menggunakan Pips (Disyorkan)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka BUY dengan 50 pips SL dan 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips di bawah kemasukan
        tp_pips=100,  # Take Profit 100 pips di atas kemasukan
        comment="1:2 risk/reward"
    )

    print(f"Posisi BUY dibuka: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posisi BUY dibuka: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Contoh 2: Menggunakan Harga Mutlak

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan harga semasa
    ask = await sugar.get_ask()  # 1.0850

    # Buka BUY dengan harga SL/TP tertentu
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss pada 1.0800
        tp=1.0950,  # Take Profit pada 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY pada {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Contoh 3: Strategi Pengurusan Risiko

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Risiko tetap: 1% baki akaun
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # risiko 1%

    # Kira volume berdasarkan 50 pip SL
    # Untuk EURUSD: 1 pip = $1 setiap 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Dipermudahkan

    # Buka dengan risiko/ganjaran 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x ganjaran
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posisi: #{ticket}")
    print(f"Risiko: ${risk_amount:.2f} (1% daripada ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Perangkap Lazim

**Perangkap 1: Mencampurkan pips dan harga**
```python
# RALAT: Jangan campurkan sl/tp dengan sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Harga mutlak
    tp_pips=100     # Pips
)
# Kedua-duanya akan digunakan, tp_pips menulis ganti tp
```

**Penyelesaian:** Guna sama ada mutlak ATAU pips, bukan kedua-duanya
```python
# Pilihan 1: Semua pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Pilihan 2: Semua mutlak
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Perangkap 2: Arah SL/TP salah untuk BUY**
```python
# RALAT: SL di atas kemasukan, TP di bawah kemasukan (terbalik!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # SALAH: SL di atas kemasukan
    tp=1.0800   # SALAH: TP di bawah kemasukan
)
# Order berkemungkinan gagal atau tercetus serta-merta
```

**Penyelesaian:** Ingat BUY: SL di bawah, TP di atas
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Betul: SL di bawah kemasukan (50 pips)
    tp=1.0950   # Betul: TP di atas kemasukan (100 pips)
)
```

**Perangkap 3: SL/TP terlalu dekat dengan kemasukan**
```python
# RALAT: Tahap stop minimum broker tidak dipatuhi
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Terlalu dekat (minimum broker ialah 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Penyelesaian:** Semak tahap stop minimum broker
```python
# Guna jarak SL/TP yang munasabah
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Melebihi minimum broker
    tp_pips=40
)
```

---

## Petua Pro

**Petua 1: Nisbah risiko/ganjaran 1:2 pantas**
```python
# Tetapkan TP kepada 2x SL untuk R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Petua 2: Guna pips untuk risiko konsisten merentasi simbol**
```python
# Nilai pip sama berfungsi merentasi simbol berbeza
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} posisi: #{ticket}")
```

**Petua 3: Kira jumlah risiko sebenar**
```python
# Semak risiko dolar sebenar sebelum berdagang
sl_pips = 50
volume = 0.1

# Untuk EURUSD: 1 pip ≈ $1 setiap 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risiko: ${risk_dollars} untuk {volume} lots dengan {sl_pips} pip SL")

if risk_dollars <= 100:  # Pemeriksaan risiko maks
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Lihat Juga

- [sell_market_with_sltp](sell_market_with_sltp.md) - Buka SELL dengan SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT dengan SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka BUY tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ubah suai SL/TP selepas membuka
