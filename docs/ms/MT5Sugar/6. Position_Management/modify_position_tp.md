# Ubah Suai Take Profit Posisi Sahaja (`modify_position_tp`)

> **Kaedah Sugar:** Kaedah mudah untuk mengubah suai Take Profit sahaja bagi sesuatu posisi.

**Maklumat API:**

* **Kaedah:** `sugar.modify_position_tp(ticket, tp)`
* **Pulangan:** `True` jika berjaya diubah suai, `False` jika sebaliknya
* **Lapisan:** HIGH (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Keterangan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ya | - | Nombor ticket posisi |
| `tp` | `float` | Ya | - | Harga Take Profit baharu |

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

- Mengubah suai harga Take Profit sahaja
- Mengekalkan Stop Loss tidak berubah
- Pembalut mudah di sekeliling `modify_position_sltp()`
- Sintaks lebih kemas untuk pengubahsuaian TP sahaja

**Tingkah laku utama:**

- Stop Loss kekal tidak berubah
- Mesti mematuhi tahap stop minimum broker
- TP mesti sah untuk arah posisi
- Secara dalaman memanggil `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.modify_position_tp()
    ↓ memanggil
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ mengambil posisi
MT5Service.get_opened_orders()
    ↓ membina OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar memanggil modify_position_sltp() dengan parameter tp dan sl=None
2. Lihat [modify_position_sltp](modify_position_sltp.md) untuk rantaian penuh
3. Nilai Stop Loss dikekalkan daripada posisi semasa

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Panggilan dalaman: `src/pymt5/mt5_sugar.py:1196`

---

## Bila Hendak Guna

**Guna `modify_position_tp()` apabila:**

- Hanya perlu menukar Take Profit
- Memanjangkan sasaran keuntungan
- Menambah TP pada posisi tanpa TP
- Stop Loss sepatutnya kekal tidak berubah

**Jangan guna apabila:**

- Perlu mengubah suai kedua-dua SL dan TP (guna `modify_position_sltp()`)
- Hanya mahu mengubah suai SL (guna `modify_position_sl()`)

---

## 🔗 Contoh

### Contoh 1: Tambah TP pada Posisi

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi tanpa TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Tiada TP pada mulanya
    )

    print(f"Posisi dibuka: #{ticket} dengan SL sahaja")

    # Kemudian, tambah Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP ditambah pada {tp_price}")

```

### Contoh 2: Panjangkan Sasaran Keuntungan

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka dengan TP konservatif
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # R/R konservatif 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP awal: {initial_tp} (50 pips)")

    # Jika trend berterusan, panjangkan TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Panjangkan TP kepada 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP dipanjangkan kepada {new_tp} (100 pips)")

```

### Contoh 3: TP Dinamik Berdasarkan Kemeruapan

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Kira TP berdasarkan pergerakan harga terkini (dipermudahkan)
    # Dalam senario sebenar, guna ATR atau ukuran kemeruapan lain
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Tetapkan TP kepada 3x Spread semasa
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dinamik ditetapkan pada {tp_price}")
        print(f"Jarak TP: {tp_distance:.5f}")

```

---

## Perangkap Biasa

**Perangkap 1: Lupa SL kekal tidak berubah**
```python
# Jika posisi ada SL pada 1.0800, ia kekal pada 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL masih 1.0800, tidak dibuang
```

**Penyelesaian:** Untuk mengubah suai SL juga, guna modify_position_sltp()
```python
# Ubah suai kedua-dua
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Perangkap 2: Arah TP salah**
```python
# Posisi BUY pada 1.0850
ticket = await sugar.buy_market()

# ERROR: TP di bawah harga kemasukan
await sugar.modify_position_tp(ticket, tp=1.0800)  # Arah salah
```

**Penyelesaian:** Ingat BUY: TP di atas kemasukan
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Betul
```

**Perangkap 3: Menetapkan TP terlalu dekat**
```python
# Broker memerlukan jarak minimum
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP hanya 2 pips jauh (minimum broker ialah 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Mengembalikan False
```

**Penyelesaian:** Patuhi tahap stop minimum broker
```python
bid = await sugar.get_bid()

# Guna sekurang-kurangnya minimum broker (cth., 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Petua Pro

**Petua 1: Buang TP dengan menetapkan kepada 0**
```python
# Buang Take Profit (kekalkan SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Petua 2: Skalakan TP berdasarkan saiz posisi**
```python
# Posisi lebih besar = TP lebih dekat (risiko kurang)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Posisi besar: TP konservatif (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Posisi kecil: TP agresif (100 pips)
        tp = pos.price_open + 0.0100

    # Untuk posisi BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Petua 3: Pelarasan TP secara progresif**
```python
# Panjangkan TP apabila posisi bergerak dalam keuntungan
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Sasaran progresif

for new_tp in tps:
    # Tunggu harga bergerak lebih dekat ke TP semasa
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP dipanjangkan kepada {new_tp}")
```

---

## 📚 Lihat Juga

- [modify_position_sl](modify_position_sl.md) - Ubah suai Stop Loss sahaja
- [modify_position_sltp](modify_position_sltp.md) - Ubah suai kedua-dua SL dan TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka dengan SL/TP
- [close_position](close_position.md) - Tutup posisi
