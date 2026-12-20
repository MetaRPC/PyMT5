# Dapatkan Jumlah Keuntungan Terapung (`get_total_profit`)

> **Kaedah Sugar:** Mengembalikan jumlah keuntungan/kerugian belum direalisasi merentasi semua posisi terbuka.

**Maklumat API:**

* **Kaedah:** `sugar.get_total_profit()`
* **Pulangan:** Jumlah P&L terapung sebagai float
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Parameter Input

Tiada

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Jumlah keuntungan/kerugian terapung dalam mata wang akaun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menjumlahkan keuntungan/kerugian daripada semua posisi terbuka
- Mengembalikan jumlah P&L belum direalisasi
- Mengembalikan 0.0 jika tiada posisi
- Dikira dalam mata wang akaun (USD, EUR, dll.)

**Tingkah laku utama:**

- Termasuk SEMUA posisi terbuka
- Positif = jumlah keuntungan
- Negatif = jumlah kerugian
- Mengembalikan 0.0 jika tiada posisi (bukan None)
- P&L terapung (belum direalisasi) sahaja

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_total_profit()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menjumlahkan semua nilai pos.profit
    ↓ mengembalikan jumlah
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar mengulang position_infos
3. Menjumlahkan pos.profit untuk setiap posisi
4. Mengembalikan jumlah keseluruhan

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `get_total_profit()` apabila:**

- Memantau prestasi akaun keseluruhan
- Pengurusan risiko (tutup semua jika kerugian terlalu tinggi)
- Penjejakan keuntungan/kerugian harian
- Had P&L seluruh akaun

**Jangan guna apabila:**

- Perlu keuntungan untuk simbol tertentu (guna `get_profit_by_symbol()`)
- Perlu keuntungan direalisasi (guna kaedah sejarah)
- Perlu sifat keuntungan terapung (guna `get_floating_profit()`)

---

## 🔗 Contoh

### Contoh 1: Semakan P&L Asas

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

    # Dapatkan jumlah keuntungan
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Jumlah keuntungan: ${total:.2f}")
    elif total < 0:
        print(f"Jumlah kerugian: ${abs(total):.2f}")
    else:
        print("Breakeven atau tiada posisi")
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

        print(f"P&L semasa: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Kerugian maksimum dicapai (${total_profit:.2f}), menutup semua posisi")
            closed = await sugar.close_all_positions()
            print(f"Menutup {closed} posisi")
            break

        await asyncio.sleep(5)
```

### Contoh 3: Sasaran Keuntungan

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

    # Buka berbilang posisi
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Memantau untuk jumlah keuntungan ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Sasaran dicapai: ${total:.2f}")

            # Tutup semua dan kunci keuntungan
            await sugar.close_all_positions()
            break

        print(f"Semasa: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Perangkap Biasa

**Perangkap 1: Mengelirukan dengan sifat floating_profit**
```python
# Kedua-duanya melakukan perkara sama, tetapi sintaks berbeza
total1 = await sugar.get_total_profit()      # Kaedah
total2 = await sugar.get_floating_profit()   # Juga kaedah (Account_Properties)

# Guna get_floating_profit() daripada kumpulan Account_Properties
```

**Perangkap 2: Menjangka None bukannya 0**
```python
# Mengembalikan 0.0 jika tiada posisi, bukan None
profit = await sugar.get_total_profit()

if profit:  # 0.0 adalah falsy, tetapi sah
    print("Ada keuntungan/kerugian")
```

**Penyelesaian:** Bandingkan secara eksplisit
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Tiada P&L atau tiada posisi")
```

**Perangkap 3: Menggunakan untuk keuntungan direalisasi**
```python
# ERROR: get_total_profit() hanya menunjukkan posisi TERBUKA
# Keuntungan posisi yang ditutup tidak disertakan
profit = await sugar.get_total_profit()
# Ini hanya keuntungan terapung (belum direalisasi)
```

**Penyelesaian:** Guna kaedah sejarah untuk keuntungan direalisasi
```python
# Keuntungan terapung (posisi terbuka)
floating = await sugar.get_total_profit()

# Keuntungan direalisasi (ditutup hari ini)
# realized = await sugar.get_profit_today()

print(f"Terapung: ${floating:.2f}")
# print(f"Direalisasi: ${realized:.2f}")
```

---

## Petua Pro

**Petua 1: Kira peratusan keuntungan**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L terapung: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Petua 2: Bandingkan dengan margin digunakan**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Pulangan atas margin: {return_on_margin:+.2f}%")
```

**Petua 3: Log perubahan keuntungan**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log jika perubahan >= $1
            print(f"P&L berubah: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Lihat Juga

- [get_profit_by_symbol](get_profit_by_symbol.md) - Keuntungan untuk simbol tertentu
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Sama seperti get_total_profit
- [get_open_positions](get_open_positions.md) - Dapatkan semua posisi
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
