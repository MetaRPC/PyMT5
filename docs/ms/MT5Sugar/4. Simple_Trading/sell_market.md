# Buka Posisi SELL pada Pasaran (`sell_market`)

> **Kaedah Sugar:** Membuka posisi SELL pada harga pasaran semasa dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Pulangan:** Nombor tiket posisi (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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

- Mendapatkan harga BID semasa daripada terminal
- Mencipta permintaan order pasaran SELL
- Melaksanakan order dengan toleransi gelinciran 10 points
- Mengembalikan nombor tiket apabila berjaya

**Tingkah laku utama:**

- SELL = untung apabila harga JATUH
- Menggunakan harga BID (harga lebih rendah)
- Gelinciran lalai: 10 points
- Membangkitkan exception jika order gagal
- Posisi dibuka serta-merta pada pasaran

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.sell_market()
    ↓ mendapatkan harga
MT5Service.get_symbol_tick()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mendapatkan tick semasa melalui lapisan Service
2. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_SELL
3. Sugar memanggil Service.place_order() dengan permintaan
4. Service memajukan ke Account.order_send()
5. Account menghantar permintaan gRPC ke terminal
6. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan nombor tiket daripada result.order

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `sell_market()` apabila:**

- Anda menjangkakan harga akan TURUN
- Perlukan pelaksanaan posisi serta-merta
- Tidak perlukan Stop Loss atau Take Profit (kemasukan ringkas)
- Membina strategi dagangan asas

**Jangan guna apabila:**

- Perlukan SL/TP pada kemasukan (guna `sell_market_with_sltp()`)
- Mahu masuk pada harga tertentu (guna `sell_limit()` atau `sell_stop()`)
- Pasaran tutup atau tidak cair
- Harga bergerak terlalu laju (pertimbangkan pending order)

---

## 🔗 Contoh

### Contoh 1: Posisi SELL Asas

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi SELL dengan volume lalai (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Posisi dibuka: #{ticket}")

# Output:
# Posisi dibuka: #123456790
```

### Contoh 2: SELL dengan Parameter Tersuai

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi SELL 0.1 lot pada GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: tiket #{ticket}")
```

### Contoh 3: Strategi Lindung Nilai (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Buka posisi bertentangan untuk lindung nilai
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Lindung nilai dibuka: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Pantau dan tutup pihak menguntungkan kemudian
        balance = await sugar.get_balance()
        print(f"Baki: ${balance}")

    except RuntimeError as e:
        print(f"Lindung nilai gagal: {e}")
```

---

## Perangkap Lazim

**Perangkap 1: Mengelirukan BUY dan SELL**
```python
# SALAH: Menganggap SELL bermaksud "jual untuk tutup" posisi
# SELL membuka posisi BAHARU yang untung daripada harga jatuh
ticket = await sugar.sell_market()  # Membuka posisi SELL baharu

# Untuk tutup posisi, guna close_position() sebaliknya
await sugar.close_position(ticket)
```

**Penyelesaian:** Ingat SELL = buka posisi short
```python
# Buka posisi short (SELL)
sell_ticket = await sugar.sell_market()  # Untung jika harga jatuh

# Tutup posisi itu
await sugar.close_position(sell_ticket)
```

**Perangkap 2: Menggunakan ASK dan bukan BID secara mental**
```python
# SELL menggunakan harga BID (lebih rendah)
# Jika harga semasa: BID=1.08430, ASK=1.08445
# SELL dibuka pada 1.08430 (BID)
# Untung jika harga jatuh di bawah 1.08430
```

**Penyelesaian:** Ingat: SELL guna BID, BUY guna ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL dibuka pada BID
sell_ticket = await sugar.sell_market()  # Dibuka pada 1.08430
```

**Perangkap 3: Jangkaan salah tentang arah keuntungan**
```python
# SALAH: Menjangkakan untung apabila harga naik
ticket = await sugar.sell_market()
# Harga bergerak dari 1.0843 → 1.0850
# Keputusan: RUGI (bukan untung)

# BETUL: Untung apabila harga jatuh
ticket = await sugar.sell_market()
# Harga bergerak dari 1.0843 → 1.0835
# Keputusan: UNTUNG
```

---

## Petua Pro

**Petua 1: Semak trend sebelum SELL**
```python
# Persilangan purata bergerak ringkas untuk trend
current_price = await sugar.get_bid()

# SELL apabila harga di bawah purata bergerak (aliran menurun)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Petua 2: Gabungkan dengan pemantauan posisi**
```python
import asyncio

# Buka SELL dan pantau keuntungan
ticket = await sugar.sell_market(volume=0.1)

# Tinjau keuntungan posisi sehingga sasaran dicapai
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # posisi tidak lagi terbuka
    print(f"Keuntungan semasa: ${pos.profit:.2f}")

    # Tutup jika sasaran keuntungan dicapai
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Petua 3: Guna pemeriksaan spread sebelum SELL**
```python
# Pastikan spread ketat sebelum menjual
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips untuk EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread terlalu lebar untuk SELL: {spread}")
```

---

## 📚 Lihat Juga

- [buy_market](buy_market.md) - Buka posisi BUY pada pasaran
- [sell_limit](sell_limit.md) - Letak pending order SELL LIMIT
- [sell_stop](sell_stop.md) - Letak pending order SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Buka SELL dengan SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Tutup posisi mengikut tiket
