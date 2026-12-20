# Glosarium PyMT5

> Istilah dan konsep khusus proyek. Glosarium ini mencakup arsitektur PyMT5, komponen, dan terminologi otomasi trading yang dipakai di seluruh basis kode.

---

## 🏗️ Istilah Arsitektur

### Arsitektur Tiga Lapis

Pola desain inti PyMT5 dengan tiga tingkat abstraksi:

- **Tier 1 (MT5Account):** Komunikasi gRPC tingkat rendah dengan terminal MT5
- **Tier 2 (MT5Service):** Metode wrapper dengan dataclass dan tipe Python
- **Tier 3 (MT5Sugar):** Metode praktis tingkat tinggi dengan pola siap pakai

---

### MT5Account

**🔹 Tier 1 - API Tingkat Rendah**

Lapis dasar yang menyediakan akses langsung ke terminal MT5 melalui protokol gRPC.

**Karakteristik utama:**

- Panggilan gRPC mentah ke terminal MT5
- Ketahanan koneksi bawaan dengan koneksi ulang otomatis
- Bekerja dengan objek Request/Response protobuf
- Kontrol penuh, kompleksitas maksimum
- **43 metode async**, mencakup semua operasi MT5
- Mengembalikan objek Data protobuf
- Koneksi ulang otomatis dengan exponential backoff
- Manajemen sesi dengan pelacakan UUID

**Kapan digunakan:** Pengguna tingkat lanjut yang butuh kontrol rinci, integrasi khusus, membangun wrapper khusus.

**Lokasi:** `package/MetaRpcMT5/mt5_account.py` (~1900 baris) — kelas yang diekspor oleh `MetaRpcMT5`

**Dokumentasi:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - API Wrapper**

Lapis tengah yang menyediakan signature metode yang disederhanakan tanpa kompleksitas proto.

**Karakteristik utama:**

- Mengembalikan tipe Python yang bersih (float, int, str, datetime)
- Secara otomatis membongkar wrapper .data protobuf
- Mengonversi Timestamp menjadi objek datetime
- Konversi tipe (proto ke primitif/dataclass Python)
- Nama metode yang disederhanakan
- Tanpa normalisasi otomatis (Anda yang mengontrol presisi)
- **37 metode** untuk skenario umum
- Tujuan utama: Lapis middleware arsitektural untuk MT5Sugar

**Distribusi nilai:**

- ✅ **11 metode bernilai HIGH/VERY HIGH** - Mengagregasi beberapa panggilan RPC, pembongkaran protobuf kompleks, konversi datetime

- ⚪ **25 metode bernilai NONE/LOW** - Pass-through langsung atau ekstraksi satu field sederhana

**Kapan digunakan:** Membangun strategi khusus yang butuh lebih banyak kontrol daripada Sugar tetapi lebih sedikit kompleksitas daripada MT5Account.

**Lokasi:** `src/pymt5/mt5_service.py` (1200+ baris)

**Dokumentasi:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - API Praktis**

API tingkat tinggi untuk operasi trading umum.

**Karakteristik utama:**

- Properti untuk akses instan (`await sugar.balance`)
- Dukungan context manager (`async with MT5Sugar(service) as sugar`)
- Enum alih-alih magic number (`Period.TODAY`, `OrderType.BUY`)
- Metode terpadu dengan default cerdas
- Operasi satu baris
- Type hint di mana-mana
- API paling sederhana, menangani kasus tepi
- **Titik awal terbaik** untuk 95% kasus penggunaan
- **62 metode + 7 properti = 69 total**

**Fitur utama:**

- `buy_market(symbol, volume)` - satu baris untuk membuka posisi
- `calculate_position_size(symbol, risk_percent, sl_pips)` - perhitungan volume otomatis berdasarkan risiko
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - buka dengan SL/TP dalam pips
- `get_balance()`, `get_equity()` - metode async untuk informasi akun
- `close_all_positions()` - keluar darurat

**Kapan digunakan:** Pengembangan cepat, prototyping, strategi sederhana, skrip cepat.

