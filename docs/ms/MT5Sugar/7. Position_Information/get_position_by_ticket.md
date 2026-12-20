# Dapatkan Posisi Mengikut Ticket (`get_position_by_ticket`)

> **Kaedah Sugar:** Mengembalikan posisi tertentu mengikut nombor ticket.

**Maklumat API:**

* **Kaedah:** `sugar.get_position_by_ticket(ticket)`
* **Pulangan:** Objek posisi atau `None` jika tidak dijumpai
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi untuk dicari |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `PositionInfo \| None` | Objek posisi jika dijumpai, `None` jika tidak dijumpai |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mencari posisi dengan nombor ticket tertentu
- Mengembalikan maklumat posisi penuh jika dijumpai
- Mengembalikan `None` jika posisi tidak dijumpai
- Mencari melalui semua posisi terbuka

**Tingkah laku utama:**

- Mengembalikan None (bukan exception) jika tidak dijumpai
- Hanya mencari posisi terbuka (bukan yang ditutup)
- Mengembalikan padanan pertama (ticket adalah unik)
- Objek posisi penuh dengan semua medan

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_position_by_ticket()
    ↓ memanggil
MT5Service.get_opened_orders(sort_mode=0)
    ↓ mengulang position_infos
    ↓ memadankan ticket
    ↓ mengembalikan posisi atau None
```

**Rantaian panggilan:**

1. Sugar memanggil Service.get_opened_orders()
2. Sugar mengulang senarai position_infos
3. Membandingkan setiap pos.ticket dengan ticket sasaran
4. Mengembalikan objek posisi apabila padan
5. Mengembalikan None jika tiada padanan dijumpai

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Bila Hendak Guna

**Guna `get_position_by_ticket()` apabila:**

- Perlu butiran posisi tertentu
- Ada nombor ticket daripada operasi sebelumnya
- Menyemak sama ada posisi tertentu masih terbuka
- Memantau dagangan tertentu

**Jangan guna apabila:**

- Perlu semua posisi (guna `get_open_positions()`)
- Hanya menyemak kewujudan (guna `has_open_position()`)
- Perlu posisi mengikut simbol (guna `get_positions_by_symbol()`)

---

## 🔗 Contoh

### Contoh 1: Semak Status Posisi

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
    print(f"Posisi dibuka #{ticket}")

    # Kemudian: dapatkan butiran posisi
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Posisi dijumpai:")
        print(f"  Simbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Keuntungan: ${position.profit:.2f}")
    else:
        print(f"Posisi #{ticket} tidak dijumpai (sudah ditutup?)")
```

### Contoh 2: Pantau Posisi Sehingga Sasaran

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

    print(f"Memantau posisi #{ticket} sehingga keuntungan ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Posisi ditutup (SL/TP tercapai atau ditutup secara manual)")
            break

        print(f"Keuntungan semasa: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Sasaran dicapai, menutup posisi")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Contoh 3: Sahkan Berbilang Posisi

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

    # Kemudian: sahkan semua masih terbuka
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

## Perangkap Biasa

**Perangkap 1: Tidak menyemak None**
```python
# ERROR: Terhempas jika posisi ditutup
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError jika None
```

**Penyelesaian:** Sentiasa semak None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Posisi tidak dijumpai")
```

**Perangkap 2: Menggunakan ticket yang salah**
```python
# Ticket daripada penempatan order (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: Ticket pending order != ticket posisi
position = await sugar.get_position_by_ticket(order_ticket)
# Mengembalikan None sehingga order dipenuhi
```

**Penyelesaian:** Bezakan antara ticket order dan ticket posisi
```python
# Apabila limit order dipenuhi, ia menjadi posisi dengan ticket SAMA
order_ticket = await sugar.buy_limit(price=1.0840)

# Tunggu order dipenuhi...
# Kemudian ia menjadi posisi
position = await sugar.get_position_by_ticket(order_ticket)
```

**Perangkap 3: Panggilan berulang dalam gelung ketat**
```python
# Tidak cekap: mengambil semua posisi berulang kali
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Mengambil SEMUA posisi setiap iterasi
    await asyncio.sleep(0.1)  # 10 kali sesaat!
```

**Penyelesaian:** Guna selang tinjauan yang munasabah
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Sekali setiap 5 saat
```

---

## Petua Pro

**Petua 1: Simpan cache data posisi**

```python
# Elakkan carian berulang
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Guna data cache untuk berbilang operasi
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Petua 2: Jejak posisi merentasi operasi**
```python
# Buka dan jejak posisi
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Selepas beberapa ketika
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Bergerak {pips_moved:.1f} pips dari kemasukan")
```

**Petua 3: Semak berbilang ticket secara berkelompok**

```python
async def check_tickets(sugar, tickets):
    """Semak berbilang ticket dengan cekap."""
    # Dapatkan semua posisi sekali
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Tapis dalam memori
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Penggunaan
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Dijumpai {len(positions)} daripada {len(tickets)} posisi")
```

---

## 📚 Lihat Juga

- [get_open_positions](get_open_positions.md) - Dapatkan semua posisi
- [get_positions_by_symbol](get_positions_by_symbol.md) - Tapis mengikut simbol
- [has_open_position](has_open_position.md) - Semak sama ada posisi wujud
- [close_position](../6.%20Position_Management/close_position.md) - Tutup posisi
