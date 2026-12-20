# Modifikasi SL/TP Posisi (`modify_position_sltp`)

> **Method Sugar:** Memodifikasi Stop Loss dan/atau Take Profit dari posisi terbuka.

**Informasi API:**

* **Method:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Mengembalikan:** `True` jika berhasil dimodifikasi, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss baru (None untuk mempertahankan yang sekarang) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit baru (None untuk mempertahankan yang sekarang) |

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

- Mengambil posisi saat ini berdasarkan ticket
- Memodifikasi Stop Loss dan/atau Take Profit
- Mempertahankan nilai yang tidak dimodifikasi
- Memvalidasi modifikasi dengan terminal

**Perilaku utama:**

- Berikan `None` untuk mempertahankan SL atau TP saat ini tidak berubah
- Harus mematuhi minimum stop level broker
- SL/TP harus valid untuk arah posisi
- Mengembalikan False jika modifikasi gagal

---

## ⚡ Di Balik Layar

```
MT5Sugar.modify_position_sltp()
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ menemukan posisi, mempertahankan SL/TP saat ini
    ↓ membangun OrderModifyRequest
MT5Service.modify_order()
    ↓ memanggil
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar mengambil semua posisi melalui Service.get_opened_orders()
2. Sugar mencari posisi dengan ticket yang cocok
3. Jika tidak ditemukan, memunculkan ValueError
4. Sugar mempertahankan SL/TP saat ini jika nilai baru adalah None
5. Sugar membuat OrderModifyRequest dengan ticket dan SL/TP baru
6. Sugar memanggil Service.modify_order()
7. Service meneruskan ke Account.order_modify()
8. Mengembalikan True jika returned_code == 10009, False jika tidak

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Kapan Digunakan

**Gunakan `modify_position_sltp()` ketika:**

- Menyesuaikan Stop Loss setelah posisi bergerak ke arah untung
- Mengatur Take Profit setelah membuka posisi
- Menerapkan strategi trailing stop
- Penyesuaian manajemen risiko

**Jangan gunakan ketika:**

- Ingin memodifikasi hanya SL (gunakan `modify_position_sl()` untuk kejelasan)
- Ingin memodifikasi hanya TP (gunakan `modify_position_tp()` untuk kejelasan)
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Tambahkan SL/TP ke Posisi yang Ada

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi tanpa SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisi dibuka: #{ticket}")

    # Tambahkan SL/TP setelah membuka
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss pada 1.0800
        tp=1.0950   # Take Profit pada 1.0950
    )

    if success:
        print("SL/TP berhasil ditambahkan")
    else:
        print("Gagal menambahkan SL/TP")

```

### Contoh 2: Pindahkan Stop Loss ke Breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY pada 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL awal 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Pantau posisi
    while True:
        current_price = await sugar.get_bid()

        # Pindahkan SL ke breakeven saat keuntungan 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Pindahkan SL ke entry (breakeven)
                tp=None          # Biarkan TP tidak berubah
            )

            if success:
                print("Stop Loss dipindahkan ke breakeven")
                break

        await asyncio.sleep(5)

```

### Contoh 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL awal 50 pips

    # Atur SL awal
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Jalankan trailing stop
    while True:
        current_price = await sugar.get_bid()

        # Perbarui harga terbaik
        if current_price > best_price:
            best_price = current_price

            # Hitung SL baru
            new_sl = best_price - trailing_distance

            # Hanya pindahkan SL ke atas, jangan pernah ke bawah
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL ditrailing ke {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Kesalahan Umum

**Kesalahan 1: Arah SL/TP salah**
```python
# Posisi BUY dibuka pada 1.0850
ticket = await sugar.buy_market()

# ERROR: SL di atas entry, TP di bawah entry (terbalik!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # SALAH: SL di atas entry
    tp=1.0800   # SALAH: TP di bawah entry
)
# Modifikasi kemungkinan akan gagal
```

**Solusi:** Ingat BUY: SL di bawah, TP di atas
```python
# Posisi BUY pada 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Benar: SL di bawah entry
    tp=1.0950   # Benar: TP di atas entry
)
```

**Kesalahan 2: Tidak menangani posisi yang tidak ditemukan**
```python
# Posisi sudah ditutup atau ticket tidak valid
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Solusi:** Periksa apakah posisi ada terlebih dahulu
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Posisi {ticket} tidak ditemukan")
```

**Kesalahan 3: SL/TP terlalu dekat dengan harga saat ini**
```python
# Broker memerlukan minimum stop level 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL hanya 2 pips jauhnya (minimum broker adalah 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Terlalu dekat!
)
# Mengembalikan False
```

**Solusi:** Patuhi minimum stop level broker
```python
bid = await sugar.get_bid()

# Gunakan minimal minimum broker (mis. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips jauhnya
)
```

---

## Tips Pro

**Tip 1: Modifikasi hanya yang Anda butuhkan**
```python
# Hanya modifikasi SL, biarkan TP tidak berubah
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Hanya modifikasi TP, biarkan SL tidak berubah
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modifikasi keduanya
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tip 2: Hapus SL/TP dengan mengatur ke 0**
```python
# Hapus Stop Loss dan Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tip 3: Modifikasi beberapa posisi secara batch**
```python
# Modifikasi SL untuk semua posisi
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Pindahkan SL ke breakeven untuk semua posisi yang menguntungkan
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Harga entry
            tp=None
        )
        print(f"Posisi #{pos.ticket} dipindahkan ke breakeven")
```

---

## 📚 Lihat Juga

- [modify_position_sl](modify_position_sl.md) - Modifikasi hanya Stop Loss
- [modify_position_tp](modify_position_tp.md) - Modifikasi hanya Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi sepenuhnya
