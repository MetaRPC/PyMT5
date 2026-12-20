# Ambil Posisi berdasarkan Ticket (`get_position_by_ticket`)

> **Method Sugar:** Mengembalikan posisi tertentu berdasarkan nomor ticket.

**Informasi API:**

* **Method:** `sugar.get_position_by_ticket(ticket)`
* **Mengembalikan:** Objek posisi atau `None` jika tidak ditemukan
* **Layer:** HIGH (MT5Sugar)

---

## Signature Method

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nomor ticket posisi yang akan dicari |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `PositionInfo \| None` | Objek posisi jika ditemukan, `None` jika tidak ditemukan |

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mencari posisi dengan nomor ticket tertentu
- Mengembalikan informasi posisi lengkap jika ditemukan
- Mengembalikan `None` jika posisi tidak ditemukan
- Mencari di semua posisi terbuka

**Perilaku utama:**

- Mengembalikan None (bukan exception) jika tidak ditemukan
- Hanya mencari posisi terbuka (bukan yang tertutup)
- Mengembalikan kecocokan pertama (ticket bersifat unik)
- Objek posisi lengkap dengan semua field

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_position_by_ticket()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ melakukan iterasi position_infos
    ↓ mencocokkan ticket
    ↓ mengembalikan posisi atau None
```

**Rantai pemanggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar melakukan iterasi pada daftar position_infos
3. Membandingkan setiap pos.ticket dengan ticket target
4. Mengembalikan objek posisi saat cocok
5. Mengembalikan None jika tidak ada yang cocok

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kapan Digunakan

**Gunakan `get_position_by_ticket()` ketika:**

- Perlu detail posisi tertentu
- Memiliki nomor ticket dari operasi sebelumnya
- Memeriksa apakah posisi tertentu masih terbuka
- Memantau trade tertentu

**Jangan gunakan ketika:**

- Perlu semua posisi (gunakan `get_open_positions()`)
- Hanya memeriksa keberadaan (gunakan `has_open_position()`)
- Perlu posisi berdasarkan simbol (gunakan `get_positions_by_symbol()`)

---

## 🔗 Contoh

### Contoh 1: Periksa Status Posisi

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisi #{ticket} dibuka")

    # Nanti: ambil detail posisi
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Posisi ditemukan:")
        print(f"  Simbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Keuntungan: ${position.profit:.2f}")
    else:
        print(f"Posisi #{ticket} tidak ditemukan (sudah ditutup?)")
```

### Contoh 2: Pantau Posisi Hingga Target

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Memantau posisi #{ticket} hingga keuntungan ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Posisi ditutup (SL/TP tersentuh atau ditutup manual)")
            break

        print(f"Keuntungan saat ini: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target tercapai, menutup posisi")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Contoh 3: Verifikasi Beberapa Posisi

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Buka beberapa posisi
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Nanti: verifikasi semua masih terbuka
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Masih terbuka: {len(still_open)}")
    print(f"Ditutup: {len(closed)}")
```

---

## Kesalahan Umum

**Kesalahan 1: Tidak memeriksa None**
```python
# ERROR: Crash jika posisi ditutup
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError jika None
```

**Solusi:** Selalu periksa None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Posisi tidak ditemukan")
```

**Kesalahan 2: Menggunakan ticket yang salah**
```python
# Ticket dari penempatan order (order tertunda)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: Ticket order tertunda != ticket posisi
position = await sugar.get_position_by_ticket(order_ticket)
# Mengembalikan None hingga order terisi
```

**Solusi:** Bedakan antara ticket order dan ticket posisi
```python
# Ketika order limit terisi, menjadi posisi dengan ticket yang SAMA
order_ticket = await sugar.buy_limit(price=1.0840)

# Tunggu order terisi...
# Lalu menjadi posisi
position = await sugar.get_position_by_ticket(order_ticket)
```

**Kesalahan 3: Panggilan berulang dalam loop ketat**
```python
# Tidak efisien: mengambil semua posisi berulang kali
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Mengambil SEMUA posisi setiap iterasi
    await asyncio.sleep(0.1)  # 10 kali per detik!
```

**Solusi:** Gunakan interval polling yang wajar
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Sekali setiap 5 detik
```

---

## Tips Pro

**Tip 1: Simpan data posisi di cache**

```python
# Hindari pencarian berulang
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Gunakan data dari cache untuk beberapa operasi
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tip 2: Lacak posisi di seluruh operasi**
```python
# Buka dan lacak posisi
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Setelah beberapa waktu
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Bergerak {pips_moved:.1f} pips dari entry")
```

**Tip 3: Periksa beberapa ticket secara batch**

```python
async def check_tickets(sugar, tickets):
    """Periksa beberapa ticket secara efisien."""
    # Ambil semua posisi sekali
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filter di memori
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Penggunaan
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Ditemukan {len(positions)} dari {len(tickets)} posisi")
```

---

## 📚 Lihat Juga

- [get_open_positions](get_open_positions.md) - Ambil semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filter berdasarkan simbol
- [has_open_position](has_open_position.md) - Periksa apakah posisi ada
- [close_position](../6.%20Position_Management/close_position.md) - Tutup posisi
