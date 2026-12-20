# Ubah Suai SL/TP Posisi (`modify_position_sltp`)

> **Kaedah Sugar:** Mengubah suai Stop Loss dan/atau Take Profit bagi posisi terbuka.

**Maklumat API:**

* **Kaedah:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Pulangan:** `True` jika berjaya diubah suai, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi |
| `sl` | `Optional[float]` | Tidak | `None` | Harga Stop Loss baharu (None untuk kekalkan semasa) |
| `tp` | `Optional[float]` | Tidak | `None` | Harga Take Profit baharu (None untuk kekalkan semasa) |

---

## Nilai Pulangan

| Jenis | Keterangan |
|------|-------------|
| `bool` | `True` jika pengubahsuaian berjaya (return_code == 10009), `False` jika sebaliknya |

**Membangkitkan:**
- `ValueError` jika posisi dengan ticket yang diberikan tidak dijumpai

---

## 🏛️ Intipati

**Apa yang dilakukannya:**

- Mengambil posisi semasa mengikut ticket
- Mengubah suai Stop Loss dan/atau Take Profit
- Mengekalkan nilai yang tidak diubah suai
- Mengesahkan pengubahsuaian dengan terminal

**Tingkah laku utama:**

- Hantar `None` untuk kekalkan SL atau TP semasa tidak berubah
- Mesti mematuhi tahap stop minimum broker
- SL/TP mesti sah untuk arah posisi
- Mengembalikan False jika pengubahsuaian gagal

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.modify_position_sltp()
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ mencari posisi, mengekalkan SL/TP semasa
    ↓ membina OrderModifyRequest
MT5Service.modify_order()
    ↓ memanggil
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mengambil semua posisi melalui Service.get_opened_orders()
2. Sugar mencari posisi dengan ticket yang sepadan
3. Jika tidak dijumpai, membangkitkan ValueError
4. Sugar mengekalkan SL/TP semasa jika nilai baharu adalah None
5. Sugar mencipta OrderModifyRequest dengan ticket dan SL/TP baharu
6. Sugar memanggil Service.modify_order()
7. Service menghantar ke Account.order_modify()
8. Mengembalikan True jika returned_code == 10009, False jika sebaliknya

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Bila Hendak Guna

**Guna `modify_position_sltp()` apabila:**

- Melaraskan Stop Loss selepas posisi bergerak dalam keuntungan
- Menetapkan Take Profit selepas membuka posisi
- Melaksanakan strategi trailing stop
- Pelarasan pengurusan risiko

**Jangan guna apabila:**

- Mahu mengubah suai SL sahaja (guna `modify_position_sl()` untuk kejelasan)
- Mahu mengubah suai TP sahaja (guna `modify_position_tp()` untuk kejelasan)
- Posisi sudah ditutup

---

## 🔗 Contoh

### Contoh 1: Tambah SL/TP pada Posisi Sedia Ada

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi tanpa SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisi dibuka: #{ticket}")

    # Tambah SL/TP selepas membuka
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss pada 1.0800
        tp=1.0950   # Take Profit pada 1.0950
    )

    if success:
        print("SL/TP berjaya ditambah")
    else:
        print("Gagal menambah SL/TP")

```

### Contoh 2: Pindahkan Stop Loss ke Breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY pada 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL awal 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Pantau posisi
    while True:
        current_price = await sugar.get_bid()

        # Pindahkan SL ke breakeven apabila untung 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Pindahkan SL ke kemasukan (breakeven)
                tp=None          # Kekalkan TP tidak berubah
            )

            if success:
                print("Stop Loss dipindahkan ke breakeven")
                break

        await asyncio.sleep(5)

```

### Contoh 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL awal 50 pips

    # Tetapkan SL awal
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Jejak stop
    while True:
        current_price = await sugar.get_bid()

        # Kemas kini harga terbaik
        if current_price > best_price:
            best_price = current_price

            # Kira SL baharu
            new_sl = best_price - trailing_distance

            # Hanya naikkan SL, tidak pernah turun
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL dijejak ke {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Perangkap Biasa

**Perangkap 1: Arah SL/TP salah**
```python
# Posisi BUY dibuka pada 1.0850
ticket = await sugar.buy_market()

# ERROR: SL melebihi kemasukan, TP di bawah kemasukan (terbalik!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # SALAH: SL melebihi kemasukan
    tp=1.0800   # SALAH: TP di bawah kemasukan
)
# Pengubahsuaian berkemungkinan gagal
```

**Penyelesaian:** Ingat BUY: SL di bawah, TP di atas
```python
# Posisi BUY pada 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Betul: SL di bawah kemasukan
    tp=1.0950   # Betul: TP di atas kemasukan
)
```

**Perangkap 2: Tidak mengendalikan posisi tidak dijumpai**
```python
# Posisi sudah ditutup atau ticket tidak sah
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Penyelesaian:** Semak posisi wujud terlebih dahulu
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Posisi {ticket} tidak dijumpai")
```

**Perangkap 3: SL/TP terlalu dekat dengan harga semasa**
```python
# Broker memerlukan tahap stop minimum 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL hanya 2 pips jauh (minimum broker ialah 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Terlalu dekat!
)
# Mengembalikan False
```

**Penyelesaian:** Patuhi tahap stop minimum broker
```python
bid = await sugar.get_bid()

# Guna sekurang-kurangnya minimum broker (cth., 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips jauh
)
```

---

## Petua Pro

**Petua 1: Ubah suai hanya apa yang anda perlukan**
```python
# Hanya ubah suai SL, kekalkan TP tidak berubah
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Hanya ubah suai TP, kekalkan SL tidak berubah
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Ubah suai kedua-dua
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Petua 2: Buang SL/TP dengan menetapkan kepada 0**
```python
# Buang Stop Loss dan Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Petua 3: Ubah suai berbilang posisi secara berkelompok**
```python
# Ubah suai SL untuk semua posisi
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Pindahkan SL ke breakeven untuk semua posisi yang menguntungkan
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Harga kemasukan
            tp=None
        )
        print(f"Posisi #{pos.ticket} dipindahkan ke breakeven")
```

---

## 📚 Lihat Juga

- [modify_position_sl](modify_position_sl.md) - Ubah suai Stop Loss sahaja
- [modify_position_tp](modify_position_tp.md) - Ubah suai Take Profit sahaja
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi sepenuhnya
