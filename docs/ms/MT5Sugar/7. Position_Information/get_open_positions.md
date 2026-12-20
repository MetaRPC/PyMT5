# Dapatkan Semua Posisi Terbuka (`get_open_positions`)

> **Kaedah Sugar:** Mengembalikan senarai semua posisi yang sedang terbuka.

**Maklumat API:**

* **Kaedah:** `sugar.get_open_positions()`
* **Pulangan:** Senarai objek posisi
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_open_positions(self)
```

---

## 🔽 Parameter Input

Tiada

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `list[PositionInfo]` | Senarai semua posisi terbuka (senarai kosong jika tiada) |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil semua posisi yang sedang terbuka daripada terminal
- Mengembalikan sebagai senarai Python
- Setiap posisi mengandungi maklumat penuh (ticket, simbol, volume, keuntungan, dll.)
- Mengembalikan senarai kosong jika tiada posisi terbuka

**Tingkah laku utama:**

- Mengembalikan objek posisi sebenar (bukan ringkasan)
- Senarai mungkin kosong (tiada posisi)
- Setiap posisi mempunyai: ticket, symbol, type, volume, price_open, profit, sl, tp, dll.
- Diisih mengikut mod isihan lalai (0)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_open_positions()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ memanggil
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ Terminal MT5
    ↓ mengembalikan senarai position_infos
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders() dengan sort_mode=0
2. Service menghantar ke Account.opened_orders()
3. Account menghantar permintaan gRPC ke terminal
4. Terminal mengembalikan semua posisi terbuka
5. Sugar menukar kepada senarai Python daripada position_infos
6. Mengembalikan senarai (mungkin kosong)

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Bila Hendak Guna

**Guna `get_open_positions()` apabila:**

- Perlu mengulang semua posisi
- Menyemak butiran posisi
- Membina penapis posisi tersuai
- Memantau semua dagangan aktif

**Jangan guna apabila:**

- Hanya perlu kiraan posisi (guna `count_open_positions()`)
- Hanya menyemak sama ada posisi wujud (guna `has_open_position()`)
- Hanya perlu posisi tertentu (guna `get_position_by_ticket()`)

---

## 🔗 Contoh

### Contoh 1: Senaraikan Semua Posisi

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

    # Dapatkan semua posisi
    positions = await sugar.get_open_positions()

    if not positions:
        print("Tiada posisi terbuka")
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

### Contoh 2: Kira Statistik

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
        # Kira statistik
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Jumlah posisi: {len(positions)}")
        print(f"Jumlah volume: {total_volume} lots")
        print(f"Jumlah keuntungan: ${total_profit:.2f}")
        print(f"Menguntungkan: {profitable}, Rugi: {losing}")
```

### Contoh 3: Tutup Semua Posisi Menguntungkan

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
                print(f"Ditutup #{pos.ticket} dengan keuntungan ${pos.profit:.2f}")

    print(f"Menutup {closed_count} posisi menguntungkan")
```

---

## Perangkap Biasa

**Perangkap 1: Menganggap senarai posisi tidak pernah kosong**
```python
# ERROR: Terhempas jika tiada posisi
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError jika kosong
```

**Penyelesaian:** Sentiasa semak sama ada senarai kosong
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Tiada posisi terbuka")
```

**Perangkap 2: Mengubah suai semasa mengulang**
```python
# ERROR: Mengubah suai senarai semasa mengulang
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Senarai mungkin berubah semasa iterasi
```

**Penyelesaian:** Ulang atas salinan atau kumpul ticket dahulu
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Perangkap 3: Tidak mengendalikan jenis posisi**
```python
# Menganggap semua posisi sebagai BUY
for pos in positions:
    # pos.type mungkin SELL!
    pass
```

**Penyelesaian:** Semak jenis posisi
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Posisi BUY: {pos.symbol}")
    else:  # SELL
        print(f"Posisi SELL: {pos.symbol}")
```

---

## Petua Pro

**Petua 1: Tapis mengikut pelbagai kriteria**
```python
positions = await sugar.get_open_positions()

# Dapatkan posisi EUR besar yang menguntungkan
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Dijumpai {len(eur_profitable)} posisi EUR besar yang menguntungkan")
```

**Petua 2: Kumpulkan mengikut simbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Kumpulkan posisi mengikut simbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Petua 3: Isih mengikut keuntungan**

```python
positions = await sugar.get_open_positions()

# Isih mengikut keuntungan (menurun)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Prestasi terbaik:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Lihat Juga

- [get_position_by_ticket](get_position_by_ticket.md) - Dapatkan posisi tertentu
- [get_positions_by_symbol](get_positions_by_symbol.md) - Tapis mengikut simbol
- [count_open_positions](count_open_positions.md) - Dapatkan kiraan posisi
- [has_open_position](has_open_position.md) - Semak sama ada posisi wujud
