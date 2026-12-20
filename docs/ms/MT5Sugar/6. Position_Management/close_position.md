# Tutup Posisi Sepenuhnya (`close_position`)

> **Kaedah Sugar:** Menutup posisi terbuka mengikut nombor ticket dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.close_position(ticket: int)`
* **Pulangan:** `True` jika berjaya ditutup, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi untuk ditutup |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `bool` | `True` jika posisi ditutup (return_code == 10009), `False` jika sebaliknya |

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menutup seluruh posisi mengikut nombor ticket
- Mencipta order pasaran bertentangan secara automatik (BUY→SELL, SELL→BUY)
- Mengembalikan status kejayaan boolean
- Mengesahkan kod pulangan daripada terminal

**Tingkah laku utama:**

- Posisi BUY ditutup dengan SELL pada harga BID
- Posisi SELL ditutup dengan BUY pada harga ASK
- Mengembalikan False jika penutupan gagal (tiada exception)
- Posisi dibuang daripada terminal apabila berjaya

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.close_position()
    ↓ membina OrderCloseRequest
MT5Service.close_order()
    ↓ memanggil
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mencipta OrderCloseRequest dengan ticket
2. Sugar memanggil Service.close_order()
3. Service menghantar ke Account.order_close()
4. Account menghantar permintaan gRPC ke terminal
5. Terminal mencipta order pasaran bertentangan untuk menutup posisi
6. Sugar menyemak return_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan True apabila berjaya, False apabila gagal

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Bila Hendak Guna

**Guna `close_position()` apabila:**

- Perlu keluar posisi sepenuhnya
- Ambil keuntungan atau potong kerugian secara manual
- Penutupan posisi kecemasan
- Pembersihan akhir sesi dagangan

**Jangan guna apabila:**

- Mahu penutupan separa (guna `close_position_partial()`)
- Mahu menutup semua posisi (guna `close_all_positions()`)
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Penutupan Posisi Asas

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisi dibuka: #{ticket}")

    # Tutup posisi
    success = await sugar.close_position(ticket)

    if success:
        print(f"Posisi #{ticket} berjaya ditutup")
    else:
        print(f"Gagal menutup posisi #{ticket}")
```

### Contoh 2: Tutup dengan Semakan Keuntungan

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.1)

    # Pantau keuntungan
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Keuntungan semasa: ${profit:.2f}")

        # Tutup jika keuntungan >= $50 atau kerugian >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Posisi ditutup pada ${profit:.2f}")
                break
            else:
                print("Penutupan gagal, mencuba semula...")

        await asyncio.sleep(5)
```

### Contoh 3: Tutup Berbilang Posisi

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka berbilang posisi
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posisi {i+1}: #{ticket}")

    # Tutup setiap posisi
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Ditutup #{ticket}")
        else:
            print(f"Gagal #{ticket}")
```

---

## Perangkap Biasa

**Perangkap 1: Tidak menyemak nilai pulangan**
```python
# BURUK: Menganggap penutupan sentiasa berjaya
await sugar.close_position(ticket)
# Posisi mungkin masih terbuka jika penutupan gagal!
```

**Penyelesaian:** Sentiasa semak nilai pulangan
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Posisi {ticket} gagal ditutup")
    # Kendalikan kegagalan (cuba semula, amaran, dll.)
```

**Perangkap 2: Cuba menutup posisi yang sudah ditutup**
```python
# Tutup posisi
await sugar.close_position(ticket)

# ERROR: Cuba menutup semula
await sugar.close_position(ticket)  # Mengembalikan False
```

**Penyelesaian:** Jejak posisi yang telah ditutup
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Kemudian: semak sebelum menutup
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Perangkap 3: Mengabaikan keadaan pasaran**
```python
# Pasaran tutup pada hujung minggu
success = await sugar.close_position(ticket)  # Mengembalikan False
```

**Penyelesaian:** Semak waktu pasaran atau kendalikan dengan baik
```python
success = await sugar.close_position(ticket)

if not success:
    # Mungkin pasaran tutup, masalah sambungan, dll.
    print("Penutupan gagal - semak status pasaran")
```

---

## Petua Pro

**Petua 1: Guna dengan try-except untuk keteguhan**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Posisi ditutup")
    else:
        print("Penutupan mengembalikan False")

except Exception as e:
    print(f"Exception semasa penutupan: {e}")
```

**Petua 2: Gabungkan dengan semakan keuntungan posisi**
```python
# Dapatkan keuntungan akhir sebelum menutup
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Ditutup dengan keuntungan: ${profit:.2f}")
```

**Petua 3: Tutup posisi mengikut nombor magic**
```python
# Dapatkan semua posisi
positions_data = await sugar._service.get_opened_orders()

# Tutup hanya posisi dengan magic tertentu
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Ditutup magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Lihat Juga

- [close_all_positions](close_all_positions.md) - Tutup semua posisi terbuka
- [close_position_partial](close_position_partial.md) - Tutup posisi secara separa
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka posisi BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Buka posisi SELL
