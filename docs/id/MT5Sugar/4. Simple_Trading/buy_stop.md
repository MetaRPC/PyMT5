# Menempatkan Order BUY STOP (`buy_stop`)

> **Metode Sugar:** Menempatkan order tertunda BUY STOP untuk membeli di atas harga saat ini (entri breakout).

**Informasi API:**

* **Metode:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def buy_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol trading (menggunakan default jika tidak ditentukan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga stop (harus DI ATAS ASK saat ini) |
| `comment` | `str` | Tidak | `""` | Komentar order (terlihat di terminal) |
| `magic` | `int` | Tidak | `0` | Magic number untuk identifikasi order |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Nomor ticket order (identifier unik) |

**Memunculkan:**

- `ValueError` jika simbol tidak ditentukan dan tidak ada default yang diatur
- `RuntimeError` jika penempatan order gagal (returned_code != 10009)

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Membuat order tertunda BUY STOP
- Order terpicu ketika harga ASK naik ke level yang ditentukan
- Otomatis berubah menjadi posisi BUY saat terpicu
- Order tetap tertunda hingga terpicu atau dibatalkan

**Perilaku utama:**

- Harga BUY STOP harus DI ATAS ASK saat ini
- Digunakan untuk trading breakout (membeli ketika harga menembus resistance)
- Dieksekusi di market setelah harga stop tercapai (bukan pada harga tepat)
- Berguna untuk strategi trend following

---

## ⚡ Di Balik Layar

```
MT5Sugar.buy_stop()
    ↓ membangun OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_STOP
2. Sugar memanggil Service.place_order() dengan request
3. Service meneruskan ke Account.order_send()
4. Account mengirim request gRPC ke terminal
5. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan ticket order dari result.order
7. Order tetap tertunda hingga harga mencapai level stop

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `buy_stop()` saat:**

- Trading breakout di atas resistance
- Mengikuti tren naik (membeli momentum)
- Ingin masuk hanya jika harga mengonfirmasi arah
- Menerapkan strategi breakout

**Jangan gunakan saat:**

- Membutuhkan posisi langsung (gunakan `buy_market()`)
- Ingin membeli pada harga lebih rendah (gunakan `buy_limit()`)
- Harga mungkin berbalik sebelum mencapai stop
- Di pasar ranging (breakout palsu)

---

## 🔗 Contoh

### Contoh 1: Entri Breakout Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK saat ini: 1.0850
    # Resistance di 1.0870
    # Tempatkan BUY STOP di atas resistance
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Order BUY STOP ditempatkan: #{ticket}")

# Output:
# Order BUY STOP ditempatkan: #123456793
```

### Contoh 2: Beberapa Level Breakout

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Harga saat ini: 1.0850
    # Level resistance kunci
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Tempatkan BUY STOP sedikit di atas setiap resistance
        stop_price = resistance + 0.0005  # 5 pips di atas

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP di {stop_price}: #{ticket}")

    print(f"Total order breakout: {len(tickets)}")
```

### Contoh 3: Trend Following dengan BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan high saat ini
    ask = await sugar.get_ask()

    # Tempatkan BUY STOP 20 pips di atas harga saat ini
    # (masuk hanya jika tren naik berlanjut)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips di atas

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP di {stop_price} (mengonfirmasi tren naik)")
    print(f"Order: #{ticket}")
```

---

## Kesalahan Umum

**Kesalahan 1: Harga di bawah ASK saat ini**
```python
# ERROR: BUY STOP harus DI ATAS harga saat ini
# ASK saat ini: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Di bawah harga saat ini
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Solusi:** Pastikan harga stop di atas ASK saat ini
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (di atas harga saat ini)
ticket = await sugar.buy_stop(price=stop_price)
```

**Kesalahan 2: Mengacaukan BUY STOP dengan BUY LIMIT**
```python
# BUY LIMIT: Beli DI BAWAH harga saat ini (harga lebih baik)
# BUY STOP: Beli DI ATAS harga saat ini (breakout)

# Harga saat ini: 1.0850

# LIMIT: Beli jika harga turun ke 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Beli jika harga naik ke 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Kesalahan 3: Breakout palsu**
```python
# Harga menyentuh level stop lalu berbalik
# Order terpicu di 1.0870, lalu harga turun ke 1.0850
# Hasil: Kerugian langsung

# Order stop ditempatkan di 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Harga melonjak ke 1.0871 (memicu order)
# Harga turun kembali ke 1.0850 (kerugian)
```

**Solusi:** Tempatkan stop melampaui level signifikan dengan buffer
```python
# Tambahkan buffer melampaui resistance
resistance = 1.0870
buffer = 0.0005  # buffer 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Tips Pro

**Tip 1: Kombinasikan dengan Stop Loss**
```python
# Tempatkan BUY STOP dengan rencana SL langsung
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips di bawah entri

# Tempatkan order
ticket = await sugar.buy_stop(price=stop_price)

# Setelah order terisi (menjadi posisi), tambahkan SL
# Pantau dan modifikasi setelah posisi terbuka
```

**Tip 2: Gunakan dengan high harian**
```python
# Strategi breakout: beli di atas high kemarin
yesterday_high = 1.0865

# Tempatkan BUY STOP 5 pips di atas
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Lihat Juga

- [sell_stop](sell_stop.md) - Menempatkan order tertunda SELL STOP
- [buy_limit](buy_limit.md) - Menempatkan order tertunda BUY LIMIT
- [buy_market](buy_market.md) - Membuka posisi BUY secara langsung