**Lokasi:** `src/pymt5/mt5_sugar.py` (2100+ baris)

**Dokumentasi:** [Ikhtisar MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Konsep Khusus Python

### Pola Async/Await
Model pemrograman asinkron bawaan Python.

**Semua metode di PyMT5 bersifat async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Buat dan connect
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Harus memakai 'await' untuk semua operasi async
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Jalankan fungsi async
asyncio.run(main())
```

**Mengapa async?**

- I/O non-blocking untuk panggilan gRPC
- Performa lebih baik untuk banyak operasi
- Dapat menangani data streaming secara efisien
- Pola Python standar untuk operasi jaringan

**Dokumentasi:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Kontainer data terstruktur milik Python.

**MT5Service memakai dataclass untuk struktur data yang bersih:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Nomor login akun
    balance: float                                  # Saldo akun
    equity: float                                   # Equity (saldo + P&L mengambang)
    user_name: str                                  # Nama klien
    leverage: int                                   # Leverage akun (mis., 100)
    trade_mode: Any                                 # Mode trade (demo/real/kontes)
    company_name: str                               # Nama perusahaan broker
    currency: str                                   # Mata uang deposit
    server_time: Optional[datetime]                 # Waktu server
    utc_timezone_shift_minutes: int                 # Pergeseran zona waktu UTC
    credit: float                                   # Fasilitas kredit
    margin: float                                   # Margin terpakai
    free_margin: float                              # Margin bebas
    margin_level: float                             # Level margin %
    profit: float                                   # P&L mengambang

# Penggunaan
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Akses atribut yang bersih
print(f"Waktu: {summary.server_time}")  # Sudah berupa objek datetime
```

**Manfaat:**

- Type hint untuk autocomplete IDE
- Akses atribut yang bersih (tanpa key dict)
- __repr__ dan __eq__ otomatis
- Immutable dengan frozen=True

---

### Generator Async
Cara Python mem-streaming data secara asinkron.

**Metode streaming mengembalikan generator async:**
```python
# Streaming mengembalikan generator async
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Waktu: {tick.time}")

    # Bisa break kapan saja
    if some_condition:
        break

# Pembersihan otomatis saat loop keluar
```

**Aturan penting:**

- Gunakan `async for` untuk mengonsumsi data
- Generator berhenti otomatis saat Anda break
- Tidak perlu pembersihan manual
- Bisa memakai `async with` untuk streaming yang terlingkup

**Contoh dengan timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout pemrosesan")
```

---

### ➕ Properti
Atribut terkomputasi milik Python yang tampak seperti field sederhana.

**MT5Sugar memakai properti untuk akses instan:**

```python
# Properti - tidak perlu tanda kurung!
balance = await sugar.balance       # Bukan sugar.get_balance()
equity = await sugar.equity         # Bukan sugar.get_equity()
margin = await sugar.margin         # Bukan sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Semuanya adalah properti async
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Manfaat:**

- Sintaks lebih bersih
- Terlihat seperti akses atribut
- Tetap async di baliknya
- Lebih baik untuk skrip cepat

---

### Context Manager
Pola Python untuk pembersihan resource otomatis.

**MT5Sugar mendukung async with:**
```python
# Buat full stack
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Gunakan sugar dengan context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Bersihkan setelah selesai
await account.disconnect()
```

**Mengapa context manager?**

- Struktur kode lebih bersih
- Pola Python standar
- Penggunaan resource yang terlingkup

**Penting: Pembersihan manual diperlukan**

Panggil `await account.disconnect()` saat Anda selesai. Ini menutup koneksi gRPC persisten (`account.channel`) dan melepaskan resource:

- Menutup koneksi gRPC persisten
- Melepaskan resource jaringan
- Mencegah kebocoran koneksi
- Menghindari error DEADLINE_EXCEEDED saat keluar

Tanpa `disconnect()`, koneksi tetap terbuka dan dapat menyebabkan kebocoran resource atau error saat program dimatikan.

**Pola yang direkomendasikan dengan pembersihan yang benar:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Bekerja di sini
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Selalu bersihkan
```

---

## 📦 Konsep Teknis

### Normalisasi Otomatis
Penyesuaian otomatis parameter trading ke persyaratan broker.

**Apa yang dinormalkan:**

- **Volume:** Dibulatkan ke volume step broker (mis., 0.01 lot)
- **Harga:** Dibulatkan ke tick size/digit simbol (mis., 5 tempat desimal untuk EURUSD)
- **Stop Loss / Take Profit:** Disesuaikan ke presisi simbol

**Di mana:** Terminal MT5 sendiri menangani normalisasi (MT5Service maupun MT5Sugar sama-sama mendapat manfaat)

**Contoh:**
```python
# Anda memberikan: volume=0.0234
# Terminal menormalkan menjadi: volume=0.02 (jika step broker 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalisasi manual jika diperlukan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Bulatkan ke step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Hasil: 0.02

# Ambil digit simbol untuk normalisasi harga
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Bulatkan harga ke digit
price = 1.09876543
normalized_price = round(price, digits)
# Hasil: 1.09877 (untuk broker 5-digit)
```

---

### Perhitungan Volume Berbasis Risiko

Hitung ukuran posisi berdasarkan risiko dolar alih-alih ukuran lot tetap.

**Rumus:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameter:**

- `risk_amount` - Jumlah dolar yang bersedia Anda risikokan (mis., $50)
- `stop_loss_pips` - Jarak ke SL dalam pips (mis., 20 pips)
- Hasil: Ukuran lot yang merisikokan tepat $50 jika SL kena

**Metode (MT5Sugar):**

```python
# Hitung volume untuk risiko tertentu
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# risiko 2% dengan SL 50 pip

# Buy dengan perhitungan berbasis risiko
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Kasus penggunaan:** Manajemen risiko yang konsisten di semua trade.

---

### Points vs Pips
**Point:** Pergerakan harga terkecil untuk sebuah simbol (1 tick).

**Pip:** Satuan forex tradisional (0.0001 untuk kebanyakan pasangan).

**Hubungan:**

- **Broker 5-digit:** 1 pip = 10 points (EURUSD: 1.10000 ke 1.10010 = 1 pip)
- **Broker 3-digit:** 1 pip = 1 point (USDJPY: 110.00 ke 110.01 = 1 pip)

**Di PyMT5:** Semua API memakai **points** demi konsistensi.

**Konversi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Ambil ukuran point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 untuk broker 5-digit

# Konversi pips ke points
pips = 20
points = pips * 10  # Untuk pasangan 5-digit
```

**Mengapa points?** Universal untuk semua instrumen (forex, logam, indeks, kripto).

---

### Metode Berbasis Pip
Metode praktis yang bekerja dengan pips alih-alih points untuk trader forex.

**Metode (MT5Sugar):**

```python
# Market order dengan SL/TP dalam pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Atau gunakan alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Atau gunakan alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Order tertunda dengan SL/TP dalam pips (butuh harga absolut)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Manfaat:**

- SL/TP dinyatakan dalam pips (familiar bagi trader forex)
- Konversi otomatis ke harga
- Lebih sedikit error daripada perhitungan manual

---

### Trailing Stop

Stop Loss dinamis yang mengikuti harga ke arah keuntungan.

**Cara kerjanya:**

1. Posisi dibuka dengan SL awal
2. Ketika keuntungan mencapai ambang (mis., +40 pips)
3. SL bergerak ke breakeven atau lebih baik
4. SL terus mengikuti harga pada jarak tetap
5. Mengunci keuntungan saat harga bergerak menguntungkan

**Contoh implementasi:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Ambil posisi untuk memeriksa keuntungan
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dolar
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Untuk 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Hanya naikkan SL (untuk posisi BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Kasus penggunaan:** Mengunci keuntungan pada pasar yang sedang tren.

---

### Hedging
Membuka posisi berlawanan untuk mengunci level keuntungan/kerugian saat ini.

**Cara kerjanya:**

1. Posisi utama terbuka (mis., BUY EURUSD 0.1 lot)
2. Harga bergerak melawan Anda (-50 pips)
3. Hedge terpicu: SELL EURUSD 0.1 lot
4. Posisi net = 0 (loss terkunci di -50 pips)

**Tujuan:**

- Mengunci kerugian alih-alih menutup pada stop-loss
- Melindungi posisi saat volatilitas/berita
- Menunggu peluang keluar yang lebih baik

**Implementasi:**
```python
# Posisi utama
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... harga bergerak melawan Anda ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Posisi net = 0, loss terkunci
```

**PERINGATAN:** Tidak semua broker/regulasi mengizinkan hedging. Broker AS biasanya tidak mendukung hedging.

---

### Order Tertunda
Order yang dieksekusi otomatis ketika harga mencapai level yang ditentukan.

**Tipe:**

- **BUY LIMIT:** Beli pada harga DI BAWAH harga sekarang (perkirakan pullback, lalu naik)
- **SELL LIMIT:** Jual pada harga DI ATAS harga sekarang (perkirakan rally, lalu turun)
- **BUY STOP:** Beli pada harga DI ATAS harga sekarang (breakout naik)
- **SELL STOP:** Jual pada harga DI BAWAH harga sekarang (breakout turun)

**Metode (MT5Sugar):**

```python
# Buy limit tanpa SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit dengan SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop tanpa SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop dengan SL/TP (tidak ada metode khusus, pakai sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Istilah gRPC dan Protokol

### gRPC

Framework RPC (Remote Procedure Call) berkinerja tinggi yang memakai HTTP/2.

**Di PyMT5:**

- Tier MT5Account mengirim permintaan gRPC ke terminal MT5
- Terminal menjalankan server gRPC (dikonfigurasi melalui gateway)
- Pola Request/Response untuk semua operasi
- Async/await untuk panggilan non-blocking

**Penyiapan koneksi:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentasi:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - format serialisasi data netral-bahasa dari Google.

**Di PyMT5:**

- Semua metode MT5Account memakai Request/Response protobuf
- Dihasilkan dari file .proto
- Serialisasi biner yang efisien
- Struktur pesan yang type-safe

**Contoh:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Level MT5Account - sudah membongkar balasan protobuf secara internal
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Mengembalikan: float (mis., 10000.0)
# CATATAN: Metode ini secara internal mengekstrak res.data.requested_value sebelum mengembalikan

# Level MT5Service - hasil sama, hanya nama metode yang berbeda
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Mengembalikan: float (mis., 10000.0)
```

**Baik MT5Account maupun MT5Service mengembalikan tipe Python yang bersih (float, int, str), bukan objek protobuf.**

---

### ℹ️ Return Codes

Return code protobuf yang menunjukkan keberhasilan/kegagalan operasi.

**Kode umum:**

- **10009** = Berhasil (TRADE_RETCODE_DONE)
- **10008** = Order tertunda ditempatkan (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Permintaan ditolak
- **10013** = Permintaan tidak valid
- **10014** = Volume tidak valid
- **10015** = Harga tidak valid
- **10016** = Stop tidak valid
- **10018** = Pasar tutup
- **10019** = Uang tidak cukup
- **10031** = Tidak ada koneksi ke server trade

**Selalu periksa returned_code dalam operasi trading.**

**Contoh:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade berhasil! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Uang tidak cukup")
else:
    print(f"Trade gagal: kode {result.returned_code}")
```

**Dokumentasi:** [Referensi Return Code](RETURN_CODES_REFERENCE.md)

---

### 📡 Pola Streaming
Stream data real-time memakai generator async.

**Metode streaming:**
```python
# Stream data tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Pembersihan otomatis

# Stream event trade
async for trade_data in account.on_trade():
    print(f"Tipe: {trade_data.type}")
    if trade_data.event_data:
        print(f"Order baru: {len(trade_data.event_data.new_orders)}")

# Stream keuntungan posisi (polling tiap 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Aturan penting:**

- Gunakan `async for` untuk mengonsumsi stream
- Break untuk menghentikan stream (pembersihan otomatis)
- Tidak perlu pembersihan manual
- Bisa memakai asyncio.timeout untuk batas waktu (Python 3.11+)

**Dengan timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maksimal 60 detik
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 dan sebelumnya - pakai asyncio.wait_for sebagai gantinya
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentasi:** [Manajemen Stream gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Istilah Trading

### Istilah Trading Dasar

Konsep trading inti yang harus dipahami setiap trader sebelum bekerja dengan MT5.

| Istilah | Deskripsi | Contoh / Detail |
|------|-------------|-------------------|
| **Bid** | Harga saat broker **membeli** dari Anda (Anda **menjual** di Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Harga saat broker **menjual** kepada Anda (Anda **membeli** di Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Selisih antara Ask dan Bid (komisi broker) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Membuka posisi BUY (untung saat harga naik) | Buy EURUSD di 1.10000, tutup di 1.10050 = +50 pips keuntungan |
| **Short / Sell** | Membuka posisi SELL (untung saat harga turun) | Sell EURUSD di 1.10000, tutup di 1.09950 = +50 pips keuntungan |
| **Position** | Trade terbuka (BUY atau SELL) yang bisa menghasilkan keuntungan atau kerugian | BUY 0.1 lot EURUSD di 1.10000 (saat ini untung +$50) |
| **Order** | Perintah untuk membuka posisi | Market Order (langsung), Pending Order (pada harga tertentu) |
| **Market Order** | Order yang dieksekusi langsung pada harga sekarang | BUY EURUSD pada harga Ask sekarang |
| **Pending Order** | Order yang terpicu otomatis ketika harga mencapai level | BUY LIMIT di 1.09950 (saat harga turun ke level itu) |
| **Lot / Volume** | Ukuran posisi (1 lot = 100,000 unit mata uang dasar) | 0.01 lot = 1,000 unit (micro lot) |
| **Stop Loss (SL)** | Level harga untuk keluar otomatis yang membatasi kerugian | SL di 1.09950 membatasi kerugian ke 50 pips |
| **Take Profit (TP)** | Level harga untuk keluar otomatis yang mengambil keuntungan | TP di 1.10050 mengunci keuntungan 50 pips |
| **Pip** | Satuan standar pergerakan harga (0.0001 untuk kebanyakan forex) | EURUSD: 1.10000 ke 1.10001 = 1 pip |
| **Point** | Pergerakan harga terkecil (1 tick) | Untuk broker 5-digit: 1 pip = 10 points |
| **Leverage** | Modal pinjaman dari broker (mis., 1:100) | Dengan 1:100, Anda mengendalikan $100,000 dengan $1,000 margin |
| **Margin** | Dana yang terkunci sebagai jaminan untuk posisi terbuka | Buka 1 lot EURUSD dengan leverage 1:100 = $1,000 margin |
| **Free Margin** | Dana tersedia untuk membuka posisi baru | Saldo $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | Dana akun tanpa memperhitungkan posisi terbuka | Deposit awal + keuntungan/kerugian trade yang ditutup |
| **Equity** | Nilai akun saat ini (Saldo +/- keuntungan/kerugian mengambang) | Saldo $10,000 + keuntungan mengambang $500 = Equity $10,500 |
| **Floating P/L** | Keuntungan/kerugian belum terealisasi dari posisi terbuka | Posisi saat ini untung +$50 (belum ditutup) |
| **Margin Level** | Rasio Equity terhadap Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Peringatan ketika Margin Level turun di bawah ambang | Broker memperingatkan pada Margin Level 100% |
| **Stop Out** | Penutupan paksa posisi ketika Margin Level sangat rendah | Broker menutup posisi pada Margin Level 50% |
| **Drawdown** | Penurunan dari puncak saldo/equity | Puncak $11,000 ke Sekarang $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | Selisih antara harga yang diharapkan dan yang dieksekusi | Diminta 1.10000, dieksekusi di 1.10003 = 3 pips slippage |

**Penting untuk penggunaan API:**

```python
# Ambil harga
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Ambil status akun
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Buka posisi
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Tutup posisi
await sugar.close_position(buy_ticket)

# Modifikasi SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Jumlah dolar yang bersedia Anda risikokan jika Stop Loss kena.

**Contoh:** Risiko $50 per trade berarti jika SL kena, Anda kehilangan tepat $50.

**Dipakai di:**

```python
# Hitung volume untuk risiko 2% dengan SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Buka dengan perhitungan berbasis risiko
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risiko tepat 2% dari saldo
```

---

### Breakeven
Memindahkan Stop Loss ke harga entry untuk menghilangkan risiko.

**Contoh:**

- Entry: BUY di 1.10000
- Harga naik ke 1.10050 (+50 pips keuntungan)
- Pindahkan SL dari 1.09950 ke 1.10000 (breakeven)
- Kini bebas risiko: skenario terburuk = breakeven

**Implementasi:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategi yang menempatkan beberapa order tertunda pada interval yang sama di atas dan di bawah harga sekarang.

**Cara kerjanya:**

1. Tempatkan order Buy Limit di bawah harga sekarang (mis., setiap 20 pips)
2. Tempatkan order Sell Limit di atas harga sekarang (mis., setiap 20 pips)
3. Saat harga berosilasi, order terpicu dan ditutup pada TP
4. Bekerja paling baik di pasar ranging

**Contoh:**
```
Harga: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementasi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Konversi pips ke points

    # Buy Limit di bawah Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit di atas Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**PERINGATAN:** Volatilitas tinggi dapat memicu banyak order, meningkatkan eksposur.

---

### Scalping
Strategi trading cepat dengan keuntungan kecil (5-25 pips) dan stop ketat (10-20 pips).

**Karakteristik:**

- Waktu tahan sangat singkat (detik-menit)
- Win rate tinggi, keuntungan kecil per trade
- Risk:Reward biasanya 1:1 hingga 1:2
- Membutuhkan spread rendah

**Implementasi:**
```python
# Scalp dengan SL 10 pip, TP 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Menempatkan order di kedua sisi harga sebelum peristiwa berita besar.

**Cara kerjanya:**

1. Sebelum berita: Tempatkan Buy Stop di atas + Sell Stop di bawah
2. Berita rilis: Harga menembus ke satu arah
3. Satu order terpicu, batalkan yang lain
4. Tangkap lonjakan volatilitas

**Contoh:**
```
Harga saat ini: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Berita -> Harga melonjak ke 1.10050 -> Buy Stop terpicu -> Batalkan Sell Stop
```

**Implementasi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... tunggu berita ...

# CATATAN: MT5Sugar tidak punya metode delete_order
# Untuk membatalkan order tertunda, pakai metode level MT5Service atau MT5Account
```

**PERINGATAN:** Slippage saat berita dapat memicu kedua order.

---

### Batas Volume
Pembatasan broker pada ukuran posisi.

**Ambil melalui:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Dipakai untuk:** Validasi volume.

**Validasi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Bulatkan ke step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Istilah Konfigurasi

### settings.json

Contoh-contoh membaca konfigurasinya dari **`examples/0_common/settings.json`** — JSON biasa yang dimuat oleh `load_settings()` di `examples/0_common/demo_helpers.py`. Tidak ada lapis `.env` / variabel-lingkungan di proyek ini.

**Field:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Wajib** (divalidasi oleh `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opsional:** `api_key` — jatuh ke variabel lingkungan `MRPC_API_KEY`, lalu ke `"TRIAL"`.
- `host`, `port` dan `test_volume` disimpan sebagai referensi tetapi **tidak** dibaca oleh `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` adalah alamat gateway MetaRPC; `mt_cluster` adalah nama server MT5 yang diteruskan ke `connect_by_server_name()`.

**Penggunaan:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # membaca settings.json
account = await create_and_connect_mt5(config)  # membangun MT5Account, lalu connect_by_server_name(server_name=config["mt_cluster"])
```

**PERINGATAN:** `settings.json` menyimpan kredensial asli — jangan masukkan ke git (tambahkan ke `.gitignore`).

---

## Istilah Lintas-Komponen

### Operasi Batch
Menjalankan aksi pada beberapa posisi/order sekaligus.

**Metode (MT5Sugar):**
```python
# Tutup semua posisi
count = await sugar.close_all_positions()          # Semua posisi
count = await sugar.close_all_positions("EURUSD")  # Hanya berdasarkan simbol
```

**Catatan:** Untuk menghapus order tertunda, pakai metode level MT5Service atau MT5Account.

**Kasus penggunaan:** Keluar darurat, pembersihan akhir sesi, reset strategi.

---

### 📝 Query Riwayat
Mengambil order dan posisi lampau untuk analisis.

**Metode (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ambil riwayat order
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Ambil riwayat posisi
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Kasus penggunaan:** Analisis performa, log trade, validasi strategi.

---

### Proyek Edukasi

Contoh dan helper PyMT5 adalah materi edukasi dan demonstrasi API, BUKAN sistem trading produksi.

**Implikasi:**

- Pelajari kode dan pola (YA)
- Modifikasi sesuai kebutuhan Anda (YA)
- Uji pada akun demo (YA)
- Pakai sebagai templat untuk membangun strategi Anda (YA)
- Jangan pakai apa adanya dengan uang asli (TIDAK)
- Jangan harapkan manajemen risiko kelas produksi (TIDAK)
- Jangan harapkan penanganan error yang benar untuk semua kasus tepi (TIDAK)

**Ingat:** Ini adalah contoh edukasi, bukan sistem produksi yang teruji di lapangan.

---

## Pola Khusus Python

### Penanganan Exception
Mekanisme penanganan error milik Python untuk error API.

**Exception khusus:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Koneksi gagal: {e}")
except ApiExceptionMT5 as e:
    print(f"Error API: {e}")
```

**Error operasi trading:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Posisi dibuka: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar melempar RuntimeError jika returned_code != 10009
    print(f"Trade gagal: {e}")
except Exception as e:
    print(f"Error tak terduga: {e}")
```

---

### Type Hints
Pengetikan statis opsional milik Python untuk dukungan IDE yang lebih baik.

**Semua kode PyMT5 memakai type hint:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Ambil saldo akun."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Buka posisi BUY pada harga pasar.

    Mengembalikan:
        int: Nomor ticket
    """
    pass
```

**Manfaat:**

- Autocomplete IDE
- Pemeriksaan tipe statis (mypy)
- Dokumentasi lebih baik
- Menangkap error sebelum runtime

---

### 🧱 Enum
Tipe enumerasi milik Python untuk konstanta bernama.

**PyMT5 memakai enum alih-alih magic number:**
```python
# Enum MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enum Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Alih-alih magic number
order_type = OrderType.BUY  # Bukan 0
period = Period.TODAY       # Bukan 0

# Properti simbol
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Bukan 1
)

# Properti akun
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Bukan 0
)
```

**Dokumentasi:** [Referensi Penggunaan Enum](ENUMS_USAGE_REFERENCE.md)

---

## Lihat Juga

- **[Ikhtisar Utama MT5Account](../MT5Account/MT5Account.Master.Overview.md)** - Referensi API tingkat rendah yang lengkap
- **[Ikhtisar API MT5Service](../MT5Service/MT5Service.Overview.md)** - API wrapper tingkat menengah
- **[Referensi API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar tingkat tinggi
- **[Manajemen Stream gRPC](GRPC_STREAM_MANAGEMENT.md)** - Panduan untuk langganan streaming
- **[Referensi Return Code](RETURN_CODES_REFERENCE.md)** - Referensi return code yang lengkap
- **[Panduan Sandbox User Code](USERCODE_SANDBOX_GUIDE.md)** - Cara menulis kode khusus
- **[Proyek Pertama Anda](Your_First_Project.md)** - Panduan penyiapan dan mulai cepat
- **[Referensi Penggunaan Enum](ENUMS_USAGE_REFERENCE.md)** - Semua enum yang tersedia
- **[Panduan Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** - Jelajahi tipe protobuf

---

"Trading dengan aman, tulis kode dengan rapi, dan semoga fungsi async Anda selalu await dengan anggun."
