# Glosari PyMT5

> Istilah dan konsep khusus projek. Glosari ini merangkumi seni bina PyMT5, komponen, dan terminologi automasi dagangan yang digunakan di seluruh pangkalan kod.

---

## 🏗️ Istilah Seni Bina

### Seni Bina Tiga Peringkat

Corak reka bentuk teras PyMT5 dengan tiga tahap abstraksi:

- **Peringkat 1 (MT5Account):** Komunikasi gRPC peringkat rendah dengan terminal MT5
- **Peringkat 2 (MT5Service):** Kaedah pembalut dengan dataclass dan jenis Python
- **Peringkat 3 (MT5Sugar):** Kaedah kemudahan peringkat tinggi dengan corak siap sedia

---

### MT5Account

**🔹 Peringkat 1 - API Peringkat Rendah**

Lapisan asas yang menyediakan akses langsung ke terminal MT5 melalui protokol gRPC.

**Ciri utama:**

- Panggilan gRPC mentah ke terminal MT5
- Daya tahan sambungan terbina dalam dengan sambung semula automatik
- Berfungsi dengan objek Request/Response protobuf
- Kawalan penuh, kerumitan maksimum
- **43 kaedah async**, merangkumi semua operasi MT5
- Mengembalikan objek Data protobuf
- Sambung semula automatik dengan backoff eksponen
- Pengurusan sesi dengan penjejakan UUID

**Bila digunakan:** Pengguna lanjutan yang memerlukan kawalan terperinci, integrasi tersuai, membina pembalut tersuai.

**Lokasi:** `package/MetaRpcMT5/mt5_account.py` (~1900 baris) — kelas yang dieksport oleh `MetaRpcMT5`

**Dokumentasi:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Peringkat 2 - API Pembalut**

Lapisan tengah yang menyediakan tandatangan kaedah dipermudah tanpa kerumitan proto.

**Ciri utama:**

- Mengembalikan jenis Python yang bersih (float, int, str, datetime)
- Membuka pembalut `.data` protobuf secara automatik
- Menukar Timestamp kepada objek datetime
- Penukaran jenis (proto kepada primitif/dataclass Python)
- Nama kaedah dipermudah
- Tiada auto-normalisasi (anda mengawal ketepatan)
- **37 kaedah** untuk senario biasa
- Tujuan utama: Lapisan middleware seni bina untuk MT5Sugar

**Pengagihan nilai:**

- ✅ **11 kaedah bernilai TINGGI/SANGAT TINGGI** - Mengagregat berbilang panggilan RPC, membuka pembalut protobuf yang rumit, penukaran datetime

- ⚪ **25 kaedah bernilai TIADA/RENDAH** - Lalu-terus langsung atau pengekstrakan medan tunggal yang ringkas

**Bila digunakan:** Membina strategi tersuai yang memerlukan lebih kawalan daripada Sugar tetapi kurang kerumitan daripada MT5Account.

**Lokasi:** `src/pymt5/mt5_service.py` (1200+ baris)

**Dokumentasi:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Peringkat 3 - API Kemudahan**

API peringkat tinggi untuk operasi dagangan biasa.

**Ciri utama:**

- Properties untuk akses segera (`await sugar.balance`)
- Sokongan context manager (`async with MT5Sugar(service) as sugar`)
- Enum dan bukannya nombor ajaib (`Period.TODAY`, `OrderType.BUY`)
- Kaedah bersatu dengan tetapan lalai pintar
- Operasi satu baris
- Petunjuk jenis di mana-mana
- API paling ringkas, mengendalikan kes tepi
- **Titik permulaan terbaik** untuk 95% kes penggunaan
- **62 kaedah + 7 properties = 69 jumlah**

**Ciri utama:**

- `buy_market(symbol, volume)` - satu baris untuk membuka posisi
- `calculate_position_size(symbol, risk_percent, sl_pips)` - pengiraan volume automatik mengikut risiko
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - buka dengan SL/TP dalam pips
- `get_balance()`, `get_equity()` - kaedah async untuk maklumat akaun
- `close_all_positions()` - jalan keluar kecemasan

**Bila digunakan:** Pembangunan pantas, prototaip, strategi ringkas, skrip pantas.

**Lokasi:** `src/pymt5/mt5_sugar.py` (2100+ baris)

