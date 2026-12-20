# Buka Posisi BUY pada Pasaran (`buy_market`)

> **Kaedah Sugar:** Membuka posisi BUY pada harga pasaran semasa dalam satu panggilan.

**Maklumat API:**

* **Kaedah:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Pulangan:** Nombor tiket posisi (`int`)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Tidak | `None` | Simbol dagangan (guna lalai jika tidak dinyatakan) |
| `volume` | `float` | Tidak | `0.01` | Volume posisi dalam lots |
| `comment` | `str` | Tidak | `""` | Komen order (kelihatan dalam terminal) |
| `magic` | `int` | Tidak | `0` | Nombor magic untuk pengenalan order |

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `int` | Nombor tiket posisi (pengecam unik) |

**Membangkitkan:**

- `ValueError` jika simbol tidak dinyatakan dan tiada lalai ditetapkan
- `RuntimeError` jika pelaksanaan order gagal (returned_code != 10009)

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Mendapatkan harga ASK semasa daripada terminal
- Mencipta permintaan order pasaran BUY
- Melaksanakan order dengan toleransi gelinciran 10 points
- Mengembalikan nombor tiket apabila berjaya

**Tingkah laku utama:**

- BUY = untung apabila harga NAIK
- Menggunakan harga ASK (harga lebih tinggi)
- Gelinciran lalai: 10 points
- Membangkitkan exception jika order gagal
- Posisi dibuka serta-merta pada pasaran

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.buy_market()
    ↓ mendapatkan harga
MT5Service.get_symbol_tick()
    ↓ membina OrderSendRequest
MT5Service.place_order()
    ↓ memanggil
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar mendapatkan tick semasa melalui lapisan Service
2. Sugar membina OrderSendRequest dengan TMT5_ORDER_TYPE_BUY
3. Sugar memanggil Service.place_order() dengan permintaan
4. Service memajukan ke Account.order_send()
5. Account menghantar permintaan gRPC ke terminal
6. Sugar mengesahkan returned_code == 10009 (TRADE_RETCODE_DONE)
7. Mengembalikan nombor tiket daripada result.order

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Bila Hendak Guna

**Guna `buy_market()` apabila:**

- Anda menjangkakan harga akan NAIK
- Perlukan pelaksanaan posisi serta-merta
- Tidak perlukan Stop Loss atau Take Profit (kemasukan ringkas)
- Membina strategi dagangan asas

**Jangan guna apabila:**

- Perlukan SL/TP pada kemasukan (guna `buy_market_with_sltp()`)
- Mahu masuk pada harga tertentu (guna `buy_limit()` atau `buy_stop()`)
- Pasaran tutup atau tidak cair
- Harga bergerak terlalu laju (pertimbangkan pending order)

---

## 🔗 Contoh

### Contoh 1: Posisi BUY Asas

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

    # Buka posisi BUY dengan volume lalai (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Posisi dibuka: #{ticket}")

# Output:
# Posisi dibuka: #123456789
```

### Contoh 2: BUY dengan Parameter Tersuai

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

    print(f"GBPUSD BUY: tiket #{ticket}")
```

### Contoh 3: Pengendalian Ralat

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
        print(f"Berjaya! Tiket: {ticket}")

        # Dapatkan baki semasa selepas dagangan
        balance = await sugar.get_balance()
        print(f"Baki baharu: ${balance}")

    except RuntimeError as e:
        print(f"Order gagal: {e}")
        # Kendalikan kegagalan (cth., margin tidak mencukupi, pasaran tutup)
```

---

## Perangkap Lazim

**Perangkap 1: Tiada simbol dinyatakan**
```python
# RALAT: Tiada simbol lalai ditetapkan
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Membangkitkan ValueError
```

**Penyelesaian:** Sentiasa tetapkan lalai atau hantar simbol secara eksplisit
```python
# Pilihan 1: Tetapkan lalai
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Pilihan 2: Hantar secara eksplisit
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Perangkap 2: Margin tidak mencukupi**
```python
# RALAT: Cuba membuka posisi lebih besar daripada yang dibenarkan margin akaun
try:
    ticket = await sugar.buy_market(volume=10.0)  # Terlalu besar
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Penyelesaian:** Semak margin bebas sebelum berdagang
```python
free_margin = await sugar.get_free_margin()
# Kira volume selamat berdasarkan margin bebas
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Perangkap 3: Pasaran tutup**
```python
# RALAT: Cuba berdagang semasa hujung minggu atau cuti
try:
    ticket = await sugar.buy_market()  # Pasaran tutup
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Penyelesaian:** Semak waktu pasaran atau kendalikan dengan baik
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Pasaran tutup, akan cuba semula kemudian")
    else:
        raise
```

---

## Petua Pro

**Petua 1: Simpan tiket untuk operasi kemudian**
```python
# Buka posisi dan simpan tiket
ticket = await sugar.buy_market(volume=0.1)

# Kemudian: tutup posisi tertentu ini
await sugar.close_position(ticket)
```

**Petua 2: Guna nombor magic untuk kumpulkan dagangan**
```python
# Dagangan Strategi 1 guna magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Dagangan Strategi 2 guna magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Tutup hanya dagangan strategi 1 dengan menapis nombor magic
```

**Petua 3: Semak harga sebelum membuka**
```python
# Sahkan harga kemasukan munasabah
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Hanya berdagang jika spread munasabah
if spread < 0.0005:  # 5 pips untuk EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread terlalu lebar: {spread}")
```

---

## 📚 Lihat Juga

- [sell_market](sell_market.md) - Buka posisi SELL pada pasaran
- [buy_limit](buy_limit.md) - Letak pending order BUY LIMIT
- [buy_stop](buy_stop.md) - Letak pending order BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Buka BUY dengan SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Tutup posisi mengikut tiket
