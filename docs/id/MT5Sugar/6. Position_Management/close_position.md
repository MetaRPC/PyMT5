# Tutup Posisi Sepenuhnya (`close_position`)

> **Method Sugar:** Menutup posisi terbuka berdasarkan nomor ticket dalam satu panggilan.

**Informasi API:**

* **Method:** `sugar.close_position(ticket: int)`
* **Mengembalikan:** `True` jika berhasil ditutup, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi yang akan ditutup |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika posisi ditutup (return_code == 10009), `False` jika tidak |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menutup seluruh posisi berdasarkan nomor ticket
- Membuat market order berlawanan secara otomatis (BUY→SELL, SELL→BUY)
- Mengembalikan status keberhasilan boolean
- Memvalidasi return code dari terminal

**Perilaku utama:**

- Posisi BUY ditutup dengan SELL pada harga BID
- Posisi SELL ditutup dengan BUY pada harga ASK
- Mengembalikan False jika penutupan gagal (tanpa exception)
- Posisi dihapus dari terminal saat berhasil

---

## ⚡ Di Balik Layar

```
MT5Sugar.close_position()
    ↓ membangun OrderCloseRequest
MT5Service.close_order()
    ↓ memanggil
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar membuat OrderCloseRequest dengan ticket
2. Sugar memanggil Service.close_order()
3. Service meneruskan ke Account.order_close()
4. Account mengirim request gRPC ke terminal
5. Terminal membuat market order berlawanan untuk menutup posisi
6. Sugar memeriksa return_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan True jika berhasil, False jika gagal

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Kapan Digunakan

**Gunakan `close_position()` ketika:**

- Perlu keluar dari posisi sepenuhnya
- Mengambil keuntungan atau membatasi kerugian secara manual
- Penutupan posisi darurat
- Pembersihan di akhir sesi trading

**Jangan gunakan ketika:**

- Ingin penutupan sebagian (gunakan `close_position_partial()`)
- Ingin menutup semua posisi (gunakan `close_all_positions()`)
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Penutupan Posisi Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Posisi dibuka: #{ticket}")

    # Tutup posisi
    success = await sugar.close_position(ticket)

    if success:
        print(f"Posisi #{ticket} berhasil ditutup")
    else:
        print(f"Gagal menutup posisi #{ticket}")
```

### Contoh 2: Tutup dengan Pemeriksaan Keuntungan

```python
async def close_with_profit_check():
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

    # Pantau keuntungan
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Keuntungan saat ini: ${profit:.2f}")

        # Tutup jika keuntungan >= $50 atau kerugian >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Posisi ditutup pada ${profit:.2f}")
                break
            else:
                print("Penutupan gagal, mencoba lagi...")

        await asyncio.sleep(5)
```

### Contoh 3: Tutup Beberapa Posisi

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka beberapa posisi
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posisi {i+1}: #{ticket}")

    # Tutup setiap posisi
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Ditutup #{ticket}")
        else:
            print(f"Gagal #{ticket}")
```

---

## Kesalahan Umum

**Kesalahan 1: Tidak memeriksa nilai yang dikembalikan**
```python
# BURUK: Mengasumsikan penutupan selalu berhasil
await sugar.close_position(ticket)
# Posisi mungkin masih terbuka jika penutupan gagal!
```

**Solusi:** Selalu periksa nilai yang dikembalikan
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Posisi {ticket} gagal ditutup")
    # Tangani kegagalan (coba lagi, beri peringatan, dll.)
```

**Kesalahan 2: Mencoba menutup posisi yang sudah ditutup**
```python
# Tutup posisi
await sugar.close_position(ticket)

# ERROR: Mencoba menutup lagi
await sugar.close_position(ticket)  # Mengembalikan False
```

**Solusi:** Lacak posisi yang sudah ditutup
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Nanti: periksa sebelum menutup
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Kesalahan 3: Mengabaikan kondisi pasar**
```python
# Pasar tutup di akhir pekan
success = await sugar.close_position(ticket)  # Mengembalikan False
```

**Solusi:** Periksa jam pasar atau tangani dengan baik
```python
success = await sugar.close_position(ticket)

if not success:
    # Bisa jadi pasar tutup, masalah koneksi, dll.
    print("Penutupan gagal - periksa status pasar")
```

---

## Tips Pro

**Tip 1: Gunakan dengan try-except untuk ketangguhan**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Posisi ditutup")
    else:
        print("Penutupan mengembalikan False")

except Exception as e:
    print(f"Exception saat penutupan: {e}")
```

**Tip 2: Kombinasikan dengan pemeriksaan keuntungan posisi**
```python
# Ambil keuntungan akhir sebelum menutup
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Ditutup dengan keuntungan: ${profit:.2f}")
```

**Tip 3: Tutup posisi berdasarkan magic number**
```python
# Ambil semua posisi
positions_data = await sugar._service.get_opened_orders()

# Tutup hanya posisi dengan magic tertentu
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Ditutup magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Lihat Juga

- [close_all_positions](close_all_positions.md) - Tutup semua posisi terbuka
- [close_position_partial](close_position_partial.md) - Tutup posisi sebagian
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka posisi BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Buka posisi SELL
