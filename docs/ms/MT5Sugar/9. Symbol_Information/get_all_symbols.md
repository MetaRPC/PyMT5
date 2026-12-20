# Dapatkan Semua Simbol (`get_all_symbols`)

> **Kaedah Sugar:** Mengembalikan senarai lengkap semua simbol dagangan yang tersedia.

**Maklumat API:**

* **Kaedah:** `sugar.get_all_symbols()`
* **Pulangan:** Senarai nama simbol (string)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Parameter Input

Tiada parameter diperlukan.

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `List[str]` | Senarai semua nama simbol tersedia (cth., ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil senarai lengkap semua simbol yang tersedia pada broker
- Menggunakan pengambilan berkelompok yang dioptimumkan dengan penomboran halaman
- Mengembalikan 100 simbol setiap halaman
- Lebih cekap daripada pertanyaan simbol individu

**Tingkah laku utama:**

- Mengendalikan penomboran halaman secara automatik
- Mengembalikan SEMUA simbol (bukan yang kelihatan sahaja)
- Mengambil 100 simbol setiap permintaan
- Boleh mengembalikan ratusan simbol
- Mengembalikan nama simbol sahaja (bukan maklumat penuh)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_all_symbols()
    ↓ gelung dengan penomboran halaman (100 setiap halaman)
    ↓ memanggil
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ memanggil
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ Terminal MT5
    ↓ mengekstrak nama simbol daripada SymbolParams
```

**Rantaian panggilan:**

1. Sugar memulakan gelung penomboran halaman (page=1, size=100)
2. Sugar memanggil Service.get_symbol_params_many() tanpa penapis
3. Service menghantar ke Account.symbol_params_many()
4. Account menghantar permintaan gRPC ke terminal
5. Sugar mengekstrak name daripada setiap SymbolParams
6. Meneruskan penomboran halaman sehingga semua simbol diambil
7. Mengembalikan senarai lengkap nama simbol

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Bila Hendak Guna

**Guna `get_all_symbols()` apabila:**

- Membina UI pemilihan simbol
- Mengimbas semua simbol untuk peluang
- Mengesahkan senarai simbol
- Menemui instrumen yang tersedia
- Ciri autolengkap simbol

**Jangan guna apabila:**

- Hanya perlu simbol tertentu (kodkan secara tetap)
- Hanya perlu pasangan forex (guna pendekatan tertapis)
- Perlu maklumat simbol penuh (guna `get_symbol_info()`)
- Menyemak sama ada satu simbol wujud (guna `is_symbol_available()`)

---

## 🔗 Contoh

### Contoh 1: Senaraikan Semua Simbol Tersedia

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Dapatkan semua simbol
    symbols = await sugar.get_all_symbols()

    print(f"Jumlah simbol tersedia: {len(symbols)}")
    print(f"10 simbol pertama: {symbols[:10]}")

# Output:
# Jumlah simbol tersedia: 358
# 10 simbol pertama: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Contoh 2: Cari Pasangan Forex Sahaja

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Dapatkan semua simbol
    all_symbols = await sugar.get_all_symbols()

    # Kod mata wang forex biasa
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Tapis pasangan forex (kedua-dua mata wang dalam senarai biasa)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Pasangan forex: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Pasangan forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Contoh 3: Cari Simbol Tertentu

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Dapatkan semua simbol
    all_symbols = await sugar.get_all_symbols()

    # Cari simbol emas
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Simbol emas: {gold_symbols}")

    # Cari pasangan EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Pasangan EUR ({len(eur_pairs)}): {eur_pairs}")

    # Cari kripto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Kripto: {crypto}")
```

---

## Perangkap Biasa

**Perangkap 1: Menjangka hasil terisih**
```python
# Simbol mungkin tidak dalam susunan abjad
symbols = await sugar.get_all_symbols()
# Susunan bergantung pada balasan broker
```

**Penyelesaian:** Isih secara manual jika perlu
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Perangkap 2: Tidak menyimpan cache hasil**
```python
# Mengambil semua simbol berulang kali adalah perlahan
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Perlahan!
    # Buat sesuatu dengan simbol
```

**Penyelesaian:** Simpan cache senarai
```python
# Ambil sekali
symbols_cache = await sugar.get_all_symbols()

# Guna senarai cache
for i in range(10):
    # Guna symbols_cache
    pass
```

**Perangkap 3: Menganggap semua simbol boleh didagangkan**
```python
# Tidak semua simbol mungkin boleh didagangkan sekarang
symbols = await sugar.get_all_symbols()

# Sesetengah mungkin dilumpuhkan atau dihadkan
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Mungkin gagal!
```

**Penyelesaian:** Semak sama ada simbol boleh didagangkan dahulu
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Semak ketersediaan
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Kini selamat untuk berdagang
        pass
```

---

## Petua Pro

**Petua 1: Simpan cache simbol dengan TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Dapatkan simbol dengan cache 1 jam."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Penggunaan
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Petua 2: Kumpulkan simbol mengikut jenis**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Kumpulkan simbol ke dalam kategori."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Logam'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Kripto'].append(symbol)
        elif len(symbol) == 6:  # Berkemungkinan forex
            groups['Forex'].append(symbol)
        else:
            groups['Lain-lain'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} simbol")
```

**Petua 3: Cipta autolengkap simbol**
```python
async def autocomplete_symbol(prefix: str):
    """Autolengkap nama simbol."""
    all_symbols = await sugar.get_all_symbols()

    # Cari padanan
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Kembalikan 10 padanan teratas

# Penggunaan
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Dapatkan parameter simbol lengkap
- [is_symbol_available](is_symbol_available.md) - Semak sama ada simbol wujud
- [get_symbol_digits](get_symbol_digits.md) - Dapatkan tempat perpuluhan untuk simbol
