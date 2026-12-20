# Tutup Posisi Secara Separa (`close_position_partial`)

> **Kaedah Sugar:** Menutup sebahagian posisi mengikut volume yang dinyatakan.

**Maklumat API:**

* **Kaedah:** `sugar.close_position_partial(ticket, volume)`
* **Pulangan:** `True` jika penutupan separa berjaya, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi |
| `volume` | `float` | Ya | - | Volume untuk ditutup (mesti kurang daripada volume posisi) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `bool` | `True` jika penutupan separa berjaya (return_code == 10009), `False` jika sebaliknya |

**Membangkitkan:**

- `ValueError` jika posisi tidak dijumpai
- `ValueError` jika volume >= volume posisi

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Menutup volume yang dinyatakan bagi posisi terbuka
- Volume berbaki kekal sebagai posisi asal
- Mencipta order pasaran bertentangan untuk volume yang dinyatakan
- Ticket posisi asal kekal dengan volume yang dikurangkan

**Tingkah laku utama:**

- Volume mesti kurang daripada volume posisi
- Posisi BUY: ditutup dengan SELL pada harga BID
- Posisi SELL: ditutup dengan BUY pada harga ASK
- Posisi berbaki mengekalkan nombor ticket yang sama
- Menggunakan slippage lalai 10 points

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.close_position_partial()
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ mengesahkan volume < position.volume
    ↓ menentukan jenis order bertentangan
    ↓ mengambil harga semasa
MT5Service.get_symbol_tick()
    ↓ membina OrderSendRequest (arah bertentangan)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mengambil semua posisi untuk mencari ticket yang sepadan
2. Membangkitkan ValueError jika posisi tidak dijumpai
3. Mengesahkan volume < position.volume (membangkitkan jika >=)
4. Menentukan jenis order bertentangan (BUY→SELL, SELL→BUY)
5. Mengambil harga tick semasa (BID untuk SELL, ASK untuk BUY)
6. Mencipta OrderSendRequest dengan operasi bertentangan dan volume separa
7. Menghantar order melalui Service.place_order()
8. Mengembalikan True jika returned_code == 10009

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `close_position_partial()` apabila:**

- Mengambil keuntungan separa pada sasaran
- Keluar daripada posisi secara beransur-ansur
- Mengurangkan pendedahan sambil mengekalkan posisi terbuka
- Melaksanakan strategi keluar berperingkat

**Jangan guna apabila:**

- Mahu menutup seluruh posisi (guna `close_position()`)
- Volume sama atau melebihi volume posisi
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Ambil Separuh Keuntungan

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posisi dibuka: #{ticket}, 0.10 lots")

    # Tunggu keuntungan (dipermudahkan)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Tutup separuh posisi
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Ditutup 0.05 lots, 0.05 lots berbaki")
    else:
        print("Penutupan separa gagal")

```

### Contoh 2: Strategi Keluar Berperingkat

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posisi: #{ticket}, 0.30 lots pada {entry_price}")

    # Keluar dalam 3 peringkat
    targets = [
        (entry_price + 0.0030, 0.10, "Sasaran 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Sasaran 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Sasaran 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Tunggu harga mencapai sasaran
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Ditutup {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Semua sasaran dicapai, posisi ditutup sepenuhnya")

```

### Contoh 3: Pengurangan Risiko pada Keuntungan

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Tutup 75% apabila untung 50 pips, biar 25% berjalan
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Tutup 0.15 lots (75%), kekalkan 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Ditutup 75%, membiarkan 25% berjalan dengan trailing stop")

                # Pindahkan 0.05 lots berbaki ke breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Perangkap Biasa

**Perangkap 1: Volume terlalu besar**
```python
# Posisi mempunyai 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERROR: Tidak boleh tutup 0.10 atau lebih
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Penyelesaian:** Sentiasa tutup kurang daripada volume posisi
```python
# Tutup sebahagian, bukan semua
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Perangkap 2: Tidak menjejak volume berbaki**
```python
# Buka 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Tutup 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: Tidak boleh tutup 0.06 (hanya 0.05 berbaki)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Penyelesaian:** Jejak atau semak volume berbaki
```python
# Semak volume posisi sebelum menutup
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume berbaki: {remaining}")

        # Tutup hanya apa yang berbaki
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Perangkap 3: Berbilang penutupan separa tidak mengemas kini volume**
```python
# Buka 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Tutup secara berperingkat
await sugar.close_position_partial(ticket, 0.10)  # 0.20 berbaki
await sugar.close_position_partial(ticket, 0.10)  # 0.10 berbaki
await sugar.close_position_partial(ticket, 0.10)  # 0.00 berbaki

# ERROR: Posisi ditutup sepenuhnya, ticket tidak sah untuk separa seterusnya
await sugar.close_position_partial(ticket, 0.05)
```

**Penyelesaian:** Semak sama ada posisi masih wujud
```python
# Selepas setiap penutupan separa, sahkan posisi wujud
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Semak sama ada posisi masih wujud
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Posisi ditutup sepenuhnya")
```

---

## Petua Pro

**Petua 1: Keluar secara beransur dengan peratusan**
```python
# Dapatkan volume posisi semasa
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Tutup 50% posisi
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Ditutup 50%: {close_volume} lots")
```

**Petua 2: Gabungkan dengan pelarasan SL**
```python
# Tutup separa dan pindahkan SL ke breakeven
entry_price = 1.0850

# Tutup 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Pindahkan SL ke breakeven untuk yang berbaki
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Petua 3: Strategi keluar piramid**
```python
# Keluar secara piramid (jumlah lebih besar dahulu)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Tutup separuh
    (0.10, "33%"),  # Tutup satu pertiga daripada baki
    (0.05, "17%")   # Biar jumlah kecil berjalan
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Ditutup {label}: {volume} lots")

    await asyncio.sleep(60)  # Tunggu antara setiap keluar
```

---

## 📚 Lihat Juga

- [close_position](close_position.md) - Tutup seluruh posisi
- [close_all_positions](close_all_positions.md) - Tutup semua posisi
- [modify_position_sltp](modify_position_sltp.md) - Ubah suai SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Buka posisi BUY
