# Membuka Posisi SELL di Market (`sell_market`)

> **Metode Sugar:** Membuka posisi SELL pada harga pasar saat ini dalam satu panggilan.

**Informasi API:**

* **Metode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Mengembalikan:** Nomor ticket posisi (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol trading (menggunakan default jika tidak ditentukan) |
| `volume` | `float` | Tidak | `0.01` | Volume posisi dalam lots |
| `comment` | `str` | Tidak | `""` | Komentar order (terlihat di terminal) |
| `magic` | `int` | Tidak | `0` | Magic number untuk identifikasi order |

---

## Nilai yang Dikembalikan

| Tipe | Deskripsi |
|------|-------------|
| `int` | Nomor ticket posisi (identifier unik) |

**Memunculkan:**

- `ValueError` jika simbol tidak ditentukan dan tidak ada default yang diatur
- `RuntimeError` jika eksekusi order gagal (returned_code != 10009)

---

## 🏛️ Esensi

**Apa yang dilakukannya:**

- Mengambil harga BID saat ini dari terminal
- Membuat request market order SELL
- Mengeksekusi order dengan toleransi slippage 10 points
- Mengembalikan nomor ticket saat berhasil

**Perilaku utama:**

- SELL = keuntungan ketika harga TURUN
- Menggunakan harga BID (harga lebih rendah)
- Slippage default: 10 points
- Memunculkan exception jika order gagal
- Posisi terbuka langsung di market

---

## ⚡ Di Balik Layar

```
MT5Sugar.sell_market()
    ↓ mengambil harga
MT5Service.get_symbol_tick()
    ↓ membangun OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar mengambil tick saat ini melalui lapisan Service
2. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_SELL
3. Sugar memanggil Service.place_order() dengan request
4. Service meneruskan ke Account.order_send()
5. Account mengirim request gRPC ke terminal
6. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan nomor ticket dari result.order

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `sell_market()` saat:**

- Anda memperkirakan harga akan TURUN
- Membutuhkan eksekusi posisi langsung
- Tidak membutuhkan Stop Loss atau Take Profit (entri sederhana)
- Membangun strategi trading dasar

**Jangan gunakan saat:**

- Membutuhkan SL/TP saat entri (gunakan `sell_market_with_sltp()`)
- Ingin masuk pada harga tertentu (gunakan `sell_limit()` atau `sell_stop()`)
- Pasar tutup atau tidak likuid
- Harga bergerak terlalu cepat (pertimbangkan order tertunda)

---

## 🔗 Contoh

### Contoh 1: Posisi SELL Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi SELL dengan volume default (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Posisi dibuka: #{ticket}")

# Output:
# Posisi dibuka: #123456790
```

### Contoh 2: SELL dengan Parameter Kustom

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi SELL 0.1 lot pada GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Contoh 3: Strategi Hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Buka posisi berlawanan untuk hedging
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge dibuka: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Pantau dan tutup sisi yang menguntungkan nanti
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging gagal: {e}")
```

---

## Kesalahan Umum

**Kesalahan 1: Mengacaukan BUY dan SELL**
```python
# SALAH: Mengira SELL berarti "menjual untuk menutup" posisi
# SELL membuka posisi BARU yang untung dari harga turun
ticket = await sugar.sell_market()  # Membuka posisi SELL baru

# Untuk menutup posisi, gunakan close_position()
await sugar.close_position(ticket)
```

**Solusi:** Ingat SELL = membuka posisi short
```python
# Buka posisi short (SELL)
sell_ticket = await sugar.sell_market()  # Untung jika harga turun

# Tutup posisi tersebut
await sugar.close_position(sell_ticket)
```

**Kesalahan 2: Secara mental menggunakan ASK alih-alih BID**
```python
# SELL menggunakan harga BID (lebih rendah)
# Jika harga saat ini: BID=1.08430, ASK=1.08445
# SELL terbuka di 1.08430 (BID)
# Untung jika harga turun di bawah 1.08430
```

**Solusi:** Ingat: SELL menggunakan BID, BUY menggunakan ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL terbuka di BID
sell_ticket = await sugar.sell_market()  # Terbuka di 1.08430
```

**Kesalahan 3: Ekspektasi arah keuntungan yang salah**
```python
# SALAH: Mengharapkan keuntungan saat harga naik
ticket = await sugar.sell_market()
# Harga bergerak dari 1.0843 → 1.0850
# Hasil: RUGI (bukan untung)

# BENAR: Untung saat harga turun
ticket = await sugar.sell_market()
# Harga bergerak dari 1.0843 → 1.0835
# Hasil: UNTUNG
```

---

## Tips Pro

**Tip 1: Periksa tren sebelum SELL**
```python
# Crossover moving average sederhana untuk tren
current_price = await sugar.get_bid()

# SELL ketika harga di bawah moving average (tren turun)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tip 2: Kombinasikan dengan pemantauan posisi**
```python
import asyncio

# Buka SELL dan pantau keuntungan
ticket = await sugar.sell_market(volume=0.1)

# Poll keuntungan posisi hingga target tercapai
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # posisi tidak lagi terbuka
    print(f"Keuntungan saat ini: ${pos.profit:.2f}")

    # Tutup jika target keuntungan tercapai
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tip 3: Gunakan pemeriksaan spread sebelum SELL**
```python
# Pastikan spread sempit sebelum menjual
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips untuk EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread terlalu lebar untuk SELL: {spread}")
```

---

## 📚 Lihat Juga

- [buy_market](buy_market.md) - Membuka posisi BUY di market
- [sell_limit](sell_limit.md) - Menempatkan order tertunda SELL LIMIT
- [sell_stop](sell_stop.md) - Menempatkan order tertunda SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Membuka SELL dengan SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Menutup posisi berdasarkan ticket
