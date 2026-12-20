# Ambil Semua Simbol (`get_all_symbols`)

> **Method Sugar:** Mengembalikan daftar lengkap semua simbol trading yang tersedia.

**Informasi API:**

* **Method:** `sugar.get_all_symbols()`
* **Mengembalikan:** Daftar nama simbol (string)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Parameter Input

Tidak ada parameter yang diperlukan.

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `List[str]` | Daftar semua nama simbol yang tersedia (mis. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil daftar lengkap semua simbol yang tersedia di broker
- Menggunakan pengambilan batch yang dioptimalkan dengan pagination
- Mengembalikan 100 simbol per halaman
- Lebih efisien daripada kueri simbol individual

**Perilaku utama:**

- Menangani pagination secara otomatis
- Mengembalikan SEMUA simbol (bukan hanya yang terlihat)
- Mengambil 100 simbol per request
- Dapat mengembalikan ratusan simbol
- Mengembalikan nama simbol saja (bukan informasi lengkap)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_all_symbols()
    ↓ melakukan loop dengan pagination (100 per halaman)
    ↓ memanggil
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ memanggil
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ Terminal MT5
    ↓ mengekstrak nama symbol dari SymbolParams
```

**Rantai pemanggilan:**

1. Sugar memulai loop pagination (page=1, size=100)
2. Sugar memanggil Service.get_symbol_params_many() tanpa filter
3. Service meneruskan ke Account.symbol_params_many()
4. Account mengirim request gRPC ke terminal
5. Sugar mengekstrak name dari setiap SymbolParams
6. Melanjutkan pagination hingga semua simbol diambil
7. Mengembalikan daftar lengkap nama simbol

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kapan Digunakan

**Gunakan `get_all_symbols()` ketika:**

- Membangun UI pemilihan simbol
- Memindai semua simbol untuk mencari peluang
- Memvalidasi daftar simbol
- Menemukan instrumen yang tersedia
- Fitur autocomplete simbol

**Jangan gunakan ketika:**

- Hanya perlu simbol tertentu (tetapkan secara hardcode)
- Hanya perlu pasangan forex (gunakan pendekatan terfilter)
- Perlu informasi simbol lengkap (gunakan `get_symbol_info()`)
- Memeriksa apakah satu simbol ada (gunakan `is_symbol_available()`)

---

## 🔗 Contoh

### Contoh 1: Daftar Semua Simbol yang Tersedia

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

    # Ambil semua simbol
    symbols = await sugar.get_all_symbols()

    print(f"Total simbol tersedia: {len(symbols)}")
    print(f"10 simbol pertama: {symbols[:10]}")

# Output:
# Total simbol tersedia: 358
# 10 simbol pertama: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Contoh 2: Temukan Hanya Pasangan Forex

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

    # Ambil semua simbol
    all_symbols = await sugar.get_all_symbols()

    # Kode mata uang forex umum
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filter pasangan forex (kedua mata uang ada dalam daftar umum)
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

    # Ambil semua simbol
    all_symbols = await sugar.get_all_symbols()

    # Temukan simbol emas
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Simbol emas: {gold_symbols}")

    # Temukan pasangan EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Pasangan EUR ({len(eur_pairs)}): {eur_pairs}")

    # Temukan kripto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Kripto: {crypto}")
```

---

## Kesalahan Umum

**Kesalahan 1: Mengharapkan hasil yang terurut**
```python
# Simbol mungkin tidak dalam urutan alfabet
symbols = await sugar.get_all_symbols()
# Urutan bergantung pada respons broker
```

**Solusi:** Urutkan secara manual jika diperlukan
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Kesalahan 2: Tidak menyimpan hasil di cache**
```python
# Mengambil semua simbol berulang kali itu lambat
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Lambat!
    # Lakukan sesuatu dengan simbol
```

**Solusi:** Simpan daftar di cache
```python
# Ambil sekali
symbols_cache = await sugar.get_all_symbols()

# Gunakan daftar dari cache
for i in range(10):
    # Gunakan symbols_cache
    pass
```

**Kesalahan 3: Mengasumsikan semua simbol dapat diperdagangkan**
```python
# Tidak semua simbol mungkin dapat diperdagangkan saat ini
symbols = await sugar.get_all_symbols()

# Sebagian mungkin dinonaktifkan atau dibatasi
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Mungkin gagal!
```

**Solusi:** Periksa apakah simbol dapat diperdagangkan terlebih dahulu
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Periksa ketersediaan
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Sekarang aman untuk trading
        pass
```

---

## Tips Pro

**Tip 1: Simpan simbol di cache dengan TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Ambil simbol dengan cache 1 jam."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Penggunaan
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tip 2: Kelompokkan simbol berdasarkan tipe**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Kelompokkan simbol ke dalam kategori."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Logam'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Kripto'].append(symbol)
        elif len(symbol) == 6:  # Kemungkinan forex
            groups['Forex'].append(symbol)
        else:
            groups['Lainnya'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} simbol")
```

**Tip 3: Buat autocomplete simbol**
```python
async def autocomplete_symbol(prefix: str):
    """Autocomplete nama simbol."""
    all_symbols = await sugar.get_all_symbols()

    # Temukan kecocokan
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Kembalikan 10 kecocokan teratas

# Penggunaan
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Lihat Juga

- [get_symbol_info](get_symbol_info.md) - Ambil parameter simbol lengkap
- [is_symbol_available](is_symbol_available.md) - Periksa apakah simbol ada
- [get_symbol_digits](get_symbol_digits.md) - Ambil jumlah desimal untuk simbol
