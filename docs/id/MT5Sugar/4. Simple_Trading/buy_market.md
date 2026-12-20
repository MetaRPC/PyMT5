# Membuka Posisi BUY di Market (`buy_market`)

> **Metode Sugar:** Membuka posisi BUY pada harga pasar saat ini dalam satu panggilan.

**Informasi API:**

* **Metode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Mengembalikan:** Nomor ticket posisi (`int`)
* **Lapisan:** HIGH (MT5Sugar)

---

## Signature Metode

```python
async def buy_market(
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

- Mengambil harga ASK saat ini dari terminal
- Membuat request market order BUY
- Mengeksekusi order dengan toleransi slippage 10 points
- Mengembalikan nomor ticket saat berhasil

**Perilaku utama:**

- BUY = keuntungan ketika harga NAIK
- Menggunakan harga ASK (harga lebih tinggi)
- Slippage default: 10 points
- Memunculkan exception jika order gagal
- Posisi terbuka langsung di market

---

## ⚡ Di Balik Layar

```
MT5Sugar.buy_market()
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
2. Sugar membangun OrderSendRequest dengan TMT5_ORDER_TYPE_BUY
3. Sugar memanggil Service.place_order() dengan request
4. Service meneruskan ke Account.order_send()
5. Account mengirim request gRPC ke terminal
6. Sugar memvalidasi returned_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan nomor ticket dari result.order

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kapan Menggunakan

**Gunakan `buy_market()` saat:**

- Anda memperkirakan harga akan NAIK
- Membutuhkan eksekusi posisi langsung
- Tidak membutuhkan Stop Loss atau Take Profit (entri sederhana)
- Membangun strategi trading dasar

**Jangan gunakan saat:**

- Membutuhkan SL/TP saat entri (gunakan `buy_market_with_sltp()`)
- Ingin masuk pada harga tertentu (gunakan `buy_limit()` atau `buy_stop()`)
- Pasar tutup atau tidak likuid
- Harga bergerak terlalu cepat (pertimbangkan order tertunda)

---

## 🔗 Contoh

### Contoh 1: Posisi BUY Dasar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY dengan volume default (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Posisi dibuka: #{ticket}")

# Output:
# Posisi dibuka: #123456789
```

### Contoh 2: BUY dengan Parameter Kustom

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Buka posisi BUY 0.1 lot pada GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Contoh 3: Penanganan Error

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Berhasil! Ticket: {ticket}")

        # Dapatkan saldo saat ini setelah trade
        balance = await sugar.get_balance()
        print(f"Saldo baru: ${balance}")

    except RuntimeError as e:
        print(f"Order gagal: {e}")
        # Tangani kegagalan (mis. margin tidak cukup, pasar tutup)
```

---

## Kesalahan Umum

**Kesalahan 1: Tidak ada simbol yang ditentukan**
```python
# ERROR: Tidak ada simbol default yang diatur
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Memunculkan ValueError
```

**Solusi:** Selalu atur default atau berikan simbol secara eksplisit
```python
# Opsi 1: Atur default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opsi 2: Berikan secara eksplisit
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Kesalahan 2: Margin tidak cukup**
```python
# ERROR: Mencoba membuka posisi lebih besar dari yang diizinkan margin akun
try:
    ticket = await sugar.buy_market(volume=10.0)  # Terlalu besar
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Solusi:** Periksa margin bebas sebelum trading
```python
free_margin = await sugar.get_free_margin()
# Hitung volume aman berdasarkan margin bebas
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Kesalahan 3: Pasar tutup**
```python
# ERROR: Mencoba trading saat akhir pekan atau hari libur
try:
    ticket = await sugar.buy_market()  # Pasar tutup
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Solusi:** Periksa jam pasar atau tangani dengan baik
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Pasar tutup, akan dicoba ulang nanti")
    else:
        raise
```

---

## Tips Pro

**Tip 1: Simpan ticket untuk operasi selanjutnya**
```python
# Buka posisi dan simpan ticket
ticket = await sugar.buy_market(volume=0.1)

# Nanti: tutup posisi spesifik ini
await sugar.close_position(ticket)
```

**Tip 2: Gunakan magic number untuk mengelompokkan trade**
```python
# Trade Strategy 1 menggunakan magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Trade Strategy 2 menggunakan magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Tutup hanya trade strategy 1 dengan memfilter magic number
```

**Tip 3: Periksa harga sebelum membuka**
```python
# Validasi harga entri wajar
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Trading hanya jika spread wajar
if spread < 0.0005:  # 5 pips untuk EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread terlalu lebar: {spread}")
```

---

## 📚 Lihat Juga

- [sell_market](sell_market.md) - Membuka posisi SELL di market
- [buy_limit](buy_limit.md) - Menempatkan order tertunda BUY LIMIT
- [buy_stop](buy_stop.md) - Menempatkan order tertunda BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Membuka BUY dengan SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Menutup posisi berdasarkan ticket