**Dokumentasi:** [Gambaran Keseluruhan MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Konsep Khusus Python

### Corak Async/Await
Model pengaturcaraan tak segerak terbina dalam Python.

**Semua kaedah dalam PyMT5 adalah async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Cipta dan sambung
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Mesti guna 'await' untuk semua operasi async
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Jalankan fungsi async
asyncio.run(main())
```

**Mengapa async?**

- I/O tidak menyekat untuk panggilan gRPC
- Prestasi lebih baik untuk berbilang operasi
- Boleh mengendalikan data penstriman dengan cekap
- Corak Python standard untuk operasi rangkaian

**Dokumentasi:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Bekas data berstruktur Python.

**MT5Service menggunakan dataclass untuk struktur data yang bersih:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Nombor login akaun
    balance: float                                  # Baki akaun
    equity: float                                   # Equity (baki + P&L terapung)
    user_name: str                                  # Nama klien
    leverage: int                                   # Leveraj akaun (cth., 100)
    trade_mode: Any                                 # Mod dagangan (demo/real/contest)
    company_name: str                               # Nama syarikat broker
    currency: str                                   # Mata wang deposit
    server_time: Optional[datetime]                 # Masa pelayan
    utc_timezone_shift_minutes: int                 # Anjakan zon waktu UTC
    credit: float                                   # Kemudahan kredit
    margin: float                                   # Margin digunakan
    free_margin: float                              # Margin bebas
    margin_level: float                             # Tahap margin %
    profit: float                                   # P&L terapung

# Penggunaan
summary = await service.get_account_summary()
print(f"Baki: {summary.balance}")  # Akses atribut yang bersih
print(f"Masa: {summary.server_time}")  # Sudah menjadi objek datetime
```

**Manfaat:**

- Petunjuk jenis untuk autolengkap IDE
- Akses atribut yang bersih (tiada kunci dict)
- __repr__ dan __eq__ automatik
- Tidak boleh ubah dengan frozen=True

---

### Async Generators
Cara Python untuk striming data secara tak segerak.

**Kaedah penstriman mengembalikan async generator:**
```python
# Penstriman mengembalikan async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Masa: {tick.time}")

    # Boleh break pada bila-bila masa
    if some_condition:
        break

# Pembersihan automatik apabila gelung keluar
```

**Peraturan kritikal:**

- Guna `async for` untuk menggunakan data
- Generator berhenti automatik apabila anda break
- Tiada pembersihan manual diperlukan
- Boleh guna `async with` untuk penstriman berskop

**Contoh dengan tamat masa:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Tamat masa pemprosesan")
```

---

### ➕ Properties
Atribut terkira Python yang kelihatan seperti medan ringkas.

**MT5Sugar menggunakan properties untuk akses segera:**

```python
# Properties - tiada kurungan diperlukan!
balance = await sugar.balance       # Bukan sugar.get_balance()
equity = await sugar.equity         # Bukan sugar.get_equity()
margin = await sugar.margin         # Bukan sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Semuanya adalah properties async
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Manfaat:**

- Sintaks lebih bersih
- Kelihatan seperti akses atribut
- Masih async di sebalik tabir
- Lebih baik untuk skrip pantas

---

### Context Managers
Corak Python untuk pembersihan sumber automatik.

**MT5Sugar menyokong async with:**
```python
# Cipta timbunan penuh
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

# Guna sugar dengan context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Bersihkan apabila selesai
await account.disconnect()
```

**Mengapa context managers?**

- Struktur kod lebih bersih
- Corak Python standard
- Penggunaan sumber berskop

**Penting: Pembersihan manual diperlukan**

Panggil `await account.disconnect()` apabila anda selesai. Ia menutup sambungan gRPC berterusan (`account.channel`) dan melepaskan sumber:

- Menutup sambungan gRPC berterusan
- Melepaskan sumber rangkaian
- Mencegah kebocoran sambungan
- Mengelakkan error DEADLINE_EXCEEDED semasa keluar

Tanpa `disconnect()`, sambungan kekal terbuka dan boleh menyebabkan kebocoran sumber atau error semasa program ditutup.

**Corak disyorkan dengan pembersihan yang betul:**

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
    await account.disconnect()  # Sentiasa bersihkan
```

---

## 📦 Konsep Teknikal

### Auto-Normalisasi
Pelarasan automatik parameter dagangan kepada keperluan broker.

**Apa yang dinormalisasi:**

- **Volume:** Dibundarkan kepada langkah volume broker (cth., 0.01 lot)
- **Harga:** Dibundarkan kepada saiz tick/digit simbol (cth., 5 tempat perpuluhan untuk EURUSD)
- **Stop Loss / Take Profit:** Dilaraskan kepada ketepatan simbol

**Di mana:** Terminal MT5 sendiri mengendalikan normalisasi (kedua-dua MT5Service dan MT5Sugar mendapat manfaat)

**Contoh:**
```python
# Anda hantar: volume=0.0234
# Terminal menormalisasi kepada: volume=0.02 (jika langkah broker ialah 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalisasi manual jika diperlukan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan langkah volume
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Bundarkan kepada langkah
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Hasil: 0.02

# Dapatkan digit simbol untuk normalisasi harga
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Bundarkan harga kepada digit
price = 1.09876543
normalized_price = round(price, digits)
# Hasil: 1.09877 (untuk broker 5-digit)
```

---

### Pengiraan Volume Berasaskan Risiko

Kira saiz posisi berdasarkan risiko dolar dan bukannya saiz lot tetap.

**Formula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameter:**

- `risk_amount` - Jumlah dolar yang anda sanggup risikokan (cth., $50)
- `stop_loss_pips` - Jarak ke SL dalam pips (cth., 20 pips)
- Hasil: Saiz lot yang merisikokan tepat $50 jika SL kena

**Kaedah (MT5Sugar):**

```python
# Kira volume untuk risiko tertentu
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Risiko 2% dengan SL 50 pip

# Beli dengan pengiraan berasaskan risiko
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Kes penggunaan:** Pengurusan risiko yang konsisten merentas semua dagangan.

---

### Points lwn Pips
**Point:** Pergerakan harga terkecil untuk simbol (1 tick).

**Pip:** Unit forex tradisional (0.0001 untuk kebanyakan pasangan).

**Hubungan:**

- **Broker 5-digit:** 1 pip = 10 points (EURUSD: 1.10000 kepada 1.10010 = 1 pip)
- **Broker 3-digit:** 1 pip = 1 point (USDJPY: 110.00 kepada 110.01 = 1 pip)

**Dalam PyMT5:** Semua API menggunakan **points** untuk konsistensi.

**Penukaran:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Dapatkan saiz point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 untuk broker 5-digit

# Tukar pips kepada points
pips = 20
points = pips * 10  # Untuk pasangan 5-digit
```

**Mengapa points?** Universal merentas semua instrumen (forex, logam, indeks, kripto).

---

### Kaedah Berasaskan Pip
Kaedah kemudahan yang berfungsi dengan pips dan bukannya points untuk pedagang forex.

**Kaedah (MT5Sugar):**

```python
# Market order dengan SL/TP dalam pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Atau guna alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Atau guna alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending order dengan SL/TP dalam pips (memerlukan harga mutlak)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Manfaat:**

- SL/TP ditentukan dalam pips (biasa untuk pedagang forex)
- Penukaran automatik kepada harga
- Lebih sedikit error berbanding pengiraan manual

---

### Trailing Stop

Stop Loss dinamik yang mengikut harga dalam arah keuntungan.

**Cara ia berfungsi:**

1. Posisi dibuka dengan SL awal
2. Apabila keuntungan mencapai ambang (cth., +40 pips)
3. SL bergerak ke breakeven atau lebih baik
4. SL terus mengikut harga pada jarak tetap
5. Mengunci keuntungan apabila harga bergerak menyebelahi anda

**Contoh pelaksanaan:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Dapatkan posisi untuk menyemak keuntungan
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

        # Hanya alihkan SL ke atas (untuk posisi BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Kes penggunaan:** Mengunci keuntungan pada pasaran bertrend.

---

### Hedging
Membuka posisi bertentangan untuk mengunci tahap keuntungan/kerugian semasa.

**Cara ia berfungsi:**

1. Posisi utama dibuka (cth., BUY EURUSD 0.1 lot)
2. Harga bergerak menentang anda (-50 pips)
3. Hedge dicetuskan: SELL EURUSD 0.1 lot
4. Posisi bersih = 0 (kerugian dikunci pada -50 pips)

**Tujuan:**

- Kunci kerugian dan bukannya menutup pada stop-loss
- Lindungi posisi semasa volatiliti/berita
- Tunggu peluang lebih baik untuk keluar

**Pelaksanaan:**
```python
# Posisi utama
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... harga bergerak menentang anda ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Posisi bersih = 0, kerugian dikunci
```

**AMARAN:** Tidak semua broker/peraturan membenarkan hedging. Broker AS biasanya tidak menyokong hedging.

---

### Pending Order
Order yang dilaksanakan secara automatik apabila harga mencapai tahap yang ditentukan.

**Jenis:**

- **BUY LIMIT:** Beli pada harga DI BAWAH semasa (jangka tarikan balik, kemudian naik)
- **SELL LIMIT:** Jual pada harga DI ATAS semasa (jangka lonjakan, kemudian turun)
- **BUY STOP:** Beli pada harga DI ATAS semasa (penembusan naik)
- **SELL STOP:** Jual pada harga DI BAWAH semasa (penembusan turun)

**Kaedah (MT5Sugar):**

```python
# Buy limit tanpa SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit dengan SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop tanpa SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop dengan SL/TP (tiada kaedah khusus, guna sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Istilah gRPC dan Protokol

### gRPC

Rangka kerja RPC (Remote Procedure Call) berprestasi tinggi menggunakan HTTP/2.

**Dalam PyMT5:**

- Peringkat MT5Account menghantar permintaan gRPC ke terminal MT5
- Terminal menjalankan pelayan gRPC (dikonfigurasi melalui gateway)
- Corak Request/Response untuk semua operasi
- Async/await untuk panggilan tidak menyekat

**Persediaan sambungan:**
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

Protocol Buffers - format penyirian data neutral bahasa dari Google.

**Dalam PyMT5:**

- Semua kaedah MT5Account menggunakan Request/Response protobuf
- Dijana daripada fail .proto
- Penyirian binari yang cekap
- Struktur mesej selamat jenis

**Contoh:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Peringkat MT5Account - sudah membuka pembalut respons protobuf secara dalaman
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Mengembalikan: float (cth., 10000.0)
# NOTA: Kaedah ini secara dalaman mengekstrak res.data.requested_value sebelum mengembalikan

# Peringkat MT5Service - hasil sama, hanya nama kaedah berbeza
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Mengembalikan: float (cth., 10000.0)
```

**Kedua-dua MT5Account dan MT5Service mengembalikan jenis Python yang bersih (float, int, str), bukan objek protobuf.**

---

### ℹ️ Kod Pulangan

Kod pulangan protobuf yang menunjukkan kejayaan/kegagalan operasi.

**Kod biasa:**

- **10009** = Berjaya (TRADE_RETCODE_DONE)
- **10008** = Pending order diletakkan (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Permintaan ditolak
- **10013** = Permintaan tidak sah
- **10014** = Volume tidak sah
- **10015** = Harga tidak sah
- **10016** = Stops tidak sah
- **10018** = Pasaran ditutup
- **10019** = Wang tidak mencukupi
- **10031** = Tiada sambungan ke pelayan dagangan

**Sentiasa semak returned_code dalam operasi dagangan.**

**Contoh:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Dagangan berjaya! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Wang tidak mencukupi")
else:
    print(f"Dagangan gagal: kod {result.returned_code}")
```

**Dokumentasi:** [Rujukan Kod Pulangan](RETURN_CODES_REFERENCE.md)

---

### 📡 Corak Penstriman
Stream data masa nyata menggunakan async generator.

**Kaedah penstriman:**
```python
# Striming data tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Pembersihan automatik

# Striming peristiwa dagangan
async for trade_data in account.on_trade():
    print(f"Jenis: {trade_data.type}")
    if trade_data.event_data:
        print(f"Order baharu: {len(trade_data.event_data.new_orders)}")

# Striming keuntungan posisi (tinjau setiap 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Peraturan kritikal:**

- Guna `async for` untuk menggunakan stream
- Break untuk menghentikan stream (pembersihan automatik)
- Tiada pembersihan manual diperlukan
- Boleh guna asyncio.timeout untuk had masa (Python 3.11+)

**Dengan tamat masa:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # maksimum 60 saat
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 dan lebih awal - guna asyncio.wait_for sebaliknya
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentasi:** [Pengurusan Stream gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Istilah Dagangan

### Istilah Dagangan Asas

Konsep dagangan teras yang setiap pedagang mesti fahami sebelum bekerja dengan MT5.

| Istilah | Penerangan | Contoh / Butiran |
|------|-------------|-------------------|
| **Bid** | Harga di mana broker **membeli** daripada anda (anda **menjual** pada Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Harga di mana broker **menjual** kepada anda (anda **membeli** pada Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Perbezaan antara Ask dan Bid (komisen broker) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Membuka posisi BUY (untung apabila harga naik) | Buy EURUSD pada 1.10000, tutup pada 1.10050 = +50 pips keuntungan |
| **Short / Sell** | Membuka posisi SELL (untung apabila harga turun) | Sell EURUSD pada 1.10000, tutup pada 1.09950 = +50 pips keuntungan |
| **Position** | Dagangan terbuka (BUY atau SELL) yang boleh menghasilkan keuntungan atau kerugian | BUY 0.1 lot EURUSD pada 1.10000 (kini dalam keuntungan +$50) |
| **Order** | Arahan untuk membuka posisi | Market Order (serta-merta), Pending Order (pada harga tertentu) |
| **Market Order** | Order yang dilaksanakan serta-merta pada harga semasa | BUY EURUSD pada harga Ask semasa |
| **Pending Order** | Order yang dicetuskan secara automatik apabila harga mencapai tahap | BUY LIMIT pada 1.09950 (apabila harga jatuh ke tahap itu) |
| **Lot / Volume** | Saiz posisi (1 lot = 100,000 unit mata wang asas) | 0.01 lot = 1,000 unit (micro lot) |
| **Stop Loss (SL)** | Tahap harga untuk jalan keluar penghadan kerugian automatik | SL pada 1.09950 menghadkan kerugian kepada 50 pips |
| **Take Profit (TP)** | Tahap harga untuk jalan keluar pengambilan keuntungan automatik | TP pada 1.10050 mengunci keuntungan 50 pips |
| **Pip** | Unit standard pergerakan harga (0.0001 untuk kebanyakan forex) | EURUSD: 1.10000 kepada 1.10001 = 1 pip |
| **Point** | Pergerakan harga terkecil (1 tick) | Untuk broker 5-digit: 1 pip = 10 points |
| **Leverage** | Modal dipinjam daripada broker (cth., 1:100) | Dengan 1:100, anda mengawal $100,000 dengan margin $1,000 |
| **Margin** | Dana dikunci sebagai cagaran untuk posisi terbuka | Buka 1 lot EURUSD dengan leveraj 1:100 = margin $1,000 |
| **Free Margin** | Dana tersedia untuk membuka posisi baharu | Baki $10,000 - Margin $1,000 = Margin bebas $9,000 |
| **Balance** | Dana akaun tanpa mengambil kira posisi terbuka | Deposit awal + keuntungan/kerugian dagangan tertutup |
| **Equity** | Nilai akaun semasa (Baki +/- keuntungan/kerugian terapung) | Baki $10,000 + keuntungan terapung $500 = Equity $10,500 |
| **Floating P/L** | Keuntungan/kerugian belum direalisasi bagi posisi terbuka | Posisi kini dalam keuntungan +$50 (belum ditutup) |
| **Margin Level** | Nisbah Equity kepada Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Amaran apabila Tahap Margin jatuh di bawah ambang | Broker memberi amaran pada Tahap Margin 100% |
| **Stop Out** | Penutupan paksa posisi apabila Tahap Margin kritikal rendah | Broker menutup posisi pada Tahap Margin 50% |
| **Drawdown** | Penurunan daripada baki/equity puncak | Puncak $11,000 kepada Semasa $10,000 = drawdown $1,000 (9.09%) |
| **Slippage** | Perbezaan antara harga dijangka dan dilaksanakan | Diminta 1.10000, dilaksanakan pada 1.10003 = slippage 3 pips |

**Kritikal untuk penggunaan API:**

```python
# Dapatkan harga
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Dapatkan keadaan akaun
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Buka posisi
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Tutup posisi
await sugar.close_position(buy_ticket)

# Ubah suai SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Jumlah Risiko
Jumlah dolar yang anda sanggup risikokan jika Stop Loss kena.

**Contoh:** Risiko $50 setiap dagangan bermaksud jika SL kena, anda kehilangan tepat $50.

**Digunakan dalam:**

```python
# Kira volume untuk risiko 2% dengan SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Buka dengan pengiraan berasaskan risiko
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risiko tepat 2% daripada baki
```

---

### Breakeven
Mengalihkan Stop Loss ke harga kemasukan untuk menghapuskan risiko.

**Contoh:**

- Kemasukan: BUY pada 1.10000
- Harga naik ke 1.10050 (+50 pips keuntungan)
- Alihkan SL dari 1.09950 ke 1.10000 (breakeven)
- Kini bebas risiko: kes paling teruk = breakeven

**Pelaksanaan:**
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
Strategi yang meletakkan berbilang pending order pada selang yang sama di atas dan di bawah harga semasa.

**Cara ia berfungsi:**

1. Letakkan order Buy Limit di bawah harga semasa (cth., setiap 20 pips)
2. Letakkan order Sell Limit di atas harga semasa (cth., setiap 20 pips)
3. Apabila harga berayun, order dicetuskan dan ditutup pada TP
4. Berfungsi terbaik dalam pasaran mendatar

**Contoh:**
```
Harga: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Pelaksanaan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Tukar pips kepada points

    # Buy Limit di bawah Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit di atas Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**AMARAN:** Volatiliti tinggi boleh mencetuskan banyak order, meningkatkan pendedahan.

---

### Scalping
Strategi dagangan pantas dengan keuntungan kecil (5-25 pips) dan stop ketat (10-20 pips).

**Ciri-ciri:**

- Masa pegangan sangat pendek (saat-minit)
- Kadar menang tinggi, keuntungan kecil setiap dagangan
- Risiko:Ganjaran biasanya 1:1 hingga 1:2
- Memerlukan spread yang rendah

**Pelaksanaan:**
```python
# Scalp dengan SL 10 pip, TP 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Meletakkan order pada kedua-dua belah harga sebelum peristiwa berita utama.

**Cara ia berfungsi:**

1. Sebelum berita: Letakkan Buy Stop di atas + Sell Stop di bawah
2. Berita dikeluarkan: Harga menembus dalam satu arah
3. Satu order dicetuskan, batalkan yang satu lagi
4. Tangkap lonjakan volatiliti

**Contoh:**
```
Harga semasa: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Berita -> Harga melonjak ke 1.10050 -> Buy Stop dicetuskan -> Batalkan Sell Stop
```

**Pelaksanaan:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... tunggu berita ...

# NOTA: MT5Sugar tidak mempunyai kaedah delete_order
# Untuk membatalkan pending order, guna kaedah peringkat MT5Service atau MT5Account
```

**AMARAN:** Slippage semasa berita boleh mencetuskan kedua-dua order.

---

### Had Volume
Sekatan broker ke atas saiz posisi.

**Dapatkan melalui:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Digunakan untuk:** Pengesahan volume.

**Pengesahan:**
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

    # Bundarkan kepada langkah
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Istilah Konfigurasi

### settings.json

Contoh membaca konfigurasinya daripada **`examples/0_common/settings.json`** — JSON biasa yang dimuatkan oleh `load_settings()` dalam `examples/0_common/demo_helpers.py`. Tiada lapisan `.env` / pemboleh ubah persekitaran dalam projek ini.

**Medan:**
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

- **Wajib** (disahkan oleh `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Pilihan:** `api_key` — jatuh balik kepada pemboleh ubah persekitaran `MRPC_API_KEY`, kemudian kepada `"TRIAL"`.
- `host`, `port` dan `test_volume` disimpan sebagai rujukan tetapi **tidak** dibaca oleh `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` ialah alamat gateway MetaRPC; `mt_cluster` ialah nama pelayan MT5 yang dihantar kepada `connect_by_server_name()`.

**Penggunaan:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # membaca settings.json
account = await create_and_connect_mt5(config)  # membina MT5Account, kemudian connect_by_server_name(server_name=config["mt_cluster"])
```

**AMARAN:** `settings.json` menyimpan kelayakan sebenar — jauhkan ia daripada git (tambah ke `.gitignore`).

---

## Istilah Merentas Komponen

### Operasi Berkelompok
Melaksanakan tindakan merentas berbilang posisi/order sekali gus.

**Kaedah (MT5Sugar):**
```python
# Tutup semua posisi
count = await sugar.close_all_positions()          # Semua posisi
count = await sugar.close_all_positions("EURUSD")  # Mengikut simbol sahaja
```

**Nota:** Untuk memadam pending order, guna kaedah peringkat MT5Service atau MT5Account.

**Kes penggunaan:** Jalan keluar kecemasan, pembersihan akhir sesi, set semula strategi.

---

### 📝 Pertanyaan Sejarah
Mendapatkan semula order dan posisi lepas untuk analisis.

**Kaedah (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan sejarah order
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Dapatkan sejarah posisi
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Kes penggunaan:** Analisis prestasi, log dagangan, pengesahan strategi.

---

### Projek Pendidikan

Contoh dan pembantu PyMT5 adalah bahan pendidikan dan demonstrasi API, BUKAN sistem dagangan pengeluaran.

**Implikasi:**

- Kaji kod dan corak (YA)
- Ubah suai untuk keperluan anda (YA)
- Uji pada akaun demo (YA)
- Guna sebagai templat untuk membina strategi anda (YA)
- Jangan guna seadanya dengan wang sebenar (TIDAK)
- Jangan jangkakan pengurusan risiko gred pengeluaran (TIDAK)
- Jangan jangkakan pengendalian error yang betul untuk semua kes tepi (TIDAK)

**Ingat:** Ini adalah contoh pendidikan, bukan sistem pengeluaran yang teruji lasak.

---

## Corak Khusus Python

### Pengendalian Pengecualian
Mekanisme pengendalian error Python untuk error API.

**Pengecualian tersuai:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Sambungan gagal: {e}")
except ApiExceptionMT5 as e:
    print(f"Error API: {e}")
```

**Error operasi dagangan:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Posisi dibuka: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar membangkitkan RuntimeError jika returned_code != 10009
    print(f"Dagangan gagal: {e}")
except Exception as e:
    print(f"Error tidak dijangka: {e}")
```

---

### Petunjuk Jenis
Penaipan statik pilihan Python untuk sokongan IDE yang lebih baik.

**Semua kod PyMT5 menggunakan petunjuk jenis:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Dapatkan baki akaun."""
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
    """Buka posisi BUY pada harga pasaran.

    Returns:
        int: Nombor ticket
    """
    pass
```

**Manfaat:**

- Autolengkap IDE
- Semakan jenis statik (mypy)
- Dokumentasi lebih baik
- Tangkap error sebelum runtime

---

### 🧱 Enums
Jenis penghitungan Python untuk pemalar bernama.

**PyMT5 menggunakan enum dan bukannya nombor ajaib:**
```python
# Enum MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enum protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Dan bukannya nombor ajaib
order_type = OrderType.BUY  # Bukan 0
period = Period.TODAY       # Bukan 0

# Properties simbol
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Bukan 1
)

# Properties akaun
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Bukan 0
)
```

**Dokumentasi:** [Rujukan Penggunaan Enums](ENUMS_USAGE_REFERENCE.md)

---

## Lihat Juga

- **[Gambaran Keseluruhan Master MT5Account](../MT5Account/MT5Account.Master.Overview.md)** - Rujukan API peringkat rendah yang lengkap
- **[Gambaran Keseluruhan API MT5Service](../MT5Service/MT5Service.Overview.md)** - API pembalut peringkat pertengahan
- **[Rujukan API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar peringkat tinggi
- **[Pengurusan Stream gRPC](GRPC_STREAM_MANAGEMENT.md)** - Panduan untuk langganan penstriman
- **[Rujukan Kod Pulangan](RETURN_CODES_REFERENCE.md)** - Rujukan lengkap kod pulangan
- **[Panduan Sandbox Kod Pengguna](USERCODE_SANDBOX_GUIDE.md)** - Cara menulis kod tersuai
- **[Projek Pertama Anda](Your_First_Project.md)** - Panduan persediaan dan permulaan pantas
- **[Rujukan Penggunaan Enums](ENUMS_USAGE_REFERENCE.md)** - Semua enum yang tersedia
- **[Panduan Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** - Teroka jenis protobuf

---

"Berdagang dengan selamat, kodkan dengan bersih, dan semoga fungsi async anda sentiasa await dengan anggun."
