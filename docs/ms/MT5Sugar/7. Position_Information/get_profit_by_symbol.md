# Dapatkan Keuntungan Mengikut Simbol (`get_profit_by_symbol`)

> **Kaedah Sugar:** Mengembalikan jumlah keuntungan/kerugian belum direalisasi untuk simbol tertentu.

**Maklumat API:**

* **Kaedah:** `sugar.get_profit_by_symbol(symbol)`
* **Pulangan:** Jumlah P&L terapung untuk simbol sebagai float
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ya | - | Simbol dagangan (cth., "EURUSD") |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `float` | Jumlah P&L terapung untuk simbol dalam mata wang akaun (positif = keuntungan, negatif = kerugian) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menjumlahkan keuntungan/kerugian untuk semua posisi bagi simbol yang dinyatakan
- Mengembalikan jumlah P&L belum direalisasi untuk simbol itu
- Mengembalikan 0.0 jika tiada posisi untuk simbol
- Dikira dalam mata wang akaun

**Tingkah laku utama:**

- Pemadanan simbol sensitif huruf besar/kecil
- Termasuk posisi BUY dan SELL
- Mengembalikan 0.0 jika tiada posisi yang sepadan
- P&L terapung (belum direalisasi) sahaja

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_profit_by_symbol()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menapis mengikut simbol
    ↓ menjumlahkan pos.profit di mana pos.symbol == symbol
    ↓ mengembalikan jumlah
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar menapis position_infos mengikut simbol
3. Menjumlahkan pos.profit untuk posisi yang sepadan
4. Mengembalikan jumlah keseluruhan (0.0 jika tiada padanan)

**Fail berkaitan:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `get_profit_by_symbol()` apabila:**

- Memantau prestasi khusus simbol
- Pengurusan risiko berasaskan simbol
- Membandingkan keberuntungan merentasi simbol
- Strategi berfokus simbol

**Jangan guna apabila:**

- Perlu jumlah keuntungan untuk semua simbol (guna `get_total_profit()`)
- Perlu keuntungan untuk posisi tertentu (guna position.profit)
- Perlu keuntungan direalisasi (guna kaedah sejarah)

---

## 🔗 Contoh

### Contoh 1: P&L Simbol Asas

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

    # Dapatkan keuntungan untuk EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Keuntungan EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Kerugian EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven atau tiada posisi")
```

### Contoh 2: Bandingkan Prestasi Simbol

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

    print("Prestasi Simbol:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "keuntungan" if profit > 0 else "kerugian"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: tiada posisi")
```

### Contoh 3: Stop Loss Khusus Simbol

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

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Kerugian maksimum dicapai, menutup semua posisi {symbol}")

            # Tutup semua posisi simbol
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Menutup {closed} posisi {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Perangkap Biasa

**Perangkap 1: Simbol sensitif huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
profit = await sugar.get_profit_by_symbol("eurusd")
# Mengembalikan 0.0 jika posisi adalah "EURUSD"
```

**Penyelesaian:** Guna simbol huruf besar
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Perangkap 2: Menjangka None bukannya 0**
```python
# Mengembalikan 0.0 jika tiada posisi, bukan None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 adalah falsy
    print("Ada keuntungan/kerugian")
```

**Penyelesaian:** Bandingkan secara eksplisit
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD rata atau tiada posisi")
```

**Perangkap 3: Tidak menyemak sama ada posisi wujud**
```python
# Mendapatkan keuntungan untuk simbol tanpa posisi
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Mengembalikan 0.0, tidak dapat membezakan antara:
# 1. Tiada posisi
# 2. Posisi pada breakeven
```

**Penyelesaian:** Semak kiraan posisi terlebih dahulu
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posisi: ${profit:.2f}")
else:
    print("Tiada posisi XAUUSD")
```

---

## Petua Pro

**Petua 1: Cari simbol prestasi terbaik/terburuk**
```python
# Dapatkan semua simbol yang didagangkan
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Cari prestasi terbaik
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Terbaik: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Terburuk: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Petua 2: Pendedahan simbol dengan P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Dapatkan maklumat pendedahan simbol yang lengkap."""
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

**Petua 3: Tutup simbol jika tidak menguntungkan**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Tutup posisi untuk simbol dengan kerugian > ambang."""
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

- [get_total_profit](get_total_profit.md) - Jumlah keuntungan semua simbol
- [get_positions_by_symbol](get_positions_by_symbol.md) - Dapatkan posisi simbol
- [count_open_positions](count_open_positions.md) - Kira mengikut simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua untuk simbol
