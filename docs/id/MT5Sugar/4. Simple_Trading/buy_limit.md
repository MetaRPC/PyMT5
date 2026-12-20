# Menempatkan Order BUY LIMIT (`buy_limit`)

> **Metode Sugar:** Menempatkan order tertunda BUY LIMIT untuk membeli di bawah harga saat ini.

**Informasi API:**

* **Metode:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def buy_limit(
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
| `price` | `float` | Ya | `0.0` | Harga limit (harus DI BAWAH ASK saat ini) |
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

- Membuat order tertunda BUY LIMIT
- Order terpicu ketika harga ASK turun ke level yang ditentukan
- Otomatis berubah menjadi posisi BUY saat terpicu
- Order tetap tertunda hingga terpicu atau dibatalkan

**Perilaku utama:**

- Harga BUY LIMIT harus DI BAWAH ASK saat ini
- Order dieksekusi hanya pada harga yang ditentukan atau lebih baik
- Digunakan untuk membeli pada harga lebih rendah (buy the dip)
- Tidak menggunakan slippage (order limit terisi pada harga tepat)

---

## ⚡ Di Balik Layar

```
MT5Sugar.buy_limit()
    ↓ membangun OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar memanggil Service.place_order() dengan request
3. Service meneruskan ke Account.order_send()
4. Account mengirim request gRPC ke terminal
5. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan ticket order dari result.order
7. Order tetap tertunda di terminal hingga harga tercapai

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `buy_limit()` saat:**

- Ingin membeli pada harga lebih rendah (menunggu pullback)
- Merencanakan entri sebelum harga mencapai level
- Menghindari membayar spread pada eksekusi langsung
- Menerapkan strategi buy the dip

**Jangan gunakan saat:**

- Membutuhkan posisi langsung (gunakan `buy_market()`)
- Ingin membeli di atas harga saat ini (gunakan `buy_stop()`)
- Harga mungkin tidak pernah mencapai level limit (pertimbangkan market order)

---

## 🔗 Contoh

### Contoh 1: Order Buy Limit Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK saat ini: 1.0850
    # Tempatkan BUY LIMIT di 1.0840 (di bawah harga saat ini)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Order BUY LIMIT ditempatkan: #{ticket}")

# Output:
# Order BUY LIMIT ditempatkan: #123456791
```

### Contoh 2: Beberapa Order Limit (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Harga saat ini: 1.0850
    # Tempatkan order BUY LIMIT di beberapa level
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} di {price}")

    print(f"Total order ditempatkan: {len(tickets)}")
```

### Contoh 3: Order Limit Bersyarat

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Dapatkan harga saat ini
    ask = await sugar.get_ask()

    # Tempatkan limit 20 pips di bawah harga saat ini
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips di bawah

    # Pastikan harga wajar
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT diatur di {limit_price}")
    else:
        print("Harga limit yang dihitung tidak valid")
```

---

## Kesalahan Umum

**Kesalahan 1: Harga di atas ASK saat ini**
```python
# ERROR: BUY LIMIT harus DI BAWAH harga saat ini
# ASK saat ini: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Di atas harga saat ini
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Solusi:** Pastikan harga limit di bawah ASK saat ini
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (di bawah harga saat ini)
ticket = await sugar.buy_limit(price=limit_price)
```

**Kesalahan 2: Format harga salah**
```python
# ERROR: Menggunakan pips alih-alih harga
ticket = await sugar.buy_limit(price=20)  # SALAH: 20 bukan harga
```

**Solusi:** Gunakan harga aktual, bukan pips
```python
# Dapatkan harga saat ini terlebih dahulu
ask = await sugar.get_ask()  # 1.0850

# Hitung harga target
target = ask - 0.0020  # 20 pips di bawah untuk EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Tips Pro

**Tip 1: Gunakan digits simbol untuk presisi harga**
```python
# Pastikan harga memiliki jumlah desimal yang benar
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Bulatkan harga limit ke digits simbol
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Tip 2: Pantau order tertunda**
```python
# Tempatkan order limit
ticket = await sugar.buy_limit(price=1.0840)

# Periksa apakah order masih tertunda atau sudah terisi
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} masih tertunda")
        break
else:
    print(f"Order {ticket} terisi (menjadi posisi)")
```

**Tip 3: Kombinasikan dengan Stop Loss**
```python
# Tempatkan order limit, lalu modifikasi dengan SL setelah terisi
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Tunggu order terisi (menjadi posisi)
# Lalu tambahkan stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL 20 pips
    )
except ValueError:
    print("Order belum terisi")
```

---

## 📚 Lihat Juga

- [sell_limit](sell_limit.md) - Menempatkan order tertunda SELL LIMIT
- [buy_stop](buy_stop.md) - Menempatkan order tertunda BUY STOP
- [buy_market](buy_market.md) - Membuka posisi BUY secara langsung
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT dengan SL/TP
