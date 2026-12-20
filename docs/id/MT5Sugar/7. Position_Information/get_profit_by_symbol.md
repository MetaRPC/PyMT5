# Ambil Keuntungan berdasarkan Simbol (`get_profit_by_symbol`)

> **Method Sugar:** Mengembalikan total keuntungan/kerugian belum terealisasi untuk simbol tertentu.

**Informasi API:**

* **Method:** `sugar.get_profit_by_symbol(symbol)`
* **Mengembalikan:** Total floating P&L untuk simbol sebagai float
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol trading (mis. "EURUSD") |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `float` | Total floating P&L untuk simbol dalam mata uang akun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Menjumlahkan keuntungan/kerugian untuk semua posisi dari simbol yang ditentukan
- Mengembalikan total P&L belum terealisasi untuk simbol tersebut
- Mengembalikan 0.0 jika tidak ada posisi untuk simbol
- Dihitung dalam mata uang akun

**Perilaku utama:**

- Pencocokan simbol peka huruf besar/kecil
- Mencakup posisi BUY dan SELL
- Mengembalikan 0.0 jika tidak ada posisi yang cocok
- Hanya floating P&L (belum terealisasi)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_profit_by_symbol()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ memfilter berdasarkan symbol
    ↓ menjumlahkan pos.profit di mana pos.symbol == symbol
    ↓ mengembalikan total
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar memfilter position_infos berdasarkan simbol
3. Menjumlahkan pos.profit untuk posisi yang cocok
4. Mengembalikan total jumlah (0.0 jika tidak ada yang cocok)

**File terkait:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `get_profit_by_symbol()` ketika:**

- Memantau performa spesifik per simbol
- Manajemen risiko berbasis simbol
- Membandingkan profitabilitas antar simbol
- Strategi yang berfokus pada simbol

**Jangan gunakan ketika:**

- Perlu total keuntungan untuk semua simbol (gunakan `get_total_profit()`)
- Perlu keuntungan untuk posisi tertentu (gunakan position.profit)
- Perlu keuntungan terealisasi (gunakan method history)

---

## 🔗 Contoh

### Contoh 1: P&L Simbol Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil keuntungan untuk EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Keuntungan EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Kerugian EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven atau tidak ada posisi")
```

### Contoh 2: Bandingkan Performa Simbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Performa Simbol:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "keuntungan" if profit > 0 else "kerugian"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: tidak ada posisi")
```

### Contoh 3: Stop Loss Spesifik per Simbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Tutup EURUSD jika kerugian melebihi $50

    # Buka posisi EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Memantau {symbol} untuk kerugian maksimum ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Kerugian maksimum tercapai, menutup semua posisi {symbol}")

            # Tutup semua posisi simbol
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Menutup {closed} posisi {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Kesalahan Umum

**Kesalahan 1: Simbol peka huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
profit = await sugar.get_profit_by_symbol("eurusd")
# Mengembalikan 0.0 jika posisi adalah "EURUSD"
```

**Solusi:** Gunakan simbol huruf besar
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Kesalahan 2: Mengharapkan None alih-alih 0**
```python
# Mengembalikan 0.0 jika tidak ada posisi, bukan None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 bernilai falsy
    print("Memiliki keuntungan/kerugian")
```

**Solusi:** Bandingkan secara eksplisit
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L EURUSD: ${profit:.2f}")
else:
    print("EURUSD flat atau tidak ada posisi")
```

**Kesalahan 3: Tidak memeriksa apakah posisi ada**
```python
# Mengambil keuntungan untuk simbol tanpa posisi
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Mengembalikan 0.0, tidak bisa membedakan antara:
# 1. Tidak ada posisi
# 2. Posisi pada breakeven
```

**Solusi:** Periksa jumlah posisi terlebih dahulu
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posisi: ${profit:.2f}")
else:
    print("Tidak ada posisi XAUUSD")
```

---

## Tips Pro

**Tip 1: Temukan simbol dengan performa terbaik/terburuk**
```python
# Ambil semua simbol yang diperdagangkan
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Temukan performa terbaik
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Terbaik: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Terburuk: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tip 2: Eksposur simbol dengan P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Ambil informasi eksposur simbol lengkap."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Penggunaan
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tip 3: Tutup simbol jika tidak menguntungkan**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Tutup posisi untuk simbol dengan kerugian > ambang batas."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Menutup {closed} posisi {symbol} (kerugian: ${profit:.2f})")
```

---

## 📚 Lihat Juga

- [get_total_profit](get_total_profit.md) - Total keuntungan semua simbol
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ambil posisi simbol
- [count_open_positions](count_open_positions.md) - Hitung berdasarkan simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua untuk simbol
