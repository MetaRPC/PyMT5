# Letak Order SELL STOP (`sell_stop`)

> **Kaedah Sugar:** Meletak pending order SELL STOP untuk jual di bawah harga semasa (kemasukan breakdown).

**Maklumat API:**

* **Kaedah:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga stop (mesti DI BAWAH BID semasa) |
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

- Mencipta pending order SELL STOP
- Order tercetus apabila harga BID jatuh ke tahap ditentukan
- Bertukar automatik kepada posisi SELL apabila tercetus
- Order kekal pending sehingga tercetus atau dibatalkan

**Tingkah laku utama:**

- Harga SELL STOP mesti DI BAWAH BID semasa
- Digunakan untuk dagangan breakdown (jual apabila harga menembusi sokongan)
- Dilaksanakan pada pasaran setelah harga stop dicapai (bukan pada harga tepat)
- Berguna untuk strategi mengikut trend dan breakdown sokongan

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.sell_stop()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_STOP
2. Sugar memanggil Service.place_order() dengan permintaan
3. Service memajukan ke Account.order_send()
4. Account menghantar permintaan gRPC ke terminal
5. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
6. Mengembalikan tiket order daripada result.order
7. Order kekal pending sehingga harga mencapai tahap stop

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `sell_stop()` apabila:**

- Berdagang breakdown di bawah sokongan
- Mengikut trend menurun (jual momentum)
- Mahu masuk hanya jika harga mengesahkan arah
- Melaksanakan strategi breakdown

**Jangan guna apabila:**

- Perlukan posisi serta-merta (guna `sell_market()`)
- Mahu jual pada harga lebih tinggi (guna `sell_limit()`)
- Harga mungkin berbalik sebelum mencapai stop
- Dalam pasaran mendatar (breakdown palsu)

---

## 🔗 Contoh

### Contoh 1: Kemasukan Breakdown Asas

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

    # BID semasa: 1.0850
    # Sokongan pada 1.0830
    # Letak SELL STOP di bawah sokongan
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Order SELL STOP diletakkan: #{ticket}")

# Output:
# Order SELL STOP diletakkan: #123456794
```

### Contoh 2: Berbilang Tahap Sokongan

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

    # Harga semasa: 1.0850
    # Tahap sokongan utama
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Letak SELL STOP sedikit di bawah setiap sokongan
        stop_price = support - 0.0005  # 5 pips di bawah

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP pada {stop_price}: #{ticket}")

    print(f"Jumlah order breakdown: {len(tickets)}")
```

### Contoh 3: Mengikut Trend dengan SELL STOP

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

    # Dapatkan rendah semasa
    bid = await sugar.get_bid()

    # Letak SELL STOP 20 pips di bawah harga semasa
    # (masuk hanya jika aliran menurun berterusan)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips di bawah

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP pada {stop_price} (mengesahkan aliran menurun)")
    print(f"Order: #{ticket}")
```

---

## Perangkap Lazim

**Perangkap 1: Harga di atas BID semasa**
```python
# RALAT: SELL STOP mesti DI BAWAH harga semasa
# BID semasa: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Di atas harga semasa
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Penyelesaian:** Pastikan harga stop di bawah BID semasa
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (di bawah semasa)
ticket = await sugar.sell_stop(price=stop_price)
```

**Perangkap 2: Mengelirukan SELL STOP dengan SELL LIMIT**
```python
# SELL LIMIT: Jual DI ATAS harga semasa (harga lebih baik)
# SELL STOP: Jual DI BAWAH harga semasa (breakdown)

# Harga semasa: 1.0850

# LIMIT: Jual jika harga naik ke 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Jual jika harga jatuh ke 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Perangkap 3: Breakdown palsu**
```python
# Harga menyentuh tahap stop kemudian berbalik
# Order tercetus pada 1.0830, kemudian harga naik ke 1.0850
# Keputusan: Rugi serta-merta

# Order stop diletakkan pada 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Harga melonjak ke 1.0829 (mencetus order)
# Harga naik semula ke 1.0850 (rugi)
```

**Penyelesaian:** Letak stop melepasi tahap penting dengan penimbal
```python
# Tambah penimbal melepasi sokongan
support = 1.0830
buffer = 0.0005  # penimbal 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Petua Pro

**Petua 1: Guna dengan rendah harian**
```python
# Strategi breakdown: jual di bawah rendah semalam
yesterday_low = 1.0835

# Letak SELL STOP 5 pips di bawah
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Petua 2: Gabungkan dengan berbilang jangka masa**
```python
# Letak SELL STOP di bawah sokongan pada berbilang jangka masa
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Guna sokongan terkuat (terendah)
main_support = min(h4_support, h1_support, m15_support)

# Letak di bawah sokongan terkuat
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Lihat Juga

- [buy_stop](buy_stop.md) - Letak pending order BUY STOP
- [sell_limit](sell_limit.md) - Letak pending order SELL LIMIT
- [sell_market](sell_market.md) - Buka posisi SELL serta-merta

