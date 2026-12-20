# Dapatkan Posisi Mengikut Simbol (`get_positions_by_symbol`)

> **Kaedah Sugar:** Mengembalikan semua posisi untuk simbol tertentu.

**Maklumat API:**

* **Kaedah:** `sugar.get_positions_by_symbol(symbol)`
* **Pulangan:** Senarai posisi untuk simbol (mungkin kosong)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Senarai posisi untuk simbol (senarai kosong jika tiada) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menapis semua posisi terbuka mengikut simbol
- Mengembalikan senarai posisi yang sepadan
- Mengembalikan senarai kosong jika tiada padanan
- Pemadanan simbol sensitif huruf besar/kecil

**Tingkah laku utama:**

- Mengembalikan senarai (mungkin kosong)
- Padanan simbol tepat diperlukan
- Termasuk posisi BUY dan SELL
- Berbilang posisi untuk simbol sama disokong

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_positions_by_symbol()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ menapis position_infos
    ↓ pos.symbol == symbol
    ↓ mengembalikan senarai yang ditapis
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar menapis position_infos mengikut simbol
3. Mengembalikan senarai posisi yang sepadan
4. Mengembalikan senarai kosong jika tiada padanan

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `get_positions_by_symbol()` apabila:**

- Menguruskan posisi untuk simbol tertentu
- Mengira pendedahan khusus simbol
- Menutup semua posisi untuk simbol
- Strategi berfokus simbol

**Jangan guna apabila:**

- Perlu semua posisi (guna `get_open_positions()`)
- Hanya perlu kiraan (guna `count_open_positions(symbol)`)
- Hanya menyemak kewujudan (guna `has_open_position(symbol)`)

---

## 🔗 Contoh

### Contoh 1: Dapatkan Posisi EURUSD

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

    # Dapatkan semua posisi EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Tiada posisi EURUSD")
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

    # Dapatkan semua posisi GBPUSD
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

### Contoh 3: Analisis Pendedahan Simbol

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
        # Kira pendedahan bersih
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Kira P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Pendedahan {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Perangkap Biasa

**Perangkap 1: Sensitiviti huruf besar/kecil**
```python
# ERROR: Huruf besar/kecil simbol penting
positions = await sugar.get_positions_by_symbol("eurusd")
# Mengembalikan [] jika posisi adalah "EURUSD"
```

**Penyelesaian:** Guna nama simbol huruf besar
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# atau
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Perangkap 2: Menganggap senarai tidak pernah kosong**
```python
# ERROR: Terhempas jika tiada posisi
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError jika kosong
```

**Penyelesaian:** Semak sama ada senarai kosong
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Tiada posisi EURUSD")
```

**Perangkap 3: Mengubah suai semasa mengulang**
```python
# ERROR: Menutup posisi semasa mengulang
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Senarai tidak akan dikemas kini semasa iterasi
```

**Penyelesaian:** Kumpul ticket dahulu
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Petua Pro

**Petua 1: Kira posisi bersih**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Kira pendedahan bersih (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"LONG bersih: {net} lots")
elif net < 0:
    print(f"SHORT bersih: {abs(net)} lots")
else:
    print("Rata (terlindung)")
```

**Petua 2: Cari posisi terbesar**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Posisi terbesar: #{largest.ticket} ({largest.volume} lots)")
```

**Petua 3: Semak semua simbol sekaligus**
```python
async def analyze_all_symbols(sugar):
    """Analisis pendedahan untuk semua simbol yang didagangkan."""
    all_positions = await sugar.get_open_positions()

    # Kumpulkan mengikut simbol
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

- [get_open_positions](get_open_positions.md) - Dapatkan semua posisi
- [get_position_by_ticket](get_position_by_ticket.md) - Dapatkan posisi tertentu
- [count_open_positions](count_open_positions.md) - Kira mengikut simbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Keuntungan simbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tutup semua untuk simbol
