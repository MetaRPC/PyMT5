# Menempatkan BUY LIMIT dengan SL/TP (`buy_limit_with_sltp`)

> **Metode Sugar:** Menempatkan order tertunda BUY LIMIT dengan Stop Loss dan Take Profit.

**Informasi API:**

* **Metode:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Mengembalikan:** Nomor ticket order (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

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

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol trading (menggunakan default jika tidak ditentukan) |
| `volume` | `float` | Tidak | `0.01` | Volume order dalam lots |
| `price` | `float` | Ya | `0.0` | Harga limit (harus DI BAWAH ASK saat ini) |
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

- Menempatkan order BUY LIMIT di bawah harga saat ini
- Mengatur SL/TP pada order tertunda
- Ketika order terisi, SL/TP otomatis aktif
- Mendukung baik harga absolut maupun pips dari entri

**Perilaku utama:**

- Harga BUY LIMIT harus DI BAWAH ASK saat ini
- SL/TP dihitung dari harga entri (bukan harga saat ini)
- BUY: SL di bawah entri, TP di atas entri
- Perhitungan pips menggunakan harga entri sebagai acuan
- Order tetap tertunda hingga harga tercapai

---

## ⚡ Di Balik Layar

```
MT5Sugar.buy_limit_with_sltp()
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
3. Menghitung SL/TP dari harga entri: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Membangun OrderSendRequest dengan TMT5_ORDER_TYPE_BUY_LIMIT dan SL/TP
5. Mengirim order melalui Service → Account → gRPC
6. Mengembalikan ticket order, order tetap tertunda

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `buy_limit_with_sltp()` saat:**

- Ingin membeli pada harga lebih rendah dengan manajemen risiko otomatis
- Merencanakan entri dengan SL/TP yang telah ditentukan
- Strategi buy the dip dengan proteksi
- Menyiapkan order sebelum pasar bergerak

**Jangan gunakan saat:**

- Membutuhkan entri langsung (gunakan `buy_market_with_sltp()`)
- Ingin memodifikasi SL/TP setelah order terisi
- Harga mungkin tidak pernah mencapai level limit

---

## 🔗 Contoh

### Contoh 1: Buy Dip dengan Proteksi Pips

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

    # ASK saat ini: 1.0850
    # Tempatkan BUY LIMIT di 1.0840 dengan SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips di bawah entri 1.0840
        tp_pips=100,  # 100 pips di atas entri 1.0840
        comment="Buy dip protected"
    )

    print(f"Order BUY LIMIT: #{ticket} di 1.0840")
    print(f"Saat terisi: SL=1.0790, TP=1.0940")
```

### Contoh 2: Entri di Level Support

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

    # Support di 1.0820
    support = 1.0820

    # Tempatkan BUY LIMIT di support dengan SL/TP absolut
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips di bawah support
        tp=support + 0.0100,  # TP 100 pips di atas
        comment="Support bounce"
    )

    print(f"Order di support {support}: #{ticket}")
```

### Contoh 3: Grid Trading dengan Proteksi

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

    # ASK saat ini: 1.0850
    # Tempatkan grid order BUY LIMIT di bawah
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
        print(f"Order grid #{ticket} di {entry_price}")

    print(f"Total order grid: {len(tickets)}")
```

---

## Kesalahan Umum

**Kesalahan 1: Menggunakan harga saat ini untuk perhitungan SL/TP**
```python
# SALAH: Menghitung SL/TP dari harga saat ini
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: SL/TP harus relatif terhadap entri (1.0840), bukan saat ini (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # SALAH: Berdasarkan harga saat ini
    tp=ask + 0.0100   # SALAH: Berdasarkan harga saat ini
)
```

**Solusi:** Hitung SL/TP dari harga entri atau gunakan pips
```python
entry_price = 1.0840

# Opsi 1: Gunakan pips (perhitungan otomatis dari entri)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opsi 2: Hitung dari harga entri
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Dari entri
    tp=entry_price + 0.0100   # Dari entri
)
```

**Kesalahan 2: Harga entri di atas ASK saat ini**
```python
# ERROR: BUY LIMIT harus DI BAWAH harga saat ini
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Di atas ASK saat ini
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Solusi:** Pastikan harga limit di bawah ASK saat ini
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (di bawah)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Kesalahan 3: Lupa arah SL/TP**
```python
# ERROR: SL di atas entri, TP di bawah entri (terbalik!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # SALAH: Di atas entri
    tp=1.0830   # SALAH: Di bawah entri
)
```

**Solusi:** BUY = SL di bawah, TP di atas
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Di bawah entri
    tp=entry + 0.0100   # Di atas entri
)
```

---

## Tips Pro

**Tip 1: Gunakan pips untuk order yang bersih**
```python
# Pips otomatis menghitung SL/TP yang benar dari entri
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Akan menjadi 1.0790
    tp_pips=100,  # Akan menjadi 1.0940
    comment="Clean setup"
)
```

**Tip 2: Tempatkan order di depan level yang diketahui**
```python
# Kalender ekonomi: support di 1.0820
# Tempatkan order sebelum pasar mencapai level
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Order menunggu hingga harga turun ke 1.0820
```

**Tip 3: Periksa status order nanti**
```python
# Tempatkan order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Nanti: periksa apakah sudah terisi
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} terisi dan sekarang menjadi posisi")
        break

if not filled:
    print(f"Order #{ticket} masih tertunda")
```

---

## 📚 Lihat Juga

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT dengan SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY di market dengan SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT tanpa SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifikasi SL/TP setelah terisi
