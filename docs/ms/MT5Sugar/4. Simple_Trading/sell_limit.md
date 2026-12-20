# Letak Order SELL LIMIT (`sell_limit`)

> **Kaedah Sugar:** Meletak pending order SELL LIMIT untuk jual di atas harga semasa.

**Maklumat API:**

* **Kaedah:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga limit (mesti DI ATAS BID semasa) |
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

- Mencipta pending order SELL LIMIT
- Order tercetus apabila harga BID naik ke tahap ditentukan
- Bertukar automatik kepada posisi SELL apabila tercetus
- Order kekal pending sehingga tercetus atau dibatalkan

**Tingkah laku utama:**

- Harga SELL LIMIT mesti DI ATAS BID semasa
- Order dilaksanakan hanya pada harga ditentukan atau lebih baik
- Digunakan untuk jual pada harga lebih tinggi (jual waktu rali)
- Tidak menggunakan gelinciran (limit order dipenuhi pada harga tepat)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.sell_limit()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar memanggil Service.place_order() dengan permintaan
3. Service memajukan ke Account.order_send()
4. Account menghantar permintaan gRPC ke terminal
5. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan tiket order daripada result.order
7. Order kekal pending dalam terminal sehingga harga dicapai

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `sell_limit()` apabila:**

- Mahu jual pada harga lebih tinggi (tunggu rali)
- Merancang kemasukan sebelum harga mencapai tahap
- Menjangkakan harga naik kemudian jatuh (jual di puncak)
- Melaksanakan strategi jual waktu rali

**Jangan guna apabila:**

- Perlukan posisi serta-merta (guna `sell_market()`)
- Mahu jual di bawah harga semasa (guna `sell_stop()`)
- Harga mungkin tidak akan mencapai tahap limit (pertimbangkan order pasaran)

---

## 🔗 Contoh

### Contoh 1: Order Sell Limit Asas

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

    # BID semasa: 1.0850
    # Letak SELL LIMIT pada 1.0860 (di atas harga semasa)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"Order SELL LIMIT diletakkan: #{ticket}")

# Output:
# Order SELL LIMIT diletakkan: #123456792
```

### Contoh 2: Sasaran Ambil Untung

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

    # Buka posisi BUY dahulu
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posisi BUY: #{buy_ticket}")

    # Tetapkan order SELL LIMIT sebagai sasaran keuntungan
    # Harga semasa: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Ambil untung 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Ambil untung 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Ambil untung 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Sasaran keuntungan #{ticket} pada {price}")
```

### Contoh 3: Jualan Tahap Rintangan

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

    # Tahap rintangan diketahui
    resistance = 1.0900

    # Harga semasa
    bid = await sugar.get_bid()

    # Hanya letak order jika di bawah rintangan
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT pada rintangan {resistance}: #{ticket}")

        # Jarak ke rintangan
        pips_away = (resistance - bid) / 0.0001
        print(f"Rintangan adalah {pips_away:.1f} pips jauh")
    else:
        print("Sudah di atas tahap rintangan")
```

---

## Perangkap Lazim

**Perangkap 1: Harga di bawah BID semasa**
```python
# RALAT: SELL LIMIT mesti DI ATAS harga semasa
# BID semasa: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Di bawah harga semasa
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Penyelesaian:** Pastikan harga limit di atas BID semasa
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (di atas semasa)
ticket = await sugar.sell_limit(price=limit_price)
```

**Perangkap 2: Mengelirukan dengan penutupan BUY**
```python
# SALAH: Menganggap SELL LIMIT akan menutup posisi BUY
buy_ticket = await sugar.buy_market()

# Ini TIDAK menutup posisi BUY
# Ia mencipta pending order SELL LIMIT BAHARU
sell_ticket = await sugar.sell_limit(price=1.0870)

# Untuk tutup posisi BUY, guna:
await sugar.close_position(buy_ticket)
```

**Perangkap 3: Terlalu jauh daripada harga semasa**
```python
# Order mungkin tidak akan dipenuhi jika harga terlalu jauh
bid = await sugar.get_bid()  # 1.0850

# Meletak 500 pips di atas (mungkin tidak akan dicapai)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Order kekal pending tanpa had
```

**Penyelesaian:** Guna sasaran harga realistik
```python
bid = await sugar.get_bid()

# Sasaran munasabah: 20-50 pips di atas
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Petua Pro

**Petua 1: Strategi jualan grid**
```python
# Letak berbilang order SELL LIMIT di atas harga semasa
bid = await sugar.get_bid()

# Cipta grid setiap 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Tahap grid {i}: {price}")
```

**Petua 2: Gabungkan dengan sokongan/rintangan**
```python
# Analisis teknikal: letak order pada rintangan
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Letak SELL LIMIT pada rintangan terdekat di atas
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order diletakkan pada rintangan: {level}")
        break
```

---

## 📚 Lihat Juga

- [buy_limit](buy_limit.md) - Letak pending order BUY LIMIT
- [sell_stop](sell_stop.md) - Letak pending order SELL STOP
- [sell_market](sell_market.md) - Buka posisi SELL serta-merta
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
