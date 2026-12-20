# MT5Sugar - Ikhtisar Utama

> Metode kemudahan tingkat tinggi untuk otomatisasi trading MetaTrader 5 di Python

**MT5Sugar** membungkus sebuah instance `MT5Service` (komposisi, bukan pewarisan) dan menambahkan metode praktis untuk:

- Penentuan ukuran posisi berbasis risiko (persentase risiko, SL/TP berbasis pip)
- Normalisasi volume dan harga secara otomatis
- Operasi massal (menutup semua posisi, mengelola banyak trade)
- Analisis historis dan statistik
- Validasi sebelum trading dan pemeriksaan margin
- Pemantauan P/L secara real-time dan pelacakan posisi
- Manajemen koneksi yang disederhanakan

---

## Navigasi berdasarkan Kategori

### 🔌 [01] KONEKSI

**Terhubung ke terminal MT5 dan periksa status koneksi**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `quick_connect()` | Terhubung menggunakan nama cluster (DIREKOMENDASIKAN) | [Dokumen](1.%20Connection/quick_connect.md) |
| `is_connected()` | Periksa apakah terhubung ke MT5 | [Dokumen](1.%20Connection/is_connected.md) |
| `ping()` | Verifikasi koneksi masih aktif | [Dokumen](1.%20Connection/ping.md) |

---

### 💰 [02] PROPERTI AKUN

