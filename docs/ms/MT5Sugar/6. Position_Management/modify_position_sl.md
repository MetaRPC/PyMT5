# Ubah Suai Stop Loss Posisi Sahaja (`modify_position_sl`)

> **Kaedah Sugar:** Kaedah mudah untuk mengubah suai Stop Loss sahaja bagi sesuatu posisi.

**Maklumat API:**

* **Kaedah:** `sugar.modify_position_sl(ticket, sl)`
* **Pulangan:** `True` jika berjaya diubah suai, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi |
| `sl` | `float` | Ya | - | Harga Stop Loss baharu |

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

- Mengubah suai harga Stop Loss sahaja
- Mengekalkan Take Profit tidak berubah
- Pembalut mudah di sekeliling `modify_position_sltp()`
- Sintaks lebih kemas untuk pengubahsuaian SL sahaja

**Tingkah laku utama:**

- Take Profit kekal tidak berubah
- Mesti mematuhi tahap stop minimum broker
- SL mesti sah untuk arah posisi
- Secara dalaman memanggil `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.modify_position_sl()
    ↓ memanggil
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ membina OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar memanggil modify_position_sltp() dengan parameter sl dan tp=None
2. Lihat [modify_position_sltp](modify_position_sltp.md) untuk rantaian penuh
3. Nilai Take Profit dikekalkan daripada posisi semasa

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Panggilan dalaman: `src/pymt5/mt5_sugar.py:1196`

---

## Bila Hendak Guna

**Guna `modify_position_sl()` apabila:**

- Hanya perlu menukar Stop Loss
- Melaksanakan trailing stop
- Memindahkan SL ke breakeven
- Take Profit sepatutnya kekal tidak berubah

**Jangan guna apabila:**

- Perlu mengubah suai kedua-dua SL dan TP (guna `modify_position_sltp()`)
- Hanya mahu mengubah suai TP (guna `modify_position_tp()`)

---

## 🔗 Contoh

### Contoh 1: Pindahkan SL ke Breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi pada 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Tunggu keuntungan 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Pindahkan SL ke breakeven (TP kekal pada sasaran asal)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL dipindahkan ke breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Contoh 2: Ketatkan Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka dengan SL 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL awal: {initial_sl}")

    # Selepas beberapa ketika, ketatkan kepada 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL diketatkan kepada: {new_sl}")

```

### Contoh 3: Trailing Stop Mudah

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL awal
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Jejak stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Hanya naikkan SL
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL dijejak ke: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Perangkap Biasa

**Perangkap 1: Lupa TP kekal tidak berubah**
```python
# Jika posisi ada TP pada 1.0950, ia kekal pada 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP masih 1.0950, tidak dibuang
```

**Penyelesaian:** Untuk mengubah suai TP juga, guna modify_position_sltp()
```python
# Ubah suai kedua-dua
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Perangkap 2: Arah SL salah**
```python
# Posisi BUY pada 1.0850
ticket = await sugar.buy_market()

# ERROR: SL melebihi harga kemasukan
await sugar.modify_position_sl(ticket, sl=1.0900)  # Arah salah
```

**Penyelesaian:** Ingat BUY: SL di bawah kemasukan
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Betul
```

**Perangkap 3: Tidak menyemak nilai pulangan**
```python
# Pengubahsuaian mungkin gagal (had broker, dll.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL mungkin tidak berubah jika ia gagal
```

**Penyelesaian:** Semak nilai pulangan
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Pengubahsuaian SL gagal")
```

---

## Petua Pro

**Petua 1: Buang SL dengan menetapkan kepada 0**
```python
# Buang Stop Loss (kekalkan TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Petua 2: Ubah suai SL secara berkelompok untuk semua posisi**
```python
# Pindahkan semua posisi ke breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Pindahkan SL ke harga kemasukan
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posisi #{pos.ticket} dipindahkan ke breakeven")
```

**Petua 3: Pengetatan SL secara berperingkat**
```python
# Ketatkan SL secara beransur apabila harga bergerak
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Semakin ketat

for new_sl in stops:
    # Tunggu harga mewajarkan SL lebih ketat
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL diketatkan kepada {new_sl}")
```

---

## 📚 Lihat Juga

- [modify_position_tp](modify_position_tp.md) - Ubah suai Take Profit sahaja
- [modify_position_sltp](modify_position_sltp.md) - Ubah suai kedua-dua SL dan TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi
