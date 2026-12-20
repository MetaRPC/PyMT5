# Tutup Semua Posisi (`close_all_positions`)

> **Method Sugar:** Menutup semua posisi terbuka, opsional difilter berdasarkan simbol.

**Informasi API:**

* **Method:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Mengembalikan:** Jumlah posisi yang ditutup (`int`)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Jika ditentukan, hanya menutup posisi untuk simbol ini |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Jumlah posisi yang berhasil ditutup |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil semua posisi terbuka dari terminal
- Menutup setiap posisi satu per satu
- Opsional memfilter berdasarkan simbol
- Melanjutkan penutupan meskipun sebagian gagal

**Perilaku utama:**

- Mengembalikan jumlah posisi yang berhasil ditutup
- Memfilter berdasarkan simbol jika disediakan
- Melanjutkan saat terjadi kegagalan individual (error dicatat di log)
- Aman untuk daftar posisi kosong (mengembalikan 0)

---

## ⚡ Di Balik Layar

```
MT5Sugar.close_all_positions()
    ↓ mengambil semua posisi
MT5Service.get_opened_orders()
    ↓ melakukan iterasi dan menutup masing-masing
MT5Sugar.close_position() (untuk masing-masing)
    ↓ memanggil
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders() untuk mengambil semua posisi
2. Sugar melakukan iterasi pada daftar position_infos
3. Jika filter simbol disediakan, melewati posisi yang tidak cocok dengan simbol
4. Untuk setiap posisi, memanggil close_position() secara internal
5. Menghitung penutupan yang berhasil (di mana close_position mengembalikan True)
6. Melanjutkan meskipun penutupan individual gagal (mencatat error di log)
7. Mengembalikan total jumlah penutupan yang berhasil

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Penutupan internal: `src/pymt5/mt5_sugar.py:1141`

---

## Kapan Digunakan

**Gunakan `close_all_positions()` ketika:**

- Pembersihan di akhir hari/sesi trading
- Keluar darurat dari semua posisi
- Reset atau restart strategi
- Manajemen risiko tingkat akun

**Jangan gunakan ketika:**

- Ingin menutup posisi tertentu (gunakan `close_position()`)
- Memerlukan penutupan sebagian (gunakan `close_position_partial()`)
- Ingin membiarkan sebagian posisi tetap terbuka

---

## 🔗 Contoh

### Contoh 1: Tutup Semua Posisi (Tanpa Filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka beberapa posisi
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Posisi dibuka: #{ticket1}, #{ticket2}, #{ticket3}")

    # Tutup semua posisi
    closed_count = await sugar.close_all_positions()

    print(f"Menutup {closed_count} posisi")

# Output:
# Posisi dibuka: #123456, #123457, #123458
# Menutup 3 posisi
```

### Contoh 2: Tutup Posisi untuk Simbol Tertentu

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi pada simbol yang berbeda
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Tutup hanya posisi EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Menutup {eurusd_closed} posisi EURUSD")
    print("Posisi GBPUSD masih terbuka")

# Output:
# Menutup 2 posisi EURUSD
# Posisi GBPUSD masih terbuka
```

### Contoh 3: Pembersihan Akhir Hari

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logika trading sepanjang hari...
    # (buka posisi, pantau, dll.)

    # Pada jam 5 sore, tutup semua posisi
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 sore

        if now >= close_time:
            print("Akhir hari - menutup semua posisi")

            closed_count = await sugar.close_all_positions()
            print(f"Menutup {closed_count} posisi")

            # Tampilkan saldo akhir
            balance = await sugar.get_balance()
            print(f"Saldo akhir: ${balance}")

            break

        await asyncio.sleep(60)  # Periksa setiap menit
```

---

## Kesalahan Umum

**Kesalahan 1: Mengharapkan semua posisi tertutup**
```python
# Sebagian posisi mungkin gagal ditutup
closed = await sugar.close_all_positions()

# Jika Anda memiliki 5 posisi, closed mungkin 4 atau 3
# (sebagian mungkin gagal karena kondisi pasar, dll.)
```

**Solusi:** Periksa nilai yang dikembalikan dan verifikasi
```python
# Ambil jumlah sebelum menutup
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Tutup semua
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Peringatan: Hanya {closed_count}/{initial_count} yang ditutup")
    # Coba lagi atau investigasi
```

**Kesalahan 2: Menutup posisi dengan order tertunda**
```python
# close_all_positions() hanya menutup POSISI, bukan ORDER TERTUNDA
await sugar.buy_limit(price=1.0840)  # Order tertunda
await sugar.buy_market()              # Posisi terbuka

closed = await sugar.close_all_positions()  # Hanya menutup posisi
# Order tertunda masih aktif!
```

**Solusi:** Batalkan order tertunda secara terpisah
```python
# Tutup posisi
await sugar.close_all_positions()

# Catatan: close_all_positions() hanya menutup posisi terbuka; order tertunda
# tidak terpengaruh dan harus dibatalkan melalui layer service/account.
```

**Kesalahan 3: Tidak menangani kegagalan sebagian**
```python
# Jika 1 dari 5 gagal, Anda mungkin tidak menyadarinya
closed = await sugar.close_all_positions()
# Melanjutkan tanpa pemberitahuan, mengembalikan 4 alih-alih 5
```

**Solusi:** Catat di log dan periksa
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Gagal menutup {initial - closed} posisi")

    # Periksa posisi mana yang tersisa
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Posisi #{pos.ticket} masih terbuka")
```

---

## Tips Pro

**Tip 1: Ambil total keuntungan sebelum menutup**
```python
# Periksa total keuntungan/kerugian sebelum menutup semua
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Tutup semua posisi
closed = await sugar.close_all_positions()

print(f"Menutup {closed} posisi dengan P&L ${total_profit:.2f}")
```

**Tip 2: Tutup berdasarkan simbol secara berurutan**
```python
# Tutup posisi simbol demi simbol untuk kontrol yang lebih baik
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: menutup {count} posisi")
    total_closed += count

print(f"Total ditutup: {total_closed}")
```

**Tip 3: Coba lagi saat terjadi kegagalan sebagian**
```python
# Coba lagi menutup posisi yang tersisa
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Semua posisi ditutup")
        break

    print(f"Percobaan {attempt + 1}: Menutup {remaining} posisi")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Semua posisi ditutup")
        break

    await asyncio.sleep(2)  # Tunggu sebelum mencoba lagi
```

---

## 📚 Lihat Juga

- [close_position](close_position.md) - Tutup posisi tertentu berdasarkan ticket
- [close_position_partial](close_position_partial.md) - Tutup posisi sebagian
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Ambil total keuntungan belum terealisasi