**Akses cepat ke saldo akun dan metrik margin**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `get_balance()` | Saldo akun (hanya keuntungan yang terealisasi) | [Dokumen](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity saat ini (saldo + P/L mengambang) | [Dokumen](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margin yang sedang digunakan | [Dokumen](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margin bebas yang tersedia untuk posisi baru | [Dokumen](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Persentase level margin (Equity / Margin x 100) | [Dokumen](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Total keuntungan/kerugian mengambang dari semua posisi terbuka | [Dokumen](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Snapshot akun lengkap dalam satu panggilan | [Dokumen](2.%20Account_Properties/get_account_info.md) |

**Sintaks properti:**

- `balance` -- properti async, setara dengan `get_balance()` | [Dokumen](2.%20Account_Properties/balance_property.md)

**Struktur data:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] HARGA DAN KUOTASI

**Bekerja dengan harga pasar saat ini**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `get_bid()` | Harga BID simbol saat ini | [Dokumen](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Harga ASK simbol saat ini | [Dokumen](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread saat ini (ASK - BID) dalam satuan harga | [Dokumen](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Snapshot harga lengkap (bid, ask, spread, time) | [Dokumen](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Menunggu harga valid dengan timeout | [Dokumen](3.%20Prices_Quotes/wait_for_price.md) |

**Struktur data:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] TRADING SEDERHANA

**Memasang order pasar dan order tertunda tanpa SL/TP**

#### Order Pasar

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `buy_market()` | BUY pada harga ASK saat ini | [Dokumen](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL pada harga BID saat ini | [Dokumen](4.%20Simple_Trading/sell_market.md) |

#### Order Tertunda

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- beli di bawah harga saat ini | [Dokumen](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- jual di atas harga saat ini | [Dokumen](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- beli di atas harga saat ini (breakout) | [Dokumen](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- jual di bawah harga saat ini (breakdown) | [Dokumen](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING DENGAN SL/TP

**Memasang order dengan Stop Loss dan Take Profit dalam satu panggilan**

Mendukung nilai harga absolut maupun notasi berbasis pip melalui parameter `sl_pips` / `tp_pips`.

#### Order Pasar dengan SL/TP

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY dengan SL/TP (harga atau pip) | [Dokumen](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL dengan SL/TP (harga atau pip) | [Dokumen](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Order Tertunda dengan SL/TP

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit dengan SL/TP | [Dokumen](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit dengan SL/TP | [Dokumen](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Contoh:**
```python
# BUY EURUSD: SL 50 pip, TP 100 pip (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] MANAJEMEN POSISI

**Modifikasi dan tutup posisi yang sudah ada**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `close_position()` | Menutup seluruh posisi berdasarkan ticket | [Dokumen](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Penutupan sebagian dengan volume yang ditentukan | [Dokumen](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Menutup semua posisi terbuka (opsional berdasarkan simbol) | [Dokumen](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifikasi SL dan/atau TP (berikan None untuk mempertahankan) | [Dokumen](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifikasi hanya Stop Loss | [Dokumen](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifikasi hanya Take Profit | [Dokumen](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMASI POSISI

**Query dan analisis posisi terbuka**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `get_open_positions()` | Mendapatkan semua posisi terbuka | [Dokumen](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Mendapatkan posisi tertentu berdasarkan ticket (None jika tidak ditemukan) | [Dokumen](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Mendapatkan semua posisi untuk simbol tertentu | [Dokumen](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Memeriksa apakah ada posisi (opsional berdasarkan simbol) | [Dokumen](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Jumlah total posisi terbuka | [Dokumen](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Total P/L mengambang dari semua posisi | [Dokumen](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L mengambang untuk simbol tertentu | [Dokumen](7.%20Position_Information/get_profit_by_symbol.md) |

**Struktur data:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] RIWAYAT DAN STATISTIK

**Mengambil riwayat trading dan analitik kinerja**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `get_deals()` | Posisi yang ditutup untuk periode tertentu | [Dokumen](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Total P/L terealisasi untuk periode tertentu | [Dokumen](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Statistik harian yang komprehensif | [Dokumen](8.%20History_Statistics/get_daily_stats.md) |

**Wrapper praktis untuk `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (Senin sampai sekarang)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrapper praktis untuk `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Struktur data:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] INFORMASI SIMBOL

**Properti simbol dan kondisi trading**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `get_symbol_info()` | Parameter simbol lengkap dalam satu panggilan | [Dokumen](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Daftar semua simbol yang tersedia di broker | [Dokumen](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Memeriksa apakah simbol ada dan tersedia | [Dokumen](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Jarak SL/TP minimum dalam points | [Dokumen](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Presisi desimal untuk harga simbol | [Dokumen](9.%20Symbol_Information/get_symbol_digits.md) |

**Struktur data:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] MANAJEMEN RISIKO

**Penentuan ukuran posisi, perhitungan margin, dan validasi sebelum trading**

| Metode | Deskripsi | Dokumentasi |
|--------|-------------|---------------|
| `calculate_position_size()` | Menghitung ukuran lot secara otomatis berdasarkan persen risiko | [Dokumen](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin yang dibutuhkan untuk posisi tertentu | [Dokumen](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validasi lengkap sebelum trading melalui MT5 order_check | [Dokumen](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume maksimum yang dapat ditradingkan untuk simbol | [Dokumen](10.%20Risk_Management/get_max_lot_size.md) |

**Contoh:**
```python
# Hitung ukuran lot otomatis untuk risiko 2% dengan SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Kasus Penggunaan Umum

### 1. Order pasar sederhana
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posisi dibuka: #{ticket}")
```

### 2. Order pasar dengan SL/TP dalam pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} dibuka (R:R 1:2)")
```

### 3. Penentuan ukuran posisi berbasis risiko
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risiko 2% dari saldo
sl_pips = 50            # stop loss 50 pip

# Hitung ukuran lot secara otomatis
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Validasi sebelum trading
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Tidak dapat trading: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posisi #{ticket} dibuka (risiko {risk_percent}%)")
```

### 4. Alur kerja trading lengkap
```python
# Langkah 1: Terhubung
await sugar.quick_connect("FxPro-MT5 Demo")

# Langkah 2: Periksa simbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Simbol tidak tersedia")

# Langkah 3: Hitung ukuran posisi (risiko 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Langkah 4: Validasi
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Tidak dapat trading: {reason}")

# Langkah 5: Trading
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posisi #{ticket} dibuka")
```

### 5. Memantau posisi dan menutup saat drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P/L mengambang: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- menutup semua posisi")
    closed_count = await sugar.close_all_positions()
    print(f"Menutup {closed_count} posisi")
```

### 6. Laporan kinerja harian
```python
info = await sugar.get_account_info()
print(f"Akun: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Hari ini -- Deal: {stats.deals_count}, Keuntungan: ${stats.profit:.2f}")
```

### 7. Analisis khusus simbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} memiliki posisi terbuka: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L mengambang: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Menutup {closed} posisi untuk {symbol}")
```

### 8. Order tertunda dengan validasi
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Dapatkan harga saat ini
price_info = await sugar.get_price_info(symbol)
print(f"Bid saat ini: {price_info.bid}, ask: {price_info.ask}")

# Validasi margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Margin tidak cukup")

# Pasang Buy Limit di bawah harga saat ini
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit dipasang: #{ticket}")
```

### 9. Pelacakan kinerja mingguan
```python
deals = await sugar.get_deals_this_week()
print(f"Trade minggu ini: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Tingkat kemenangan: {win_rate:.1f}%")
    print(f"Total keuntungan: ${total_profit:.2f}")
```

### 10. Portofolio multi-simbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATUS PORTOFOLIO")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posisi, P/L: ${profit:.2f}")

print(f"\nTotal P/L mengambang: ${total_floating:.2f}")
```

---

## Dokumentasi Terkait

- **MT5Account** -- Metode gRPC/Proto tingkat rendah | [Ikhtisar MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Lapisan layanan tingkat menengah | [Ikhtisar MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dokumen ini) -- Metode kemudahan tingkat tinggi

---

## Arsitektur

```
MT5Sugar (Tingkat tinggi)  <-- Anda di sini
    |  Trading yang disederhanakan, manajemen risiko, analitik
    v
MT5Service (Tingkat menengah)
    |  Konversi tipe, manajemen timeout
    v
MT5Account (Tingkat rendah)
    |  Panggilan gRPC/Protobuf langsung
    v
Terminal MetaTrader 5
```

**Perbandingan Lapisan:**

| Fitur | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Kompleksitas | Proto tingkat rendah | Tipe tingkat menengah | Kemudahan tingkat tinggi |
| Kurva pembelajaran | Curam | Sedang | Landai |
| Verbositas | Tinggi | Sedang | Rendah |
| Manajemen risiko | Manual | Manual | Bawaan |
| Penentuan ukuran posisi | Manual | Manual | Otomatis |
| SL/TP | Hanya harga | Hanya harga | Pip atau harga |
| Kasus penggunaan | Wrapper kustom | Aplikasi standar | Bot trading |

---

## Konvensi

- Semua metode bersifat async -- selalu gunakan `await`
- Harga selalu absolut (mis. 1.08500), bukan relatif
- Volume selalu dalam lots (mis. 0.1), bukan satuan mata uang
- **Points** -- kenaikan harga minimum (untuk 5 digit: 0.00001)
- **Pips** -- satuan standar trader (untuk 5 digit: 1 pip = 10 points = 0.0001)
- Parameter `sl_pips` / `tp_pips` menerima pips
- `get_min_stop_level()` mengembalikan points (bukan pips)
- Timeout sudah bawaan (biasanya 5 detik) -- tidak perlu ditentukan
- Semua waktu adalah waktu server MT5 (bukan waktu lokal)
- Nama simbol bersifat case-sensitive -- gunakan huruf besar (mis. "EURUSD")
- `get_profit()` mengembalikan keuntungan kotor -- tidak mengurangi komisi/swap. Gunakan `get_daily_stats()` untuk nilai bersih
- `get_deals()` mengembalikan hingga 10,000 posisi per permintaan -- bagi rentang tanggal yang besar

---

## Praktik Terbaik

### Manajemen Risiko

```python
# SELALU gunakan calculate_position_size untuk trading berbasis risiko
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Bagus

# Jangan gunakan ukuran lot tetap -- tidak menyesuaikan dengan ukuran akun
# volume = 0.1  # Buruk
```

### Validasi Sebelum Trading

```python
# SELALU validasi sebelum trading
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Tidak dapat trading: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Penanganan Error

```python
# SELALU periksa error
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Berhasil: #{ticket}")
except RuntimeError as e:
    print(f"Trade gagal: {e}")
```

### Gunakan Metode Berbasis Pip

```python
# Utamakan notasi berbasis pip (lebih intuitif)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Bagus

# Daripada menghitung harga secara manual (rawan error)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Buruk -- perhitungan manual
```

### Manajemen Koneksi

```python
# Periksa koneksi sebelum trading
if not sugar.is_connected():  # is_connected() bersifat sinkron (tanpa await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifikasi dengan ping
if not await sugar.ping():
    raise RuntimeError("Koneksi terputus")
```

---

## Mulai Cepat

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Buat instance
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Terhubung
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Hitung ukuran posisi (risiko 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validasi
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Tidak dapat trading: {reason}")

    # 5. Trading dengan pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posisi #{ticket} dibuka")
    print(f"Risiko: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Mulailah dengan `buy_market_with_sltp()`, `calculate_position_size()`, dan `can_open_position()` -- tiga metode ini mencakup 80% kebutuhan trading.
