# Membuka Posisi BUY dengan SL/TP (`buy_market_with_sltp`)

> **Metode Sugar:** Membuka posisi BUY di market dengan Stop Loss dan Take Profit dalam satu panggilan.

**Informasi API:**

* **Metode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Mengembalikan:** Nomor ticket posisi (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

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

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol trading (menggunakan default jika tidak ditentukan) |
| `volume` | `float` | Tidak | `0.01` | Volume posisi dalam lots |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss (harga absolut) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit (harga absolut) |
| `sl_pips` | `Optional[float]` | Tidak | `None` | Stop Loss dalam pips (alternatif untuk sl) |
| `tp_pips` | `Optional[float]` | Tidak | `None` | Take Profit dalam pips (alternatif untuk tp) |
| `comment` | `str` | Tidak | `""` | Komentar order (terlihat di terminal) |
| `magic` | `int` | Tidak | `0` | Magic number untuk identifikasi order |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Nomor ticket posisi (identifier unik) |

**Memunculkan:**

- `ValueError` jika simbol tidak ditentukan dan tidak ada default yang diatur
- `RuntimeError` jika eksekusi order gagal (returned_code != 10009)

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Membuka posisi BUY pada harga ASK saat ini
- Mengatur Stop Loss dan Take Profit otomatis
- Mendukung baik harga absolut maupun notasi pips
- Menghitung SL/TP dari pips menggunakan nilai point simbol

**Perilaku utama:**

- BUY: SL di bawah entri, TP di atas entri
- Dapat menggunakan harga absolut (sl, tp) ATAU pips (sl_pips, tp_pips)
- Perhitungan pips: `price ± (pips × point × 10)`
- Mengambil info simbol jika pips digunakan
- Slippage default: 10 points

---

## ⚡ Di Balik Layar

```
MT5Sugar.buy_market_with_sltp()
    ↓ mengambil harga
MT5Service.get_symbol_tick()
    ↓ jika pips disediakan, mengambil
MT5Sugar.get_symbol_info()
    ↓ menghitung harga SL/TP
    ↓ membangun OrderSendRequest dengan SL/TP
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar mengambil tick saat ini (harga ASK)
2. Jika sl_pips atau tp_pips disediakan, mengambil info simbol untuk nilai point
3. Menghitung harga SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Membangun OrderSendRequest dengan field stop_loss dan take_profit
5. Mengirim order melalui Service → Account → gRPC
6. Mengembalikan nomor ticket saat berhasil

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `buy_market_with_sltp()` saat:**

- Membutuhkan manajemen risiko sejak entri (SL/TP wajib)
- Ingin mengatur SL/TP dalam pips (lebih mudah daripada menghitung harga)
- Menerapkan strategi otomatis dengan risk/reward tetap
- Membutuhkan posisi terbuka dengan proteksi langsung

**Jangan gunakan saat:**

- Ingin menambahkan SL/TP nanti (gunakan `buy_market()` lalu `modify_position_sltp()`)
- Membutuhkan logika modifikasi order yang kompleks
- SL/TP tidak diperlukan sejak awal

---

## 🔗 Contoh

### Contoh 1: Menggunakan Pips (Direkomendasikan)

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

    # Buka BUY dengan SL 50 pips dan TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips di bawah entri
        tp_pips=100,  # Take Profit 100 pips di atas entri
        comment="1:2 risk/reward"
    )

    print(f"Posisi BUY dibuka: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posisi BUY dibuka: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Contoh 2: Menggunakan Harga Absolut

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

    # Dapatkan harga saat ini
    ask = await sugar.get_ask()  # 1.0850

    # Buka BUY dengan harga SL/TP spesifik
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss di 1.0800
        tp=1.0950,  # Take Profit di 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY di {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Contoh 3: Strategi Manajemen Risiko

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

    # Risiko tetap: 1% saldo akun
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # risiko 1%

    # Hitung volume berdasarkan SL 50 pip
    # Untuk EURUSD: 1 pip = $1 per 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Disederhanakan

    # Buka dengan risk/reward 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # reward 2x
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posisi: #{ticket}")
    print(f"Risiko: ${risk_amount:.2f} (1% dari ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Kesalahan Umum

**Kesalahan 1: Mencampur pips dan harga**
```python
# ERROR: Jangan campur sl/tp dengan sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Harga absolut
    tp_pips=100     # Pips
)
# Keduanya akan digunakan, tp_pips menimpa tp
```

**Solusi:** Gunakan salah satu, absolut ATAU pips, bukan keduanya
```python
# Opsi 1: Semua pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opsi 2: Semua absolut
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Kesalahan 2: Arah SL/TP salah untuk BUY**
```python
# ERROR: SL di atas entri, TP di bawah entri (terbalik!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # SALAH: SL di atas entri
    tp=1.0800   # SALAH: TP di bawah entri
)
# Order kemungkinan akan gagal atau terpicu langsung
```

**Solusi:** Ingat BUY: SL di bawah, TP di atas
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Benar: SL di bawah entri (50 pips)
    tp=1.0950   # Benar: TP di atas entri (100 pips)
)
```

**Kesalahan 3: SL/TP terlalu dekat dengan entri**
```python
# ERROR: Level stop minimum broker tidak dipatuhi
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Terlalu dekat (minimum broker 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Solusi:** Periksa level stop minimum broker
```python
# Gunakan jarak SL/TP yang wajar
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Di atas minimum broker
    tp_pips=40
)
```

---

## Tips Pro

**Tip 1: Rasio risk/reward 1:2 cepat**
```python
# Atur TP menjadi 2x SL untuk R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tip 2: Gunakan pips untuk risiko konsisten antar simbol**
```python
# Nilai pip yang sama berlaku di berbagai simbol
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Posisi {symbol}: #{ticket}")
```

**Tip 3: Hitung jumlah risiko aktual**
```python
# Periksa risiko dolar aktual sebelum trading
sl_pips = 50
volume = 0.1

# Untuk EURUSD: 1 pip ≈ $1 per 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risiko: ${risk_dollars} untuk {volume} lots dengan SL {sl_pips} pip")

if risk_dollars <= 100:  # Pemeriksaan risiko maksimum
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Lihat Juga

- [sell_market_with_sltp](sell_market_with_sltp.md) - Membuka SELL dengan SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT dengan SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Membuka BUY tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifikasi SL/TP setelah membuka
