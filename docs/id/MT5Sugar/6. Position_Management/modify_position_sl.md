# Modifikasi Stop Loss Posisi Saja (`modify_position_sl`)

> **Method Sugar:** Method praktis untuk memodifikasi hanya Stop Loss dari sebuah posisi.

**Informasi API:**

* **Method:** `sugar.modify_position_sl(ticket, sl)`
* **Mengembalikan:** `True` jika berhasil dimodifikasi, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi |
| `sl` | `float` | Ya | - | Harga Stop Loss baru |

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

- Memodifikasi hanya harga Stop Loss
- Membiarkan Take Profit tidak berubah
- Wrapper praktis di sekitar `modify_position_sltp()`
- Sintaks yang lebih bersih untuk modifikasi SL saja

**Perilaku utama:**

- Take Profit tetap tidak berubah
- Harus mematuhi minimum stop level broker
- SL harus valid untuk arah posisi
- Secara internal memanggil `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Di Balik Layar

```
MT5Sugar.modify_position_sl()
    ↓ memanggil
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ membangun OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar memanggil modify_position_sltp() dengan parameter sl dan tp=None
2. Lihat [modify_position_sltp](modify_position_sltp.md) untuk rantai lengkap
3. Nilai Take Profit dipertahankan dari posisi saat ini

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Panggilan internal: `src/pymt5/mt5_sugar.py:1196`

---

## Kapan Digunakan

**Gunakan `modify_position_sl()` ketika:**

- Hanya perlu mengubah Stop Loss
- Menerapkan trailing stop
- Memindahkan SL ke breakeven
- Take Profit harus tetap tidak berubah

**Jangan gunakan ketika:**

- Perlu memodifikasi SL dan TP keduanya (gunakan `modify_position_sltp()`)
- Hanya ingin memodifikasi TP (gunakan `modify_position_tp()`)

---

## 🔗 Contoh

### Contoh 1: Pindahkan SL ke Breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi pada 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Tunggu keuntungan 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Pindahkan SL ke breakeven (TP tetap pada target asli)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL dipindahkan ke breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Contoh 2: Perketat Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka dengan SL 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL awal: {initial_sl}")

    # Setelah beberapa waktu, perketat ke 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL diperketat ke: {new_sl}")

```

### Contoh 3: Trailing Stop Sederhana

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL awal
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Jalankan trailing stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Hanya pindahkan SL ke atas
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL ditrailing ke: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Kesalahan Umum

**Kesalahan 1: Lupa bahwa TP tetap tidak berubah**
```python
# Jika posisi memiliki TP pada 1.0950, tetap pada 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP masih 1.0950, tidak dihapus
```

**Solusi:** Untuk juga memodifikasi TP, gunakan modify_position_sltp()
```python
# Modifikasi keduanya
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Kesalahan 2: Arah SL salah**
```python
# Posisi BUY pada 1.0850
ticket = await sugar.buy_market()

# ERROR: SL di atas harga entry
await sugar.modify_position_sl(ticket, sl=1.0900)  # Arah salah
```

**Solusi:** Ingat BUY: SL di bawah entry
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Benar
```

**Kesalahan 3: Tidak memeriksa nilai yang dikembalikan**
```python
# Modifikasi mungkin gagal (batasan broker, dll.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL mungkin tidak berubah jika gagal
```

**Solusi:** Periksa nilai yang dikembalikan
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Modifikasi SL gagal")
```

---

## Tips Pro

**Tip 1: Hapus SL dengan mengatur ke 0**
```python
# Hapus Stop Loss (pertahankan TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tip 2: Modifikasi SL secara batch untuk semua posisi**
```python
# Pindahkan semua posisi ke breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Pindahkan SL ke harga entry
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posisi #{pos.ticket} dipindahkan ke breakeven")
```

**Tip 3: Pengetatan SL secara bertahap**
```python
# Perketat SL secara bertahap seiring harga bergerak
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Semakin ketat secara progresif

for new_sl in stops:
    # Tunggu harga membenarkan SL yang lebih ketat
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL diperketat ke {new_sl}")
```

---

## 📚 Lihat Juga

- [modify_position_tp](modify_position_tp.md) - Modifikasi hanya Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Modifikasi SL dan TP keduanya
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi
