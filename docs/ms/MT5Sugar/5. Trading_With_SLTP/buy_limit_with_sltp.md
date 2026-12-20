# Letak BUY LIMIT dengan SL/TP (`buy_limit_with_sltp`)

> **Kaedah Sugar:** Meletak pending order BUY LIMIT dengan Stop Loss dan Take Profit.

**Maklumat API:**

* **Kaedah:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Pulangan:** Nombor tiket order (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Ya | `0.0` | Harga limit (mesti di BAWAH ASK semasa) |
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

- Meletak order BUY LIMIT di bawah harga semasa
- Menetapkan SL/TP pada pending order
- Apabila order diisi, SL/TP aktif secara automatik
- Menyokong kedua-dua harga mutlak dan pips dari kemasukan

**Tingkah laku utama:**

- Harga BUY LIMIT mesti di BAWAH ASK semasa
- SL/TP dikira daripada harga kemasukan (bukan harga semasa)
- BUY: SL di bawah kemasukan, TP di atas kemasukan
- Pengiraan pips menggunakan harga kemasukan sebagai rujukan
- Order kekal pending sehingga harga dicapai

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.buy_limit_with_sltp()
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
3. Mengira SL/TP daripada harga kemasukan: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Membina OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_LIMIT dan SL/TP
5. Menghantar order melalui Service → Account → gRPC
6. Mengembalikan tiket order, order kekal pending

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `buy_limit_with_sltp()` apabila:**

- Mahu beli pada harga lebih rendah dengan pengurusan risiko automatik
- Merancang kemasukan dengan SL/TP pratakrif
- Strategi buy the dip dengan perlindungan
- Menyediakan order sebelum pasaran bergerak

**Jangan guna apabila:**

- Perlu kemasukan serta-merta (guna `buy_market_with_sltp()`)
- Mahu mengubah suai SL/TP selepas order diisi
- Harga mungkin tidak pernah mencapai tahap limit

---

## 🔗 Contoh

### Contoh 1: Buy Dip dengan Perlindungan Pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK semasa: 1.0850
    # Letak BUY LIMIT pada 1.0840 dengan SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips di bawah kemasukan 1.0840
        tp_pips=100,  # 100 pips di atas kemasukan 1.0840
        comment="Buy dip protected"
    )

    print(f"Order BUY LIMIT: #{ticket} pada 1.0840")
    print(f"Apabila diisi: SL=1.0790, TP=1.0940")
```

### Contoh 2: Kemasukan Tahap Sokongan

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Sokongan pada 1.0820
    support = 1.0820

    # Letak BUY LIMIT pada sokongan dengan SL/TP mutlak
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips di bawah sokongan
        tp=support + 0.0100,  # TP 100 pips di atas
        comment="Support bounce"
    )

    print(f"Order pada sokongan {support}: #{ticket}")
```

### Contoh 3: Grid Trading dengan Perlindungan

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK semasa: 1.0850
    # Letak grid order BUY LIMIT di bawah
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Order grid #{ticket} pada {entry_price}")

    print(f"Jumlah order grid: {len(tickets)}")
```

---

## Perangkap Lazim

**Perangkap 1: Menggunakan harga semasa untuk pengiraan SL/TP**
```python
# SALAH: Mengira SL/TP daripada harga semasa
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# RALAT: SL/TP patut relatif kepada kemasukan (1.0840), bukan semasa (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # SALAH: Berdasarkan harga semasa
    tp=ask + 0.0100   # SALAH: Berdasarkan harga semasa
)
```

**Penyelesaian:** Kira SL/TP daripada harga kemasukan atau guna pips
```python
entry_price = 1.0840

# Pilihan 1: Guna pips (pengiraan automatik dari kemasukan)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Pilihan 2: Kira daripada harga kemasukan
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Dari kemasukan
    tp=entry_price + 0.0100   # Dari kemasukan
)
```

**Perangkap 2: Harga kemasukan di atas ASK semasa**
```python
# RALAT: BUY LIMIT mesti di BAWAH harga semasa
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Di atas ASK semasa
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Penyelesaian:** Pastikan harga limit di bawah ASK semasa
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (di bawah)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Perangkap 3: Terlupa arah SL/TP**
```python
# RALAT: SL di atas kemasukan, TP di bawah kemasukan (terbalik!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # SALAH: Di atas kemasukan
    tp=1.0830   # SALAH: Di bawah kemasukan
)
```

**Penyelesaian:** BUY = SL di bawah, TP di atas
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Di bawah kemasukan
    tp=entry + 0.0100   # Di atas kemasukan
)
```

---

## Petua Pro

**Petua 1: Guna pips untuk order bersih**
```python
# Pips mengira SL/TP betul secara automatik dari kemasukan
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Akan jadi 1.0790
    tp_pips=100,  # Akan jadi 1.0940
    comment="Clean setup"
)
```

**Petua 2: Letak order lebih awal daripada tahap diketahui**
```python
# Kalendar ekonomi: sokongan pada 1.0820
# Letak order sebelum pasaran mencapai tahap
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Order menunggu sehingga harga jatuh ke 1.0820
```

**Petua 3: Semak status order kemudian**
```python
# Letak order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Kemudian: semak jika diisi
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} diisi dan kini menjadi posisi")
        break

if not filled:
    print(f"Order #{ticket} masih pending")
```

---

## 📚 Lihat Juga

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY pada pasaran dengan SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Ubah suai SL/TP selepas diisi
