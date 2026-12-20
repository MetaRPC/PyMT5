# Semak Sama Ada Posisi Wujud (`has_open_position`)

> **Kaedah Sugar:** Semakan pantas sama ada ada posisi terbuka (boleh ditapis mengikut simbol).

**Maklumat API:**

* **Kaedah:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Pulangan:** `True` jika posisi wujud, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Tapis mengikut simbol (None = semak mana-mana simbol) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `bool` | `True` jika posisi wujud (sepadan penapis), `False` jika sebaliknya |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menyemak sama ada ada posisi terbuka
- Boleh menapis mengikut simbol
- Mengembalikan boolean (True/False)
- Semakan cekap tanpa mengambil butiran penuh

**Tingkah laku utama:**

- Tiada simbol: menyemak MANA-MANA posisi terbuka
- Dengan simbol: menyemak posisi untuk simbol itu sahaja
- Pemadanan simbol sensitif huruf besar/kecil
- Mengembalikan False jika tiada posisi

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.has_open_position()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menyemak len(position_infos) > 0
    ↓ atau any(pos.symbol == symbol)
    ↓ mengembalikan boolean
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Jika tiada simbol: menyemak sama ada panjang position_infos > 0
3. Jika simbol diberikan: menyemak sama ada ada posisi yang sepadan dengan simbol
4. Mengembalikan True jika dijumpai, False jika sebaliknya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `has_open_position()` apabila:**

- Semakan kewujudan pantas sebelum operasi
- Mengesahkan tiada posisi sebelum tindakan
- Logik bersyarat berdasarkan posisi
- Semakan pra-terbang

**Jangan guna apabila:**

- Perlu kiraan posisi (guna `count_open_positions()`)
- Perlu butiran posisi (guna `get_open_positions()`)
- Perlu posisi tertentu (guna `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Semak Sebelum Membuka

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

    # Hanya buka jika tiada posisi
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posisi dibuka #{ticket}")
    else:
        print("Sudah ada posisi terbuka, melangkau")
```

### Contoh 2: Semakan Khusus Simbol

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

    # Semak simbol tertentu
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posisi EURUSD: {'Ya' if has_eurusd else 'Tidak'}")
    print(f"Posisi GBPUSD: {'Ya' if has_gbpusd else 'Tidak'}")

    # Buka hanya jika tiada EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Contoh 3: Tunggu Sehingga Semua Ditutup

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

    # Tunggu sehingga tiada posisi berbaki
    while await sugar.has_open_position():
        print("Masih ada posisi terbuka...")
        await asyncio.sleep(2)

    print("Semua posisi ditutup")
```

---

## Perangkap Biasa

**Perangkap 1: Simbol sensitif huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
has_pos = await sugar.has_open_position("eurusd")
# Mengembalikan False jika posisi adalah "EURUSD"
```

**Penyelesaian:** Guna simbol huruf besar
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Perangkap 2: Mengelirukan dengan kiraan**
```python
# has_open_position mengembalikan bool, bukan kiraan
if await sugar.has_open_position():
    # Tidak tahu BERAPA BANYAK posisi
    pass
```

**Penyelesaian:** Guna kiraan jika anda perlukan nombor
```python
count = await sugar.count_open_positions()
print(f"Ada {count} posisi")
```

**Perangkap 3: Tidak await (kaedah async)**
```python
# ERROR: Lupa await
if sugar.has_open_position():  # Hilang await
    pass
```

**Penyelesaian:** Sentiasa await kaedah async
```python
if await sugar.has_open_position():
    pass
```

---

## Petua Pro

**Petua 1: Corak pra-semakan pantas**
```python
# Corak biasa: semak sebelum tindakan
if await sugar.has_open_position("EURUSD"):
    print("Sudah berdagang EURUSD")
else:
    # Selamat untuk buka posisi baharu
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Petua 2: Semakan berbilang simbol**
```python
# Semak berbilang simbol dengan cekap
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: berdagang")
    else:
        print(f"{symbol}: rata")
```

**Petua 3: Guna sebagai assertion**
```python
# Pastikan tiada posisi sebelum ujian
assert not await sugar.has_open_position(), "Must start with no positions"

# Jalankan logik ujian
ticket = await sugar.buy_market(volume=0.01)

# Sahkan posisi dibuka
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Lihat Juga

- [count_open_positions](count_open_positions.md) - Dapatkan kiraan posisi
- [get_open_positions](get_open_positions.md) - Dapatkan semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Dapatkan posisi simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
