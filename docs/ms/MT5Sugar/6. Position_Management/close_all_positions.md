# Tutup Semua Posisi (`close_all_positions`)

> **Kaedah Sugar:** Menutup semua posisi terbuka, boleh ditapis mengikut simbol.

**Maklumat API:**

* **Kaedah:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Pulangan:** Bilangan posisi yang ditutup (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Jika dinyatakan, hanya tutup posisi untuk simbol ini |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `int` | Bilangan posisi yang berjaya ditutup |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil semua posisi terbuka daripada terminal
- Menutup setiap posisi satu demi satu
- Boleh menapis mengikut simbol
- Terus menutup walaupun ada yang gagal

**Tingkah laku utama:**

- Mengembalikan kiraan posisi yang berjaya ditutup
- Menapis mengikut simbol jika diberikan
- Terus berjalan apabila ada kegagalan individu (error dilog)
- Selamat untuk senarai posisi kosong (mengembalikan 0)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.close_all_positions()
    ↓ mengambil semua posisi
MT5Service.get_opened_orders()
    ↓ mengulang dan menutup setiap satu
MT5Sugar.close_position() (untuk setiap satu)
    ↓ memanggil
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders() untuk mengambil semua posisi
2. Sugar mengulang senarai position_infos
3. Jika penapis simbol diberikan, langkau posisi yang tidak sepadan dengan simbol
4. Untuk setiap posisi, memanggil close_position() secara dalaman
5. Mengira penutupan yang berjaya (di mana close_position mengembalikan True)
6. Terus berjalan walaupun penutupan individu gagal (melog error)
7. Mengembalikan jumlah kiraan penutupan yang berjaya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Penutupan dalaman: `src/pymt5/mt5_sugar.py:1141`

---

## Bila Hendak Guna

**Guna `close_all_positions()` apabila:**

- Pembersihan akhir hari/sesi dagangan
- Keluar kecemasan semua posisi
- Set semula atau mula semula strategi
- Pengurusan risiko seluruh akaun

**Jangan guna apabila:**

- Mahu menutup posisi tertentu (guna `close_position()`)
- Perlu penutupan separa (guna `close_position_partial()`)
- Mahu mengekalkan sebahagian posisi terbuka

---

## 🔗 Contoh

### Contoh 1: Tutup Semua Posisi (Tanpa Penapis)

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

    # Buka posisi pada simbol berbeza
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

    # Logik dagangan sepanjang hari...
    # (buka posisi, pantau, dll.)

    # Pada 5 PM, tutup semua posisi
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("Akhir hari - menutup semua posisi")

            closed_count = await sugar.close_all_positions()
            print(f"Menutup {closed_count} posisi")

            # Tunjuk baki akhir
            balance = await sugar.get_balance()
            print(f"Baki akhir: ${balance}")

            break

        await asyncio.sleep(60)  # Semak setiap minit
```

---

## Perangkap Biasa

**Perangkap 1: Menjangka semua posisi akan ditutup**
```python
# Sesetengah posisi mungkin gagal ditutup
closed = await sugar.close_all_positions()

# Jika anda ada 5 posisi, closed mungkin 4 atau 3
# (ada yang mungkin gagal kerana keadaan pasaran, dll.)
```

**Penyelesaian:** Semak nilai pulangan dan sahkan
```python
# Dapatkan kiraan sebelum menutup
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Tutup semua
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Amaran: Hanya {closed_count}/{initial_count} ditutup")
    # Cuba semula atau siasat
```

**Perangkap 2: Menutup posisi dengan pending order**
```python
# close_all_positions() hanya menutup POSISI, bukan PENDING ORDER
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Posisi terbuka

closed = await sugar.close_all_positions()  # Hanya menutup posisi
# Pending order masih aktif!
```

**Penyelesaian:** Batalkan pending order secara berasingan
```python
# Tutup posisi
await sugar.close_all_positions()

# Nota: close_all_positions() menutup posisi terbuka sahaja; pending order
# tidak terjejas dan mesti dibatalkan melalui lapisan service/account.
```

**Perangkap 3: Tidak mengendalikan kegagalan separa**
```python
# Jika 1 daripada 5 gagal, anda mungkin tidak perasan
closed = await sugar.close_all_positions()
# Terus secara senyap, mengembalikan 4 bukan 5
```

**Penyelesaian:** Log dan semak
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Gagal menutup {initial - closed} posisi")

    # Semak posisi mana yang kekal
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Posisi #{pos.ticket} masih terbuka")
```

---

## Petua Pro

**Petua 1: Dapatkan jumlah keuntungan sebelum menutup**
```python
# Semak jumlah keuntungan/kerugian sebelum menutup semua
total_profit = await sugar.get_floating_profit()

print(f"Jumlah P&L: ${total_profit:.2f}")

# Tutup semua posisi
closed = await sugar.close_all_positions()

print(f"Menutup {closed} posisi dengan P&L ${total_profit:.2f}")
```

**Petua 2: Tutup mengikut simbol secara berurutan**
```python
# Tutup posisi simbol demi simbol untuk kawalan lebih baik
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: menutup {count} posisi")
    total_closed += count

print(f"Jumlah ditutup: {total_closed}")
```

**Petua 3: Cuba semula apabila kegagalan separa**
```python
# Cuba semula menutup posisi yang berbaki
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Semua posisi ditutup")
        break

    print(f"Cubaan {attempt + 1}: Menutup {remaining} posisi")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Semua posisi ditutup")
        break

    await asyncio.sleep(2)  # Tunggu sebelum cuba semula
```

---

## 📚 Lihat Juga

- [close_position](close_position.md) - Tutup posisi tertentu mengikut ticket
- [close_position_partial](close_position_partial.md) - Tutup posisi secara separa
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Dapatkan jumlah keuntungan belum direalisasi
