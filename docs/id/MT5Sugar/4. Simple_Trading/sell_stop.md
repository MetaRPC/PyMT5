# Menempatkan Order SELL STOP (`sell_stop`)

> **Metode Sugar:** Menempatkan order tertunda SELL STOP untuk menjual di bawah harga saat ini (entri breakdown).

**Informasi API:**

* **Metode:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def sell_stop(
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
| `price` | `float` | Ya | `0.0` | Harga stop (harus DI BAWAH BID saat ini) |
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

- Membuat order tertunda SELL STOP
- Order terpicu ketika harga BID turun ke level yang ditentukan
- Otomatis berubah menjadi posisi SELL saat terpicu
- Order tetap tertunda hingga terpicu atau dibatalkan

**Perilaku utama:**

- Harga SELL STOP harus DI BAWAH BID saat ini
- Digunakan untuk trading breakdown (menjual ketika harga menembus support)
- Dieksekusi di market setelah harga stop tercapai (bukan pada harga tepat)
- Berguna untuk strategi trend following dan breakdown support

---

## ⚡ Di Balik Layar

```
MT5Sugar.sell_stop()
    ↓ membangun OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_STOP
2. Sugar memanggil Service.place_order() dengan request
3. Service meneruskan ke Account.order_send()
4. Account mengirim request gRPC ke terminal
5. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan ticket order dari result.order
7. Order tetap tertunda hingga harga mencapai level stop

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `sell_stop()` saat:**

- Trading breakdown di bawah support
- Mengikuti tren turun (menjual momentum)
- Ingin masuk hanya jika harga mengonfirmasi arah
- Menerapkan strategi breakdown

**Jangan gunakan saat:**

- Membutuhkan posisi langsung (gunakan `sell_market()`)
- Ingin menjual pada harga lebih tinggi (gunakan `sell_limit()`)
- Harga mungkin berbalik sebelum mencapai stop
- Di pasar ranging (breakdown palsu)

---

## 🔗 Contoh

### Contoh 1: Entri Breakdown Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID saat ini: 1.0850
    # Support di 1.0830
    # Tempatkan SELL STOP di bawah support
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Order SELL STOP ditempatkan: #{ticket}")

# Output:
# Order SELL STOP ditempatkan: #123456794
```

### Contoh 2: Beberapa Level Support

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Harga saat ini: 1.0850
    # Level support kunci
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Tempatkan SELL STOP sedikit di bawah setiap support
        stop_price = support - 0.0005  # 5 pips di bawah

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP di {stop_price}: #{ticket}")

    print(f"Total order breakdown: {len(tickets)}")
```

### Contoh 3: Trend Following dengan SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan low saat ini
    bid = await sugar.get_bid()

    # Tempatkan SELL STOP 20 pips di bawah harga saat ini
    # (masuk hanya jika tren turun berlanjut)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips di bawah

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP di {stop_price} (mengonfirmasi tren turun)")
    print(f"Order: #{ticket}")
```

---

## Kesalahan Umum

**Kesalahan 1: Harga di atas BID saat ini**
```python
# ERROR: SELL STOP harus DI BAWAH harga saat ini
# BID saat ini: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Di atas harga saat ini
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Solusi:** Pastikan harga stop di bawah BID saat ini
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (di bawah harga saat ini)
ticket = await sugar.sell_stop(price=stop_price)
```

**Kesalahan 2: Mengacaukan SELL STOP dengan SELL LIMIT**
```python
# SELL LIMIT: Jual DI ATAS harga saat ini (harga lebih baik)
# SELL STOP: Jual DI BAWAH harga saat ini (breakdown)

# Harga saat ini: 1.0850

# LIMIT: Jual jika harga naik ke 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Jual jika harga turun ke 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Kesalahan 3: Breakdown palsu**
```python
# Harga menyentuh level stop lalu berbalik
# Order terpicu di 1.0830, lalu harga naik ke 1.0850
# Hasil: Kerugian langsung

# Order stop ditempatkan di 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Harga melonjak ke 1.0829 (memicu order)
# Harga naik kembali ke 1.0850 (kerugian)
```

**Solusi:** Tempatkan stop melampaui level signifikan dengan buffer
```python
# Tambahkan buffer melampaui support
support = 1.0830
buffer = 0.0005  # buffer 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Tips Pro

**Tip 1: Gunakan dengan low harian**
```python
# Strategi breakdown: jual di bawah low kemarin
yesterday_low = 1.0835

# Tempatkan SELL STOP 5 pips di bawah
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Tip 2: Kombinasikan dengan beberapa timeframe**
```python
# Tempatkan SELL STOP di bawah support pada beberapa timeframe
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Gunakan support terkuat (terendah)
main_support = min(h4_support, h1_support, m15_support)

# Tempatkan di bawah support terkuat
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Lihat Juga

- [buy_stop](buy_stop.md) - Menempatkan order tertunda BUY STOP
- [sell_limit](sell_limit.md) - Menempatkan order tertunda SELL LIMIT
- [sell_market](sell_market.md) - Membuka posisi SELL secara langsung

