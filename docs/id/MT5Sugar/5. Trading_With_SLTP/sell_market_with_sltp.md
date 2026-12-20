# Membuka Posisi SELL dengan SL/TP (`sell_market_with_sltp`)

> **Metode Sugar:** Membuka posisi SELL di market dengan Stop Loss dan Take Profit dalam satu panggilan.

**Informasi API:**

* **Metode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Mengembalikan:** Nomor ticket posisi (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def sell_market_with_sltp(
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

- Membuka posisi SELL pada harga BID saat ini
- Mengatur Stop Loss dan Take Profit otomatis
- Mendukung baik harga absolut maupun notasi pips
- Menghitung SL/TP dari pips menggunakan nilai point simbol

**Perilaku utama:**

- SELL: SL di atas entri, TP di bawah entri
- Dapat menggunakan harga absolut (sl, tp) ATAU pips (sl_pips, tp_pips)
- Perhitungan pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Mengambil info simbol jika pips digunakan
- Slippage default: 10 points

---

## ⚡ Di Balik Layar

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar mengambil tick saat ini (harga BID)
2. Jika sl_pips atau tp_pips disediakan, mengambil info simbol untuk nilai point
3. Menghitung harga SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Membangun OrderSendRequest dengan field stop_loss dan take_profit
5. Mengirim order melalui Service → Account → gRPC
6. Mengembalikan nomor ticket saat berhasil

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `sell_market_with_sltp()` saat:**

- Membutuhkan manajemen risiko sejak entri (SL/TP wajib)
- Ingin mengatur SL/TP dalam pips (lebih mudah daripada menghitung harga)
- Menerapkan strategi otomatis dengan risk/reward tetap
- Memperkirakan harga akan turun dengan risiko yang terdefinisi

**Jangan gunakan saat:**

- Ingin menambahkan SL/TP nanti (gunakan `sell_market()` lalu `modify_position_sltp()`)
- Membutuhkan logika modifikasi order yang kompleks
- SL/TP tidak diperlukan sejak awal

---

## 🔗 Contoh

### Contoh 1: Menggunakan Pips (Direkomendasikan)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka SELL dengan SL 50 pips dan TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips di atas entri
        tp_pips=100,  # Take Profit 100 pips di bawah entri
        comment="1:2 risk/reward"
    )

    print(f"Posisi SELL dibuka: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posisi SELL dibuka: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Contoh 2: Menggunakan Harga Absolut

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan harga saat ini
    bid = await sugar.get_bid()  # 1.0850

    # Buka SELL dengan harga SL/TP spesifik
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss di 1.0900 (di atas entri)
        tp=1.0750,  # Take Profit di 1.0750 (di bawah entri)
        comment="Resistance/Support levels"
    )

    print(f"SELL di {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Contoh 3: Strategi Tren Turun

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Periksa apakah dalam tren turun (disederhanakan)
    bid = await sugar.get_bid()

    # Buka SELL mengharapkan kelanjutan
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop ketat
        tp_pips=120,  # reward 3x
        comment="Downtrend continuation"
    )

    print(f"Posisi SELL: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Pantau posisi
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L saat ini: ${floating_profit:.2f}")
```

---

## Kesalahan Umum

**Kesalahan 1: Arah SL/TP salah untuk SELL**
```python
# ERROR: SL di bawah entri, TP di atas entri (terbalik!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # SALAH: SL di bawah entri
    tp=1.0900   # SALAH: TP di atas entri
)
# Order kemungkinan akan gagal atau terpicu langsung
```

**Solusi:** Ingat SELL: SL di atas, TP di bawah
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Benar: SL di atas entri (50 pips)
    tp=1.0750   # Benar: TP di bawah entri (100 pips)
)
```

**Kesalahan 2: Mengacaukan logika SL/TP BUY dan SELL**
```python
# BUY: SL di bawah, TP di atas
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips DI BAWAH entri
    tp_pips=100  # 100 pips DI ATAS entri
)

# SELL: SL di atas, TP di bawah (kebalikannya!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips DI ATAS entri
    tp_pips=100  # 100 pips DI BAWAH entri
)
```

**Kesalahan 3: Menggunakan harga absolut yang sama untuk beberapa trade**
```python
# ERROR: Pasar bergerak, harga SL/TP lama tidak valid
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 jam kemudian, harga di 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Masih valid tetapi sangat jauh (100 pips!)
    tp=1.0750   # Sudah tercapai! Order gagal
)
```

**Solusi:** Gunakan pips untuk perilaku yang konsisten
```python
# Berfungsi terlepas dari harga saat ini
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Kemudian, masih berfungsi dengan benar
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Tips Pro

**Tip 1: Trailing SELL dengan entri yang membaik**
```python
# Jika harga bergerak turun, tunggu entri yang lebih baik
initial_bid = await sugar.get_bid()  # 1.0850

# Tunggu 60 detik
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Entri lebih baik (harga turun)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tip 2: Kombinasikan dengan level resistance**
```python
# Jual di resistance dengan SL di atas resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Hanya trading jika dekat resistance
if abs(bid - resistance) < 0.0010:  # Dalam 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips di atas resistance
        tp=resistance - 0.0100,  # TP 100 pips di bawah
        comment="Sell at resistance"
    )
```

**Tip 3: Scale in dengan beberapa posisi**
```python
# Buka beberapa posisi SELL dengan level TP berbeda
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Membuka {len(tickets)} posisi berskala")
```

---

## 📚 Lihat Juga

- [buy_market_with_sltp](buy_market_with_sltp.md) - Membuka BUY dengan SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Membuka SELL tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifikasi SL/TP setelah membuka
