# Periksa apakah Posisi Ada (`has_open_position`)

> **Method Sugar:** Pemeriksaan cepat apakah ada posisi yang terbuka (opsional difilter berdasarkan simbol).

**Informasi API:**

* **Method:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Mengembalikan:** `True` jika posisi ada, `False` jika tidak
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Filter berdasarkan simbol (None = periksa simbol apa pun) |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika posisi ada (cocok dengan filter), `False` jika tidak |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Memeriksa apakah ada posisi terbuka
- Opsional memfilter berdasarkan simbol
- Mengembalikan boolean (True/False)
- Pemeriksaan efisien tanpa mengambil detail lengkap

**Perilaku utama:**

- Tanpa simbol: memeriksa posisi terbuka APA PUN
- Dengan simbol: memeriksa posisi untuk simbol tersebut saja
- Pencocokan simbol peka huruf besar/kecil
- Mengembalikan False jika tidak ada posisi

---

## ⚡ Di Balik Layar

```
MT5Sugar.has_open_position()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ memeriksa len(position_infos) > 0
    ↓ atau any(pos.symbol == symbol)
    ↓ mengembalikan boolean
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Jika tanpa simbol: memeriksa apakah panjang position_infos > 0
3. Jika simbol disediakan: memeriksa apakah ada posisi yang cocok dengan simbol
4. Mengembalikan True jika ditemukan, False jika tidak

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `has_open_position()` ketika:**

- Pemeriksaan keberadaan cepat sebelum operasi
- Memvalidasi tidak ada posisi sebelum tindakan
- Logika kondisional berdasarkan posisi
- Pemeriksaan awal (pre-flight)

**Jangan gunakan ketika:**

- Perlu jumlah posisi (gunakan `count_open_positions()`)
- Perlu detail posisi (gunakan `get_open_positions()`)
- Perlu posisi tertentu (gunakan `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Periksa Sebelum Membuka

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Buka hanya jika tidak ada posisi
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posisi #{ticket} dibuka")
    else:
        print("Sudah ada posisi terbuka, melewati")
```

### Contoh 2: Pemeriksaan Spesifik per Simbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Periksa simbol tertentu
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posisi EURUSD: {'Ya' if has_eurusd else 'Tidak'}")
    print(f"Posisi GBPUSD: {'Ya' if has_gbpusd else 'Tidak'}")

    # Buka hanya jika tidak ada EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Contoh 3: Tunggu Hingga Semua Ditutup

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tutup semua posisi
    await sugar.close_all_positions()

    print("Menunggu semua posisi ditutup...")

    # Tunggu hingga tidak ada posisi tersisa
    while await sugar.has_open_position():
        print("Masih ada posisi terbuka...")
        await asyncio.sleep(2)

    print("Semua posisi ditutup")
```

---

## Kesalahan Umum

**Kesalahan 1: Simbol peka huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
has_pos = await sugar.has_open_position("eurusd")
# Mengembalikan False jika posisi adalah "EURUSD"
```

**Solusi:** Gunakan simbol huruf besar
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Kesalahan 2: Keliru dengan hitungan**
```python
# has_open_position mengembalikan bool, bukan hitungan
if await sugar.has_open_position():
    # Tidak tahu BERAPA BANYAK posisi
    pass
```

**Solusi:** Gunakan count jika Anda perlu angkanya
```python
count = await sugar.count_open_positions()
print(f"Memiliki {count} posisi")
```

**Kesalahan 3: Tidak menggunakan await (method async)**
```python
# ERROR: Lupa await
if sugar.has_open_position():  # await hilang
    pass
```

**Solusi:** Selalu await method async
```python
if await sugar.has_open_position():
    pass
```

---

## Tips Pro

**Tip 1: Pola pemeriksaan awal cepat**
```python
# Pola umum: periksa sebelum tindakan
if await sugar.has_open_position("EURUSD"):
    print("Sudah trading EURUSD")
else:
    # Aman untuk membuka posisi baru
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tip 2: Pemeriksaan beberapa simbol**
```python
# Periksa beberapa simbol secara efisien
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: trading")
    else:
        print(f"{symbol}: flat")
```

**Tip 3: Gunakan sebagai assertion**
```python
# Pastikan tidak ada posisi sebelum pengujian
assert not await sugar.has_open_position(), "Harus mulai tanpa posisi"

# Jalankan logika pengujian
ticket = await sugar.buy_market(volume=0.01)

# Verifikasi posisi dibuka
assert await sugar.has_open_position(), "Posisi seharusnya terbuka"
```

---

## 📚 Lihat Juga

- [count_open_positions](count_open_positions.md) - Ambil jumlah posisi
- [get_open_positions](get_open_positions.md) - Ambil semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ambil posisi simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
