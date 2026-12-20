# Letak Order BUY LIMIT (`buy_limit`)

> **Kaedah Sugar:** Meletak pending order BUY LIMIT untuk beli di bawah harga semasa.

**Maklumat API:**

* **Kaedah:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga limit (mesti DI BAWAH ASK semasa) |
| `comment` | `str` | Tidak | `""` | Komen order (kelihatan dalam terminal) |
| `magic` | `int` | Tidak | `0` | Nombor magic untuk pengenalan order |

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `int` | Nombor tiket order (pengecam unik) |

**Membangkitkan:**

- `ValueError` jika simbol tidak dinyatakan dan tiada lalai ditetapkan
- `RuntimeError` jika peletakan order gagal (returned_code != 10009)

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Mencipta pending order BUY LIMIT
- Order tercetus apabila harga ASK jatuh ke tahap ditentukan
- Bertukar automatik kepada posisi BUY apabila tercetus
- Order kekal pending sehingga tercetus atau dibatalkan

**Tingkah laku utama:**

- Harga BUY LIMIT mesti DI BAWAH ASK semasa
- Order dilaksanakan hanya pada harga ditentukan atau lebih baik
- Digunakan untuk beli pada harga lebih rendah (beli waktu jatuh)
- Tidak menggunakan gelinciran (limit order dipenuhi pada harga tepat)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.buy_limit()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar memanggil Service.place_order() dengan permintaan
3. Service memajukan ke Account.order_send()
4. Account menghantar permintaan gRPC ke terminal
5. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan tiket order daripada result.order
7. Order kekal pending dalam terminal sehingga harga dicapai

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `buy_limit()` apabila:**

- Mahu beli pada harga lebih rendah (tunggu pullback)
- Merancang kemasukan sebelum harga mencapai tahap
- Elakkan membayar spread pada pelaksanaan serta-merta
- Melaksanakan strategi beli waktu jatuh

**Jangan guna apabila:**

- Perlukan posisi serta-merta (guna `buy_market()`)
- Mahu beli di atas harga semasa (guna `buy_stop()`)
- Harga mungkin tidak akan mencapai tahap limit (pertimbangkan order pasaran)

---

## 🔗 Contoh

### Contoh 1: Order Buy Limit Asas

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

    # ASK semasa: 1.0850
    # Letak BUY LIMIT pada 1.0840 (di bawah harga semasa)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"Order BUY LIMIT diletakkan: #{ticket}")

# Output:
# Order BUY LIMIT diletakkan: #123456791
```

### Contoh 2: Berbilang Order Limit (Dagangan Grid)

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

    # Harga semasa: 1.0850
    # Letak order BUY LIMIT pada berbilang tahap
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} pada {price}")

    print(f"Jumlah order diletakkan: {len(tickets)}")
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

    # Dapatkan harga semasa
    ask = await sugar.get_ask()

    # Letak limit 20 pips di bawah harga semasa
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips di bawah

    # Pastikan harga munasabah
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT ditetapkan pada {limit_price}")
    else:
        print("Harga limit yang dikira tidak sah")
```

---

## Perangkap Lazim

**Perangkap 1: Harga di atas ASK semasa**
```python
# RALAT: BUY LIMIT mesti DI BAWAH harga semasa
# ASK semasa: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Di atas harga semasa
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Penyelesaian:** Pastikan harga limit di bawah ASK semasa
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (di bawah semasa)
ticket = await sugar.buy_limit(price=limit_price)
```

**Perangkap 2: Format harga salah**
```python
# RALAT: Menggunakan pips dan bukan harga
ticket = await sugar.buy_limit(price=20)  # SALAH: 20 bukan harga
```

**Penyelesaian:** Guna harga sebenar, bukan pips
```python
# Dapatkan harga semasa dahulu
ask = await sugar.get_ask()  # 1.0850

# Kira harga sasaran
target = ask - 0.0020  # 20 pips di bawah untuk EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Petua Pro

**Petua 1: Guna digit simbol untuk ketepatan harga**
```python
# Pastikan harga mempunyai tempat perpuluhan betul
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Bulatkan harga limit ke digit simbol
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Petua 2: Pantau pending order**
```python
# Letak order limit
ticket = await sugar.buy_limit(price=1.0840)

# Semak jika order masih pending atau dipenuhi
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} masih pending")
        break
else:
    print(f"Order {ticket} dipenuhi (menjadi posisi)")
```

**Petua 3: Gabungkan dengan Stop Loss**
```python
# Letak order limit, kemudian ubah suai dengan SL setelah dipenuhi
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Tunggu order dipenuhi (menjadi posisi)
# Kemudian tambah stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order belum dipenuhi")
```

---

## 📚 Lihat Juga

- [sell_limit](sell_limit.md) - Letak pending order SELL LIMIT
- [buy_stop](buy_stop.md) - Letak pending order BUY STOP
- [buy_market](buy_market.md) - Buka posisi BUY serta-merta
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT dengan SL/TP
