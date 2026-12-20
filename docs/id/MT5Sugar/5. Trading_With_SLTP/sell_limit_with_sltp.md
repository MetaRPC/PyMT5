# Menempatkan SELL LIMIT dengan SL/TP (`sell_limit_with_sltp`)

> **Metode Sugar:** Menempatkan order tertunda SELL LIMIT dengan Stop Loss dan Take Profit.

**Informasi API:**

* **Metode:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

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

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol trading (menggunakan default jika tidak ditentukan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga limit (harus DI ATAS BID saat ini) |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss (harga absolut) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit (harga absolut) |
| `sl_pips` | `Optional[float]` | Tidak | `None` | Stop Loss dalam pips dari entri (alternatif untuk sl) |
| `tp_pips` | `Optional[float]` | Tidak | `None` | Take Profit dalam pips dari entri (alternatif untuk tp) |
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

- Menempatkan order SELL LIMIT di atas harga saat ini
- Mengatur SL/TP pada order tertunda
- Ketika order terisi, SL/TP otomatis aktif
- Mendukung baik harga absolut maupun pips dari entri

**Perilaku utama:**

- Harga SELL LIMIT harus DI ATAS BID saat ini
- SL/TP dihitung dari harga entri (bukan harga saat ini)
- SELL: SL di atas entri, TP di bawah entri
- Perhitungan pips menggunakan harga entri sebagai acuan
- Order tetap tertunda hingga harga tercapai

---

## ⚡ Di Balik Layar

```
MT5Sugar.sell_limit_with_sltp()
    ↓ jika pips disediakan, mengambil
MT5Sugar.get_symbol_info()
    ↓ menghitung SL/TP dari harga entri
    ↓ membangun OrderSendRequest dengan SL/TP
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar memvalidasi parameter harga entri
2. Jika sl_pips atau tp_pips disediakan, mengambil info simbol untuk nilai point
3. Menghitung SL/TP dari harga entri: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Membangun OrderSendRequest dengan TMT5_ORDER_TYPE_SELL_LIMIT dan SL/TP
5. Mengirim order melalui Service → Account → gRPC
6. Mengembalikan ticket order, order tetap tertunda

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `sell_limit_with_sltp()` saat:**

- Ingin menjual pada harga lebih tinggi dengan manajemen risiko otomatis
- Merencanakan entri dengan SL/TP yang telah ditentukan
- Strategi sell the rally dengan proteksi
- Menyiapkan order sebelum pasar bergerak

**Jangan gunakan saat:**

- Membutuhkan entri langsung (gunakan `sell_market_with_sltp()`)
- Ingin memodifikasi SL/TP setelah order terisi
- Harga mungkin tidak pernah mencapai level limit

---

## 🔗 Contoh

### Contoh 1: Sell Rally dengan Proteksi Pips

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

    # BID saat ini: 1.0850
    # Tempatkan SELL LIMIT di 1.0870 dengan SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips di atas entri 1.0870
        tp_pips=100,  # 100 pips di bawah entri 1.0870
        comment="Sell rally protected"
    )

    print(f"Order SELL LIMIT: #{ticket} di 1.0870")
    print(f"Saat terisi: SL=1.0920, TP=1.0770")
```

### Contoh 2: Entri di Level Resistance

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

    # Resistance di 1.0900
    resistance = 1.0900

    # Tempatkan SELL LIMIT di resistance dengan SL/TP absolut
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips di atas resistance
        tp=resistance - 0.0100,  # TP 100 pips di bawah
        comment="Resistance rejection"
    )

    print(f"Order di resistance {resistance}: #{ticket}")
```

### Contoh 3: Tangga Target Keuntungan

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

    # Buka posisi SELL terlebih dahulu
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Lalu tempatkan order SELL LIMIT sebagai target keuntungan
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
        print(f"Target keuntungan #{ticket} di {entry}")
```

---

## Kesalahan Umum

**Kesalahan 1: Harga entri di bawah BID saat ini**
```python
# ERROR: SELL LIMIT harus DI ATAS harga saat ini
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Di bawah BID saat ini
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solusi:** Pastikan harga limit di atas BID saat ini
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (di atas)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Kesalahan 2: Arah SL/TP salah untuk SELL**
```python
# ERROR: SL di bawah entri, TP di atas entri (terbalik!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # SALAH: Di bawah entri
    tp=1.0900   # SALAH: Di atas entri
)
```

**Solusi:** SELL = SL di atas, TP di bawah
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Di atas entri (1.0920)
    tp=entry - 0.0100   # Di bawah entri (1.0770)
)
```

**Kesalahan 3: Menghitung dari harga saat ini alih-alih entri**
```python
# SALAH: SL/TP relatif terhadap saat ini, bukan entri
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # SALAH: Dari saat ini (1.0900)
    tp=bid - 0.0100   # SALAH: Dari saat ini (1.0750)
)
# Ketika order terisi di 1.0870, SL hanya berjarak 30 pips!
```

**Solusi:** Gunakan pips atau hitung dari harga entri
```python
entry = 1.0870

# Opsi 1: Gunakan pips (otomatis)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips dari entri
    tp_pips=100   # 100 pips dari entri
)

# Opsi 2: Hitung dari entri
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Dari entri
    tp=entry - 0.0100   # Dari entri
)
```

---

## Tips Pro

**Tip 1: Tempatkan order di depan di level kunci**
```python
# Tempatkan order sebelum pasar mencapai resistance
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

print(f"Menempatkan {len(tickets)} order resistance")
```

**Tip 2: SL dinamis berdasarkan jarak entri**
```python
# SL lebih ketat untuk target lebih dekat
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Target dekat = SL ketat
    (1.0880, 40),  # Target sedang = SL sedang
    (1.0900, 50)   # Target jauh = SL lebih lebar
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

**Tip 3: Kombinasikan dengan position scaling**
```python
# Buka posisi kecil, tambah lebih banyak dengan limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Tambah lebih banyak jika harga rally ke resistance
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
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL di market dengan SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifikasi SL/TP setelah terisi
