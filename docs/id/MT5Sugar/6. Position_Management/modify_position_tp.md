# Modifikasi Take Profit Posisi Saja (`modify_position_tp`)

> **Method Sugar:** Method praktis untuk memodifikasi hanya Take Profit dari sebuah posisi.

**Informasi API:**

* **Method:** `sugar.modify_position_tp(ticket, tp)`
* **Mengembalikan:** `True` jika berhasil dimodifikasi, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi |
| `tp` | `float` | Ya | - | Harga Take Profit baru |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika modifikasi berhasil (return_code == 10009), `False` jika tidak |

**Memunculkan:**
- `ValueError` jika posisi dengan ticket yang diberikan tidak ditemukan

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Memodifikasi hanya harga Take Profit
- Membiarkan Stop Loss tidak berubah
- Wrapper praktis di sekitar `modify_position_sltp()`
- Sintaks yang lebih bersih untuk modifikasi TP saja

**Perilaku utama:**

- Stop Loss tetap tidak berubah
- Harus mematuhi minimum stop level broker
- TP harus valid untuk arah posisi
- Secara internal memanggil `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Di Balik Layar

```
MT5Sugar.modify_position_tp()
    ↓ memanggil
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ membangun OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar memanggil modify_position_sltp() dengan parameter tp dan sl=None
2. Lihat [modify_position_sltp](modify_position_sltp.md) untuk rantai lengkap
3. Nilai Stop Loss dipertahankan dari posisi saat ini

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Panggilan internal: `src/pymt5/mt5_sugar.py:1196`

---

## Kapan Digunakan

**Gunakan `modify_position_tp()` ketika:**

- Hanya perlu mengubah Take Profit
- Memperluas target keuntungan
- Menambahkan TP ke posisi tanpa TP
- Stop Loss harus tetap tidak berubah

**Jangan gunakan ketika:**

- Perlu memodifikasi SL dan TP keduanya (gunakan `modify_position_sltp()`)
- Hanya ingin memodifikasi SL (gunakan `modify_position_sl()`)

---

## 🔗 Contoh

### Contoh 1: Tambahkan TP ke Posisi

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi tanpa TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Tanpa TP pada awalnya
    )

    print(f"Posisi dibuka: #{ticket} dengan SL saja")

    # Nanti, tambahkan Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP ditambahkan pada {tp_price}")

```

### Contoh 2: Perluas Target Keuntungan

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka dengan TP konservatif
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # R/R konservatif 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP awal: {initial_tp} (50 pips)")

    # Jika tren berlanjut, perluas TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Perluas TP ke 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP diperluas ke {new_tp} (100 pips)")

```

### Contoh 3: TP Dinamis Berdasarkan Volatilitas

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Hitung TP berdasarkan pergerakan harga terbaru (disederhanakan)
    # Dalam skenario nyata, gunakan ATR atau ukuran volatilitas lainnya
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Atur TP ke 3x Spread saat ini
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dinamis diatur pada {tp_price}")
        print(f"Jarak TP: {tp_distance:.5f}")

```

---

## Kesalahan Umum

**Kesalahan 1: Lupa bahwa SL tetap tidak berubah**
```python
# Jika posisi memiliki SL pada 1.0800, tetap pada 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL masih 1.0800, tidak dihapus
```

**Solusi:** Untuk juga memodifikasi SL, gunakan modify_position_sltp()
```python
# Modifikasi keduanya
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Kesalahan 2: Arah TP salah**
```python
# Posisi BUY pada 1.0850
ticket = await sugar.buy_market()

# ERROR: TP di bawah harga entry
await sugar.modify_position_tp(ticket, tp=1.0800)  # Arah salah
```

**Solusi:** Ingat BUY: TP di atas entry
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Benar
```

**Kesalahan 3: Mengatur TP terlalu dekat**
```python
# Broker memerlukan jarak minimum
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP hanya 2 pips jauhnya (minimum broker adalah 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Mengembalikan False
```

**Solusi:** Patuhi minimum stop level broker
```python
bid = await sugar.get_bid()

# Gunakan minimal minimum broker (mis. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Tips Pro

**Tip 1: Hapus TP dengan mengatur ke 0**
```python
# Hapus Take Profit (pertahankan SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tip 2: Skalakan TP berdasarkan ukuran posisi**
```python
# Posisi lebih besar = TP lebih dekat (risiko lebih kecil)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Posisi besar: TP konservatif (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Posisi kecil: TP agresif (100 pips)
        tp = pos.price_open + 0.0100

    # Untuk posisi BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tip 3: Penyesuaian TP progresif**
```python
# Perluas TP seiring posisi bergerak ke arah untung
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Target progresif

for new_tp in tps:
    # Tunggu harga bergerak lebih dekat ke TP saat ini
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP diperluas ke {new_tp}")
```

---

## 📚 Lihat Juga

- [modify_position_sl](modify_position_sl.md) - Modifikasi hanya Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Modifikasi SL dan TP keduanya
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi
