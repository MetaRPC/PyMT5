# Ambil Semua Posisi Terbuka (`get_open_positions`)

> **Method Sugar:** Mengembalikan daftar semua posisi yang saat ini terbuka.

**Informasi API:**

* **Method:** `sugar.get_open_positions()`
* **Mengembalikan:** Daftar objek posisi
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_open_positions(self)
```

---

## 🔽 Parameter Input

Tidak ada

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `list[PositionInfo]` | Daftar semua posisi terbuka (daftar kosong jika tidak ada) |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil semua posisi yang saat ini terbuka dari terminal
- Mengembalikan sebagai list Python
- Setiap posisi berisi informasi lengkap (ticket, simbol, volume, keuntungan, dll.)
- Mengembalikan daftar kosong jika tidak ada posisi terbuka

**Perilaku utama:**

- Mengembalikan objek posisi aktual (bukan ringkasan)
- Daftar mungkin kosong (tidak ada posisi)
- Setiap posisi memiliki: ticket, symbol, type, volume, price_open, profit, sl, tp, dll.
- Diurutkan berdasarkan sort mode default (0)

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_open_positions()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ memanggil
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ Terminal MT5
    ↓ mengembalikan daftar position_infos
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders() dengan sort_mode=0
2. Service meneruskan ke Account.opened_orders()
3. Account mengirim request gRPC ke terminal
4. Terminal mengembalikan semua posisi terbuka
5. Sugar mengonversi menjadi list Python dari position_infos
6. Mengembalikan list (mungkin kosong)

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Kapan Digunakan

**Gunakan `get_open_positions()` ketika:**

- Perlu melakukan iterasi pada semua posisi
- Memeriksa detail posisi
- Membangun filter posisi kustom
- Memantau semua trade aktif

**Jangan gunakan ketika:**

- Hanya perlu jumlah posisi (gunakan `count_open_positions()`)
- Hanya memeriksa apakah posisi ada (gunakan `has_open_position()`)
- Hanya perlu posisi tertentu (gunakan `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Daftar Semua Posisi

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ambil semua posisi
    positions = await sugar.get_open_positions()

    if not positions:
        print("Tidak ada posisi terbuka")
    else:
        print(f"Posisi terbuka: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Keuntungan: ${pos.profit:.2f}")

# Output:
# Posisi terbuka: 3
# #123456: EURUSD 0.1 lots, Keuntungan: $12.50
# #123457: GBPUSD 0.05 lots, Keuntungan: -$5.30
# #123458: USDJPY 0.2 lots, Keuntungan: $25.80
```

### Contoh 2: Hitung Statistik

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Hitung statistik
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total posisi: {len(positions)}")
        print(f"Total volume: {total_volume} lots")
        print(f"Total keuntungan: ${total_profit:.2f}")
        print(f"Menguntungkan: {profitable}, Merugi: {losing}")
```

### Contoh 3: Tutup Semua Posisi yang Menguntungkan

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Menutup #{pos.ticket} dengan keuntungan ${pos.profit:.2f}")

    print(f"Menutup {closed_count} posisi yang menguntungkan")
```

---

## Kesalahan Umum

**Kesalahan 1: Mengasumsikan daftar posisi tidak pernah kosong**
```python
# ERROR: Crash jika tidak ada posisi
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError jika kosong
```

**Solusi:** Selalu periksa apakah daftar kosong
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Tidak ada posisi terbuka")
```

**Kesalahan 2: Memodifikasi saat melakukan iterasi**
```python
# ERROR: Memodifikasi list saat melakukan iterasi
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List mungkin berubah selama iterasi
```

**Solusi:** Lakukan iterasi pada salinan atau kumpulkan ticket terlebih dahulu
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Kesalahan 3: Tidak menangani tipe posisi**
```python
# Memperlakukan semua posisi sebagai BUY
for pos in positions:
    # pos.type mungkin SELL!
    pass
```

**Solusi:** Periksa tipe posisi
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Posisi BUY: {pos.symbol}")
    else:  # SELL
        print(f"Posisi SELL: {pos.symbol}")
```

---

## Tips Pro

**Tip 1: Filter berdasarkan beberapa kriteria**
```python
positions = await sugar.get_open_positions()

# Ambil posisi EUR besar yang menguntungkan
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Ditemukan {len(eur_profitable)} posisi EUR besar yang menguntungkan")
```

**Tip 2: Kelompokkan berdasarkan simbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Kelompokkan posisi berdasarkan simbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tip 3: Urutkan berdasarkan keuntungan**

```python
positions = await sugar.get_open_positions()

# Urutkan berdasarkan keuntungan (menurun)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Performa terbaik:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Lihat Juga

- [get_position_by_ticket](get_position_by_ticket.md) - Ambil posisi tertentu
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filter berdasarkan simbol
- [count_open_positions](count_open_positions.md) - Ambil jumlah posisi
- [has_open_position](has_open_position.md) - Periksa apakah posisi ada
