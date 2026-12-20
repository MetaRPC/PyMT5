# Letak Order BUY STOP (`buy_stop`)

> **Kaedah Sugar:** Meletak pending order BUY STOP untuk beli di atas harga semasa (kemasukan breakout).

**Maklumat API:**

* **Kaedah:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga stop (mesti DI ATAS ASK semasa) |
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

- Mencipta pending order BUY STOP
- Order tercetus apabila harga ASK naik ke tahap ditentukan
- Bertukar automatik kepada posisi BUY apabila tercetus
- Order kekal pending sehingga tercetus atau dibatalkan

**Tingkah laku utama:**

- Harga BUY STOP mesti DI ATAS ASK semasa
- Digunakan untuk dagangan breakout (beli apabila harga menembusi rintangan)
- Dilaksanakan pada pasaran setelah harga stop dicapai (bukan pada harga tepat)
- Berguna untuk strategi mengikut trend

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.buy_stop()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_STOP
2. Sugar memanggil Service.place_order() dengan permintaan
3. Service memajukan ke Account.order_send()
4. Account menghantar permintaan gRPC ke terminal
5. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan tiket order daripada result.order
7. Order kekal pending sehingga harga mencapai tahap stop

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `buy_stop()` apabila:**

- Berdagang breakout di atas rintangan
- Mengikut trend menaik (beli momentum)
- Mahu masuk hanya jika harga mengesahkan arah
- Melaksanakan strategi breakout

**Jangan guna apabila:**

- Perlukan posisi serta-merta (guna `buy_market()`)
- Mahu beli pada harga lebih rendah (guna `buy_limit()`)
- Harga mungkin berbalik sebelum mencapai stop
- Dalam pasaran mendatar (breakout palsu)

---

## 🔗 Contoh

### Contoh 1: Kemasukan Breakout Asas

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

    # ASK semasa: 1.0850
    # Rintangan pada 1.0870
    # Letak BUY STOP di atas rintangan
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"Order BUY STOP diletakkan: #{ticket}")

# Output:
# Order BUY STOP diletakkan: #123456793
```

### Contoh 2: Berbilang Tahap Breakout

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

    # Harga semasa: 1.0850
    # Tahap rintangan utama
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Letak BUY STOP sedikit di atas setiap rintangan
        stop_price = resistance + 0.0005  # 5 pips di atas

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP pada {stop_price}: #{ticket}")

    print(f"Jumlah order breakout: {len(tickets)}")
```

### Contoh 3: Mengikut Trend dengan BUY STOP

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

    # Dapatkan tinggi semasa
    ask = await sugar.get_ask()

    # Letak BUY STOP 20 pips di atas harga semasa
    # (masuk hanya jika aliran menaik berterusan)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips di atas

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP pada {stop_price} (mengesahkan aliran menaik)")
    print(f"Order: #{ticket}")
```

---

## Perangkap Lazim

**Perangkap 1: Harga di bawah ASK semasa**
```python
# RALAT: BUY STOP mesti DI ATAS harga semasa
# ASK semasa: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Di bawah harga semasa
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Penyelesaian:** Pastikan harga stop di atas ASK semasa
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (di atas semasa)
ticket = await sugar.buy_stop(price=stop_price)
```

**Perangkap 2: Mengelirukan BUY STOP dengan BUY LIMIT**
```python
# BUY LIMIT: Beli DI BAWAH harga semasa (harga lebih baik)
# BUY STOP: Beli DI ATAS harga semasa (breakout)

# Harga semasa: 1.0850

# LIMIT: Beli jika harga jatuh ke 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Beli jika harga naik ke 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Perangkap 3: Breakout palsu**
```python
# Harga menyentuh tahap stop kemudian berbalik
# Order tercetus pada 1.0870, kemudian harga jatuh ke 1.0850
# Keputusan: Rugi serta-merta

# Order stop diletakkan pada 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Harga melonjak ke 1.0871 (mencetus order)
# Harga jatuh semula ke 1.0850 (rugi)
```

**Penyelesaian:** Letak stop melepasi tahap penting dengan penimbal
```python
# Tambah penimbal melepasi rintangan
resistance = 1.0870
buffer = 0.0005  # penimbal 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Petua Pro

**Petua 1: Gabungkan dengan Stop Loss**
```python
# Letak BUY STOP dengan pelan SL serta-merta
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips di bawah kemasukan

# Letak order
ticket = await sugar.buy_stop(price=stop_price)

# Selepas order dipenuhi (menjadi posisi), tambah SL
# Pantau dan ubah suai setelah posisi dibuka
```

**Petua 2: Guna dengan tinggi harian**
```python
# Strategi breakout: beli di atas tinggi semalam
yesterday_high = 1.0865

# Letak BUY STOP 5 pips di atas
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Lihat Juga

- [sell_stop](sell_stop.md) - Letak pending order SELL STOP
- [buy_limit](buy_limit.md) - Letak pending order BUY LIMIT
- [buy_market](buy_market.md) - Buka posisi BUY serta-merta
