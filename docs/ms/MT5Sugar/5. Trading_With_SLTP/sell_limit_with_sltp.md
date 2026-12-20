# Letak SELL LIMIT dengan SL/TP (`sell_limit_with_sltp`)

> **Kaedah Sugar:** Meletak pending order SELL LIMIT dengan Stop Loss dan Take Profit.

**Maklumat API:**

* **Kaedah:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga limit (mesti di ATAS BID semasa) |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss (harga mutlak) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit (harga mutlak) |
| `sl_pips` | `Optional[float]` | Tidak | `None` | Stop Loss dalam pips dari kemasukan (alternatif kepada sl) |
| `tp_pips` | `Optional[float]` | Tidak | `None` | Take Profit dalam pips dari kemasukan (alternatif kepada tp) |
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

- Meletak order SELL LIMIT di atas harga semasa
- Menetapkan SL/TP pada pending order
- Apabila order diisi, SL/TP aktif secara automatik
- Menyokong kedua-dua harga mutlak dan pips dari kemasukan

**Tingkah laku utama:**

- Harga SELL LIMIT mesti di ATAS BID semasa
- SL/TP dikira daripada harga kemasukan (bukan harga semasa)
- SELL: SL di atas kemasukan, TP di bawah kemasukan
- Pengiraan pips menggunakan harga kemasukan sebagai rujukan
- Order kekal pending sehingga harga dicapai

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.sell_limit_with_sltp()
    ↓ jika pips diberikan, mengambil
MT5Sugar.get_symbol_info()
    ↓ mengira SL/TP daripada harga kemasukan
    ↓ membina OrderSendRequest dengan SL/TP
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mengesahkan parameter harga kemasukan
2. Jika sl_pips atau tp_pips diberikan, mengambil maklumat simbol untuk nilai point
3. Mengira SL/TP daripada harga kemasukan: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Membina OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_LIMIT dan SL/TP
5. Menghantar order melalui Service → Account → gRPC
6. Mengembalikan tiket order, order kekal pending

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `sell_limit_with_sltp()` apabila:**

- Mahu jual pada harga lebih tinggi dengan pengurusan risiko automatik
- Merancang kemasukan dengan SL/TP pratakrif
- Strategi sell the rally dengan perlindungan
- Menyediakan order sebelum pasaran bergerak

**Jangan guna apabila:**

- Perlu kemasukan serta-merta (guna `sell_market_with_sltp()`)
- Mahu mengubah suai SL/TP selepas order diisi
- Harga mungkin tidak pernah mencapai tahap limit

---

## 🔗 Contoh

### Contoh 1: Sell Rally dengan Perlindungan Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID semasa: 1.0850
    # Letak SELL LIMIT pada 1.0870 dengan SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips di atas kemasukan 1.0870
        tp_pips=100,  # 100 pips di bawah kemasukan 1.0870
        comment="Sell rally protected"
    )

    print(f"Order SELL LIMIT: #{ticket} pada 1.0870")
    print(f"Apabila diisi: SL=1.0920, TP=1.0770")
```

### Contoh 2: Kemasukan Tahap Rintangan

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

    # Rintangan pada 1.0900
    resistance = 1.0900

    # Letak SELL LIMIT pada rintangan dengan SL/TP mutlak
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips di atas rintangan
        tp=resistance - 0.0100,  # TP 100 pips di bawah
        comment="Resistance rejection"
    )

    print(f"Order pada rintangan {resistance}: #{ticket}")
```

### Contoh 3: Tangga Sasaran Keuntungan

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi SELL dahulu
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Kemudian letak order SELL LIMIT sebagai sasaran keuntungan
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: tutup 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: tutup 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: tutup 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Sasaran keuntungan #{ticket} pada {entry}")
```

---

## Perangkap Lazim

**Perangkap 1: Harga kemasukan di bawah BID semasa**
```python
# RALAT: SELL LIMIT mesti di ATAS harga semasa
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Di bawah BID semasa
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Penyelesaian:** Pastikan harga limit di atas BID semasa
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (di atas)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Perangkap 2: Arah SL/TP salah untuk SELL**
```python
# RALAT: SL di bawah kemasukan, TP di atas kemasukan (terbalik!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # SALAH: Di bawah kemasukan
    tp=1.0900   # SALAH: Di atas kemasukan
)
```

**Penyelesaian:** SELL = SL di atas, TP di bawah
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Di atas kemasukan (1.0920)
    tp=entry - 0.0100   # Di bawah kemasukan (1.0770)
)
```

**Perangkap 3: Mengira daripada harga semasa dan bukan kemasukan**
```python
# SALAH: SL/TP relatif kepada semasa, bukan kemasukan
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # SALAH: Dari semasa (1.0900)
    tp=bid - 0.0100   # SALAH: Dari semasa (1.0750)
)
# Apabila order diisi pada 1.0870, SL hanya 30 pips jauh!
```

**Penyelesaian:** Guna pips atau kira daripada harga kemasukan
```python
entry = 1.0870

# Pilihan 1: Guna pips (automatik)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips dari kemasukan
    tp_pips=100   # 100 pips dari kemasukan
)

# Pilihan 2: Kira daripada kemasukan
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Dari kemasukan
    tp=entry - 0.0100   # Dari kemasukan
)
```

---

## Petua Pro

**Petua 1: Letak order lebih awal pada tahap utama**
```python
# Letak order sebelum pasaran mencapai rintangan
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Meletak {len(tickets)} order rintangan")
```

**Petua 2: SL dinamik berdasarkan jarak kemasukan**
```python
# SL lebih ketat untuk sasaran lebih dekat
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Sasaran dekat = SL ketat
    (1.0880, 40),  # Sasaran sederhana = SL sederhana
    (1.0900, 50)   # Sasaran jauh = SL lebih lebar
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Petua 3: Gabungkan dengan penskalaan posisi**
```python
# Buka posisi kecil, tambah lagi dengan limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Tambah lagi jika harga rali ke rintangan
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips di atas
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Awal: #{initial}, Tambahan: #{add_on}")
```

---

## 📚 Lihat Juga

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT dengan SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL pada pasaran dengan SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ubah suai SL/TP selepas diisi
