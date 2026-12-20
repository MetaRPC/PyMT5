# Buka Posisi SELL dengan SL/TP (`sell_market_with_sltp`)

> **Kaedah Sugar:** Membuka posisi SELL pada pasaran dengan Stop Loss dan Take Profit dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Pulangan:** Nombor tiket posisi (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

- Membuka posisi SELL pada harga BID semasa
- Menetapkan Stop Loss dan Take Profit secara automatik
- Menyokong kedua-dua harga mutlak dan notasi pips
- Mengira SL/TP daripada pips menggunakan nilai point simbol

**Tingkah laku utama:**

- SELL: SL di atas kemasukan, TP di bawah kemasukan
- Boleh guna harga mutlak (sl, tp) ATAU pips (sl_pips, tp_pips)
- Pengiraan pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Mengambil maklumat simbol jika pips digunakan
- Slippage lalai: 10 points

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar mengambil tick semasa (harga BID)
2. Jika sl_pips atau tp_pips diberikan, mengambil maklumat simbol untuk nilai point
3. Mengira harga SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Membina OrderSendRequest dengan medan stop_loss dan take_profit
5. Menghantar order melalui Service → Account → gRPC
6. Mengembalikan nombor tiket apabila berjaya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `sell_market_with_sltp()` apabila:**

- Perlu pengurusan risiko dari kemasukan (SL/TP diperlukan)
- Mahu menetapkan SL/TP dalam pips (lebih mudah daripada mengira harga)
- Melaksanakan strategi automatik dengan risiko/ganjaran tetap
- Menjangka harga jatuh dengan risiko ditakrifkan

**Jangan guna apabila:**

- Mahu menambah SL/TP kemudian (guna `sell_market()` kemudian `modify_position_sltp()`)
- Perlu logik pengubahsuaian order kompleks
- SL/TP tidak diperlukan pada awalnya

---

## 🔗 Contoh

### Contoh 1: Menggunakan Pips (Disyorkan)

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

    # Buka SELL dengan 50 pips SL dan 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips di atas kemasukan
        tp_pips=100,  # Take Profit 100 pips di bawah kemasukan
        comment="1:2 risk/reward"
    )

    print(f"Posisi SELL dibuka: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posisi SELL dibuka: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Contoh 2: Menggunakan Harga Mutlak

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

    # Dapatkan harga semasa
    bid = await sugar.get_bid()  # 1.0850

    # Buka SELL dengan harga SL/TP tertentu
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss pada 1.0900 (di atas kemasukan)
        tp=1.0750,  # Take Profit pada 1.0750 (di bawah kemasukan)
        comment="Resistance/Support levels"
    )

    print(f"SELL pada {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Contoh 3: Strategi Trend Menurun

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

    # Semak jika dalam trend menurun (dipermudahkan)
    bid = await sugar.get_bid()

    # Buka SELL menjangka penerusan
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop ketat
        tp_pips=120,  # 3x ganjaran
        comment="Downtrend continuation"
    )

    print(f"Posisi SELL: #{ticket}")
    print(f"Risiko/Ganjaran: 1:3")

    # Pantau posisi
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L semasa: ${floating_profit:.2f}")
```

---

## Perangkap Lazim

**Perangkap 1: Arah SL/TP salah untuk SELL**
```python
# RALAT: SL di bawah kemasukan, TP di atas kemasukan (terbalik!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # SALAH: SL di bawah kemasukan
    tp=1.0900   # SALAH: TP di atas kemasukan
)
# Order berkemungkinan gagal atau tercetus serta-merta
```

**Penyelesaian:** Ingat SELL: SL di atas, TP di bawah
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Betul: SL di atas kemasukan (50 pips)
    tp=1.0750   # Betul: TP di bawah kemasukan (100 pips)
)
```

**Perangkap 2: Mengelirukan logik SL/TP BUY dan SELL**
```python
# BUY: SL di bawah, TP di atas
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips DI BAWAH kemasukan
    tp_pips=100  # 100 pips DI ATAS kemasukan
)

# SELL: SL di atas, TP di bawah (bertentangan!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips DI ATAS kemasukan
    tp_pips=100  # 100 pips DI BAWAH kemasukan
)
```

**Perangkap 3: Menggunakan harga mutlak sama untuk berbilang dagangan**
```python
# RALAT: Pasaran bergerak, harga SL/TP lama tidak sah
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 jam kemudian, harga pada 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Masih sah tetapi sangat jauh (100 pips!)
    tp=1.0750   # Sudah dicapai! Order gagal
)
```

**Penyelesaian:** Guna pips untuk tingkah laku konsisten
```python
# Berfungsi tanpa mengira harga semasa
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Kemudian, masih berfungsi dengan betul
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Petua Pro

**Petua 1: SELL mengekor dengan kemasukan bertambah baik**
```python
# Jika harga bergerak turun, tunggu kemasukan lebih baik
initial_bid = await sugar.get_bid()  # 1.0850

# Tunggu 60 saat
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Kemasukan lebih baik (harga jatuh)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Petua 2: Gabungkan dengan tahap rintangan**
```python
# Jual pada rintangan dengan SL di atas rintangan
resistance = 1.0900
bid = await sugar.get_bid()

# Hanya berdagang jika dekat rintangan
if abs(bid - resistance) < 0.0010:  # Dalam 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips di atas rintangan
        tp=resistance - 0.0100,  # TP 100 pips di bawah
        comment="Sell at resistance"
    )
```

**Petua 3: Skala masuk dengan berbilang posisi**
```python
# Buka berbilang posisi SELL dengan tahap TP berbeza
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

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

- [buy_market_with_sltp](buy_market_with_sltp.md) - Buka BUY dengan SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Buka SELL tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ubah suai SL/TP selepas membuka
