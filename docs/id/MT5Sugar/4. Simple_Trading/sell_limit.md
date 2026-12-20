# Menempatkan Order SELL LIMIT (`sell_limit`)

> **Metode Sugar:** Menempatkan order tertunda SELL LIMIT untuk menjual di atas harga saat ini.

**Informasi API:**

* **Metode:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def sell_limit(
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
| `price` | `float` | Ya | `0.0` | Harga limit (harus DI ATAS BID saat ini) |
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

- Membuat order tertunda SELL LIMIT
- Order terpicu ketika harga BID naik ke level yang ditentukan
- Otomatis berubah menjadi posisi SELL saat terpicu
- Order tetap tertunda hingga terpicu atau dibatalkan

**Perilaku utama:**

- Harga SELL LIMIT harus DI ATAS BID saat ini
- Order dieksekusi hanya pada harga yang ditentukan atau lebih baik
- Digunakan untuk menjual pada harga lebih tinggi (sell the rally)
- Tidak menggunakan slippage (order limit terisi pada harga tepat)

---

## ⚡ Di Balik Layar

```
MT5Sugar.sell_limit()
    ↓ membangun OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar memanggil Service.place_order() dengan request
3. Service meneruskan ke Account.order_send()
4. Account mengirim request gRPC ke terminal
5. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan ticket order dari result.order
7. Order tetap tertunda di terminal hingga harga tercapai

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `sell_limit()` saat:**

- Ingin menjual pada harga lebih tinggi (menunggu rally)
- Merencanakan entri sebelum harga mencapai level
- Memperkirakan harga akan naik lalu turun (sell the top)
- Menerapkan strategi sell the rally

**Jangan gunakan saat:**

- Membutuhkan posisi langsung (gunakan `sell_market()`)
- Ingin menjual di bawah harga saat ini (gunakan `sell_stop()`)
- Harga mungkin tidak pernah mencapai level limit (pertimbangkan market order)

---

## 🔗 Contoh

### Contoh 1: Order Sell Limit Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID saat ini: 1.0850
    # Tempatkan SELL LIMIT di 1.0860 (di atas harga saat ini)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Order SELL LIMIT ditempatkan: #{ticket}")

# Output:
# Order SELL LIMIT ditempatkan: #123456792
```

### Contoh 2: Target Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY terlebih dahulu
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posisi BUY: #{buy_ticket}")

    # Atur order SELL LIMIT sebagai target keuntungan
    # Harga saat ini: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Target keuntungan #{ticket} di {price}")
```

### Contoh 3: Menjual di Level Resistance

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Level resistance yang diketahui
    resistance = 1.0900

    # Harga saat ini
    bid = await sugar.get_bid()

    # Hanya tempatkan order jika di bawah resistance
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT di resistance {resistance}: #{ticket}")

        # Jarak ke resistance
        pips_away = (resistance - bid) / 0.0001
        print(f"Resistance berjarak {pips_away:.1f} pips")
    else:
        print("Sudah di atas level resistance")
```

---

## Kesalahan Umum

**Kesalahan 1: Harga di bawah BID saat ini**
```python
# ERROR: SELL LIMIT harus DI ATAS harga saat ini
# BID saat ini: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Di bawah harga saat ini
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Solusi:** Pastikan harga limit di atas BID saat ini
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (di atas harga saat ini)
ticket = await sugar.sell_limit(price=limit_price)
```

**Kesalahan 2: Mengacaukan dengan penutupan BUY**
```python
# SALAH: Mengira SELL LIMIT akan menutup posisi BUY
buy_ticket = await sugar.buy_market()

# Ini TIDAK menutup posisi BUY
# Ini membuat order tertunda SELL LIMIT BARU
sell_ticket = await sugar.sell_limit(price=1.0870)

# Untuk menutup posisi BUY, gunakan:
await sugar.close_position(buy_ticket)
```

**Kesalahan 3: Terlalu jauh dari harga saat ini**
```python
# Order mungkin tidak pernah terisi jika harga terlalu jauh
bid = await sugar.get_bid()  # 1.0850

# Menempatkan 500 pips di atas (mungkin tidak pernah tercapai)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Order tetap tertunda tanpa batas
```

**Solusi:** Gunakan target harga yang realistis
```python
bid = await sugar.get_bid()

# Target wajar: 20-50 pips di atas
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Tips Pro

**Tip 1: Strategi grid selling**
```python
# Tempatkan beberapa order SELL LIMIT di atas harga saat ini
bid = await sugar.get_bid()

# Buat grid setiap 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid level {i}: {price}")
```

**Tip 2: Kombinasikan dengan support/resistance**
```python
# Analisis teknikal: tempatkan order di resistance
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Tempatkan SELL LIMIT di resistance terdekat di atas
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order ditempatkan di resistance: {level}")
        break
```

---

## 📚 Lihat Juga

- [buy_limit](buy_limit.md) - Menempatkan order tertunda BUY LIMIT
- [sell_stop](sell_stop.md) - Menempatkan order tertunda SELL STOP
- [sell_market](sell_market.md) - Membuka posisi SELL secara langsung
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
