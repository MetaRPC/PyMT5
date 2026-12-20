# Ambil Total Floating Profit (`get_total_profit`)

> **Method Sugar:** Mengembalikan total keuntungan/kerugian belum terealisasi di seluruh posisi terbuka.

**Informasi API:**

* **Method:** `sugar.get_total_profit()`
* **Mengembalikan:** Total floating P&L sebagai float
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Parameter Input

Tidak ada

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Total floating keuntungan/kerugian dalam mata uang akun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menjumlahkan keuntungan/kerugian dari semua posisi terbuka
- Mengembalikan total P&L belum terealisasi
- Mengembalikan 0.0 jika tidak ada posisi
- Dihitung dalam mata uang akun (USD, EUR, dll.)

**Perilaku utama:**

- Mencakup SEMUA posisi terbuka
- Positif = total keuntungan
- Negatif = total kerugian
- Mengembalikan 0.0 jika tidak ada posisi (bukan None)
- Hanya floating P&L (belum terealisasi)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_total_profit()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menjumlahkan semua nilai pos.profit
    ↓ mengembalikan total
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar melakukan iterasi pada position_infos
3. Menjumlahkan pos.profit untuk setiap posisi
4. Mengembalikan total jumlah

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `get_total_profit()` ketika:**

- Memantau performa keseluruhan akun
- Manajemen risiko (tutup semua jika kerugian terlalu tinggi)
- Pelacakan keuntungan/kerugian harian
- Batasan P&L tingkat akun

**Jangan gunakan ketika:**

- Perlu keuntungan untuk simbol tertentu (gunakan `get_profit_by_symbol()`)
- Perlu keuntungan terealisasi (gunakan method history)
- Perlu properti floating profit (gunakan `get_floating_profit()`)

---

## 🔗 Contoh

### Contoh 1: Pemeriksaan P&L Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil total keuntungan
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total keuntungan: ${total:.2f}")
    elif total < 0:
        print(f"Total kerugian: ${abs(total):.2f}")
    else:
        print("Breakeven atau tidak ada posisi")
```

### Contoh 2: Stop Loss Semua Posisi

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Tutup semua jika kerugian melebihi $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L saat ini: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Kerugian maksimum tercapai (${total_profit:.2f}), menutup semua posisi")
            closed = await sugar.close_all_positions()
            print(f"Menutup {closed} posisi")
            break

        await asyncio.sleep(5)
```

### Contoh 3: Target Keuntungan

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Buka beberapa posisi
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Memantau untuk total keuntungan ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target tercapai: ${total:.2f}")

            # Tutup semua dan kunci keuntungan
            await sugar.close_all_positions()
            break

        print(f"Saat ini: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Kesalahan Umum

**Kesalahan 1: Keliru dengan properti floating_profit**
```python
# Keduanya melakukan hal yang sama, tetapi sintaks berbeda
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Juga method (Account_Properties)

# Gunakan get_floating_profit() dari grup Account_Properties
```

**Kesalahan 2: Mengharapkan None alih-alih 0**
```python
# Mengembalikan 0.0 jika tidak ada posisi, bukan None
profit = await sugar.get_total_profit()

if profit:  # 0.0 bernilai falsy, tetapi valid
    print("Memiliki keuntungan/kerugian")
```

**Solusi:** Bandingkan secara eksplisit
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Tidak ada P&L atau tidak ada posisi")
```

**Kesalahan 3: Menggunakan untuk keuntungan terealisasi**
```python
# ERROR: get_total_profit() hanya menampilkan posisi TERBUKA
# Keuntungan posisi yang ditutup tidak disertakan
profit = await sugar.get_total_profit()
# Ini hanya floating (belum terealisasi) profit
```

**Solusi:** Gunakan method history untuk keuntungan terealisasi
```python
# Floating profit (posisi terbuka)
floating = await sugar.get_total_profit()

# Keuntungan terealisasi (ditutup hari ini)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Terealisasi: ${realized:.2f}")
```

---

## Tips Pro

**Tip 1: Hitung persentase keuntungan**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tip 2: Bandingkan dengan margin yang digunakan**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Return on margin: {return_on_margin:+.2f}%")
```

**Tip 3: Catat perubahan keuntungan di log**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Catat jika perubahan >= $1
            print(f"P&L berubah: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Lihat Juga

- [get_profit_by_symbol](get_profit_by_symbol.md) - Keuntungan untuk simbol tertentu
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Sama dengan get_total_profit
- [get_open_positions](get_open_positions.md) - Ambil semua posisi
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
