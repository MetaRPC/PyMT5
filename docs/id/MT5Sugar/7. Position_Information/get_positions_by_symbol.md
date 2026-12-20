# Ambil Posisi berdasarkan Simbol (`get_positions_by_symbol`)

> **Method Sugar:** Mengembalikan semua posisi untuk simbol tertentu.

**Informasi API:**

* **Method:** `sugar.get_positions_by_symbol(symbol)`
* **Mengembalikan:** Daftar posisi untuk simbol (mungkin kosong)
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Daftar posisi untuk simbol (daftar kosong jika tidak ada) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Memfilter semua posisi terbuka berdasarkan simbol
- Mengembalikan daftar posisi yang cocok
- Mengembalikan daftar kosong jika tidak ada yang cocok
- Pencocokan simbol peka huruf besar/kecil

**Perilaku utama:**

- Mengembalikan list (mungkin kosong)
- Memerlukan pencocokan simbol yang persis
- Mencakup posisi BUY dan SELL
- Mendukung beberapa posisi untuk simbol yang sama

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_positions_by_symbol()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ memfilter position_infos
    ↓ pos.symbol == symbol
    ↓ mengembalikan daftar yang difilter
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar memfilter position_infos berdasarkan simbol
3. Mengembalikan daftar posisi yang cocok
4. Mengembalikan daftar kosong jika tidak ada yang cocok

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `get_positions_by_symbol()` ketika:**

- Mengelola posisi untuk simbol tertentu
- Menghitung eksposur spesifik per simbol
- Menutup semua posisi untuk simbol
- Strategi yang berfokus pada simbol

**Jangan gunakan ketika:**

- Perlu semua posisi (gunakan `get_open_positions()`)
- Hanya perlu jumlah (gunakan `count_open_positions(symbol)`)
- Hanya memeriksa keberadaan (gunakan `has_open_position(symbol)`)

---

## 🔗 Contoh

### Contoh 1: Ambil Posisi EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil semua posisi EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Tidak ada posisi EURUSD")
    else:
        print(f"Posisi EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# Posisi EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Contoh 2: Tutup Semua Posisi Simbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Ambil semua posisi GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Menutup {len(positions)} posisi {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Ditutup #{pos.ticket}")

    print(f"Menutup {closed}/{len(positions)} posisi")
```

### Contoh 3: Analisis Eksposur Simbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Hitung eksposur bersih
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Hitung P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Eksposur {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Kesalahan Umum

**Kesalahan 1: Peka huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
positions = await sugar.get_positions_by_symbol("eurusd")
# Mengembalikan [] jika posisi adalah "EURUSD"
```

**Solusi:** Gunakan nama simbol huruf besar
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# atau
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Kesalahan 2: Mengasumsikan daftar tidak pernah kosong**
```python
# ERROR: Crash jika tidak ada posisi
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError jika kosong
```

**Solusi:** Periksa apakah daftar kosong
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Tidak ada posisi EURUSD")
```

**Kesalahan 3: Memodifikasi saat melakukan iterasi**
```python
# ERROR: Menutup posisi saat melakukan iterasi
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List tidak akan diperbarui selama iterasi
```

**Solusi:** Kumpulkan ticket terlebih dahulu
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Tips Pro

**Tip 1: Hitung posisi bersih**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Hitung eksposur bersih (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**Tip 2: Temukan posisi terbesar**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Posisi terbesar: #{largest.ticket} ({largest.volume} lots)")
```

**Tip 3: Periksa semua simbol sekaligus**
```python
async def analyze_all_symbols(sugar):
    """Analisis eksposur untuk semua simbol yang diperdagangkan."""
    all_positions = await sugar.get_open_positions()

    # Kelompokkan berdasarkan simbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Lihat Juga

- [get_open_positions](get_open_positions.md) - Ambil semua posisi
- [get_position_by_ticket](get_position_by_ticket.md) - Ambil posisi tertentu
- [count_open_positions](count_open_positions.md) - Hitung berdasarkan simbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Keuntungan simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua untuk simbol
