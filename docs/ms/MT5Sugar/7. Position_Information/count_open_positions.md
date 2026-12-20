# Kira Posisi Terbuka (`count_open_positions`)

> **Kaedah Sugar:** Mengembalikan bilangan posisi terbuka (boleh ditapis mengikut simbol).

**Maklumat API:**

* **Kaedah:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Pulangan:** Bilangan posisi sebagai integer
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Tapis mengikut simbol (None = kira semua) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `int` | Bilangan posisi terbuka (0 jika tiada) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengira posisi terbuka
- Boleh menapis mengikut simbol
- Mengembalikan kiraan integer
- Mengembalikan 0 jika tiada posisi

**Tingkah laku utama:**

- Tiada simbol: mengira SEMUA posisi
- Dengan simbol: mengira hanya simbol itu
- Pemadanan simbol sensitif huruf besar/kecil
- Sentiasa mengembalikan integer (tidak pernah None)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.count_open_positions()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ mengira len(position_infos)
    ↓ atau sum(1 for pos if pos.symbol == symbol)
    ↓ mengembalikan kiraan
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Jika tiada simbol: mengembalikan len(position_infos)
3. Jika simbol diberikan: mengira posisi yang sepadan
4. Mengembalikan kiraan integer

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `count_open_positions()` apabila:**

- Perlu bilangan posisi
- Mengehadkan posisi maksimum
- Memantau kiraan posisi
- Statistik dan pelaporan

**Jangan guna apabila:**

- Hanya menyemak kewujudan (guna `has_open_position()`)
- Perlu butiran posisi (guna `get_open_positions()`)
- Perlu posisi tertentu (guna `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Kiraan Posisi Asas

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

    # Kira semua posisi
    total = await sugar.count_open_positions()
    print(f"Jumlah posisi terbuka: {total}")

    # Kira mengikut simbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Contoh 2: Hadkan Posisi Maksimum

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

    # Semak sebelum membuka
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posisi dibuka #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Posisi maksimum dicapai ({max_positions})")
```

### Contoh 3: Had Khusus Simbol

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

    # Kira posisi EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Posisi {symbol} dibuka ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Posisi {symbol} maksimum dicapai")
```

---

## Perangkap Biasa

**Perangkap 1: Simbol sensitif huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
count = await sugar.count_open_positions("eurusd")
# Mengembalikan 0 jika posisi adalah "EURUSD"
```

**Penyelesaian:** Guna simbol huruf besar
```python
count = await sugar.count_open_positions("EURUSD")
```

**Perangkap 2: Menjangka None bukannya 0**
```python
# count_open_positions mengembalikan 0, bukan None
count = await sugar.count_open_positions()

if count:  # Ini berfungsi (0 adalah falsy)
    print("Ada posisi")
```

**Penyelesaian:** Bandingkan secara eksplisit atau guna kebenaran nilai
```python
# Kedua-dua berfungsi
if count > 0:
    print("Ada posisi")

if count:
    print("Ada posisi")
```

**Perangkap 3: Tidak menyimpan cache kiraan**
```python
# Tidak cekap: mengira berulang kali dalam gelung
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Mengambil semua posisi setiap iterasi
        pass
```

**Penyelesaian:** Simpan cache kiraan jika menyemak beberapa kali
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Guna nilai cache
        pass
```

---

## Petua Pro

**Petua 1: Semakan kapasiti posisi**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Dapatkan berapa banyak lagi posisi boleh dibuka."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Penggunaan
remaining = await get_remaining_capacity(sugar)
print(f"Boleh buka {remaining} posisi lagi")
```

**Petua 2: Analisis taburan simbol**
```python
# Analisis taburan posisi merentasi simbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posisi")
```

**Petua 3: Tunggu sehingga kiraan mencapai sasaran**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Tunggu sehingga kiraan posisi mencapai jangkaan."""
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

- [has_open_position](has_open_position.md) - Semak sama ada posisi wujud
- [get_open_positions](get_open_positions.md) - Dapatkan semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Dapatkan posisi simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua
