# Hitung Posisi Terbuka (`count_open_positions`)

> **Method Sugar:** Mengembalikan jumlah posisi terbuka (opsional difilter berdasarkan simbol).

**Informasi API:**

* **Method:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Mengembalikan:** Jumlah posisi sebagai integer
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Filter berdasarkan simbol (None = hitung semua) |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Jumlah posisi terbuka (0 jika tidak ada) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menghitung posisi terbuka
- Opsional memfilter berdasarkan simbol
- Mengembalikan jumlah integer
- Mengembalikan 0 jika tidak ada posisi

**Perilaku utama:**

- Tanpa simbol: menghitung SEMUA posisi
- Dengan simbol: menghitung hanya simbol tersebut
- Pencocokan simbol peka huruf besar/kecil
- Selalu mengembalikan integer (tidak pernah None)

---

## ⚡ Di Balik Layar

```
MT5Sugar.count_open_positions()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menghitung len(position_infos)
    ↓ atau sum(1 for pos if pos.symbol == symbol)
    ↓ mengembalikan jumlah
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Jika tanpa simbol: mengembalikan len(position_infos)
3. Jika simbol disediakan: menghitung posisi yang cocok
4. Mengembalikan jumlah integer

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `count_open_positions()` ketika:**

- Perlu jumlah posisi
- Membatasi posisi maksimum
- Memantau jumlah posisi
- Statistik dan pelaporan

**Jangan gunakan ketika:**

- Hanya memeriksa keberadaan (gunakan `has_open_position()`)
- Perlu detail posisi (gunakan `get_open_positions()`)
- Perlu posisi tertentu (gunakan `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Penghitungan Posisi Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hitung semua posisi
    total = await sugar.count_open_positions()
    print(f"Total posisi terbuka: {total}")

    # Hitung berdasarkan simbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Contoh 2: Batasi Posisi Maksimum

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Periksa sebelum membuka
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posisi #{ticket} dibuka ({current_count + 1}/{max_positions})")
    else:
        print(f"Posisi maksimum tercapai ({max_positions})")
```

### Contoh 3: Batasan Spesifik per Simbol

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Hitung posisi EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Posisi {symbol} dibuka ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Posisi {symbol} maksimum tercapai")
```

---

## Kesalahan Umum

**Kesalahan 1: Simbol peka huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
count = await sugar.count_open_positions("eurusd")
# Mengembalikan 0 jika posisi adalah "EURUSD"
```

**Solusi:** Gunakan simbol huruf besar
```python
count = await sugar.count_open_positions("EURUSD")
```

**Kesalahan 2: Mengharapkan None alih-alih 0**
```python
# count_open_positions mengembalikan 0, bukan None
count = await sugar.count_open_positions()

if count:  # Ini berfungsi (0 bernilai falsy)
    print("Memiliki posisi")
```

**Solusi:** Bandingkan secara eksplisit atau gunakan truthiness
```python
# Keduanya berfungsi
if count > 0:
    print("Memiliki posisi")

if count:
    print("Memiliki posisi")
```

**Kesalahan 3: Tidak menyimpan hasil hitungan di cache**
```python
# Tidak efisien: menghitung berulang kali dalam loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Mengambil semua posisi setiap iterasi
        pass
```

**Solusi:** Simpan hasil hitungan di cache jika memeriksa beberapa kali
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Gunakan nilai dari cache
        pass
```

---

## Tips Pro

**Tip 1: Pemeriksaan kapasitas posisi**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Ambil berapa banyak posisi lagi yang bisa dibuka."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Penggunaan
remaining = await get_remaining_capacity(sugar)
print(f"Dapat membuka {remaining} posisi lagi")
```

**Tip 2: Analisis distribusi simbol**
```python
# Analisis distribusi posisi di berbagai simbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posisi")
```

**Tip 3: Tunggu hingga hitungan mencapai target**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Tunggu hingga jumlah posisi mencapai yang diharapkan."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Mencapai {current} posisi")
            break

        print(f"Menunggu... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Lihat Juga

- [has_open_position](has_open_position.md) - Periksa apakah posisi ada
- [get_open_positions](get_open_positions.md) - Ambil semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ambil posisi simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
