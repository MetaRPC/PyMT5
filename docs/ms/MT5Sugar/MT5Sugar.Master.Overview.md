# MT5Sugar - Gambaran Keseluruhan Induk

> Kaedah mudah peringkat tinggi untuk automasi dagangan MetaTrader 5 dalam Python

**MT5Sugar** membalut satu tika `MT5Service` (komposisi, bukan pewarisan) dan menambah kaedah mudah untuk:

- Penentuan saiz posisi berasaskan risiko (risiko peratusan, SL/TP berasaskan pip)
- Penormalan volume dan harga automatik
- Operasi pukal (tutup semua posisi, urus berbilang dagangan)
- Analisis sejarah dan statistik
- Pengesahan pra-dagangan dan pemeriksaan margin
- Pemantauan P/L masa nyata dan penjejakan posisi
- Pengurusan sambungan dipermudahkan

---

## Navigasi mengikut Kategori

### 🔌 [01] SAMBUNGAN

**Sambung ke terminal MT5 dan semak status sambungan**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `quick_connect()` | Sambung menggunakan nama kluster (DISYORKAN) | [Dok](1.%20Connection/quick_connect.md) |
| `is_connected()` | Semak sama ada bersambung ke MT5 | [Dok](1.%20Connection/is_connected.md) |
| `ping()` | Sahkan sambungan masih hidup | [Dok](1.%20Connection/ping.md) |

---

### 💰 [02] CIRI-CIRI AKAUN

**Akses pantas kepada baki akaun dan metrik margin**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `get_balance()` | Baki akaun (keuntungan direalisasi sahaja) | [Dok](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity semasa (baki + P/L terapung) | [Dok](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margin yang sedang digunakan | [Dok](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margin tersedia untuk posisi baharu | [Dok](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Peratus tahap margin (Equity / Margin x 100) | [Dok](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Jumlah keuntungan/kerugian terapung daripada semua posisi terbuka | [Dok](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Petikan akaun lengkap dalam satu panggilan | [Dok](2.%20Account_Properties/get_account_info.md) |

**Sintaks property:**

- `balance` -- property async, setara dengan `get_balance()` | [Dok](2.%20Account_Properties/balance_property.md)

**Struktur data:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] HARGA DAN SEBUT HARGA

**Bekerja dengan harga pasaran semasa**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `get_bid()` | Harga BID semasa untuk simbol | [Dok](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Harga ASK semasa untuk simbol | [Dok](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread semasa (ASK - BID) dalam unit harga | [Dok](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Petikan harga lengkap (bid, ask, spread, masa) | [Dok](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Tunggu harga sah dengan tamat masa | [Dok](3.%20Prices_Quotes/wait_for_price.md) |

**Struktur data:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] DAGANGAN RINGKAS

**Letak order pasaran dan pending tanpa SL/TP**

#### Order Pasaran

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `buy_market()` | BUY pada harga ASK semasa | [Dok](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL pada harga BID semasa | [Dok](4.%20Simple_Trading/sell_market.md) |

#### Pending Order

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- beli di bawah harga semasa | [Dok](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- jual di atas harga semasa | [Dok](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- beli di atas harga semasa (breakout) | [Dok](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- jual di bawah harga semasa (breakdown) | [Dok](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] DAGANGAN DENGAN SL/TP

**Letak order dengan Stop Loss dan Take Profit dalam satu panggilan**

Menyokong kedua-dua nilai harga mutlak dan notasi berasaskan pip melalui parameter `sl_pips` / `tp_pips`.

#### Order Pasaran dengan SL/TP

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY dengan SL/TP (harga atau pip) | [Dok](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL dengan SL/TP (harga atau pip) | [Dok](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending Order dengan SL/TP

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit dengan SL/TP | [Dok](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit dengan SL/TP | [Dok](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Contoh:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] PENGURUSAN POSISI

**Ubah suai dan tutup posisi sedia ada**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `close_position()` | Tutup keseluruhan posisi mengikut tiket | [Dok](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Tutup separa dengan volume ditentukan | [Dok](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Tutup semua posisi terbuka (pilihan mengikut simbol) | [Dok](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Ubah suai SL dan/atau TP (hantar None untuk kekal) | [Dok](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Ubah suai Stop Loss sahaja | [Dok](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Ubah suai Take Profit sahaja | [Dok](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] MAKLUMAT POSISI

**Tanya dan analisis posisi terbuka**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `get_open_positions()` | Dapatkan semua posisi terbuka | [Dok](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Dapatkan posisi tertentu mengikut tiket (None jika tidak dijumpai) | [Dok](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Dapatkan semua posisi untuk simbol tertentu | [Dok](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Semak sama ada posisi wujud (pilihan mengikut simbol) | [Dok](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Jumlah bilangan posisi terbuka | [Dok](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Jumlah P/L terapung merentasi semua posisi | [Dok](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L terapung untuk simbol tertentu | [Dok](7.%20Position_Information/get_profit_by_symbol.md) |

**Struktur data:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] SEJARAH DAN STATISTIK

**Dapatkan sejarah dagangan dan analitik prestasi**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `get_deals()` | Posisi ditutup untuk tempoh ditentukan | [Dok](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Jumlah P/L direalisasi untuk tempoh ditentukan | [Dok](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Statistik harian menyeluruh | [Dok](8.%20History_Statistics/get_daily_stats.md) |

**Pembalut mudah untuk `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (Isnin hingga sekarang)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Pembalut mudah untuk `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Struktur data:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] MAKLUMAT SIMBOL

**Ciri-ciri simbol dan syarat dagangan**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `get_symbol_info()` | Parameter simbol lengkap dalam satu panggilan | [Dok](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Senarai semua simbol tersedia pada broker | [Dok](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Semak sama ada simbol wujud dan tersedia | [Dok](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Jarak minimum SL/TP dalam points | [Dok](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Ketepatan perpuluhan untuk harga simbol | [Dok](9.%20Symbol_Information/get_symbol_digits.md) |

**Struktur data:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] PENGURUSAN RISIKO

**Penentuan saiz posisi, pengiraan margin, dan pengesahan pra-dagangan**

| Kaedah | Penerangan | Dokumentasi |
|--------|-------------|---------------|
| `calculate_position_size()` | Kira saiz lot secara automatik mengikut peratus risiko | [Dok](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin diperlukan untuk posisi tertentu | [Dok](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Pengesahan pra-dagangan penuh melalui order_check MT5 | [Dok](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume boleh didagang maksimum untuk simbol | [Dok](10.%20Risk_Management/get_max_lot_size.md) |

**Contoh:**
```python
# Kira saiz lot secara automatik untuk risiko 2% dengan 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Kes Penggunaan Lazim

### 1. Order pasaran ringkas
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posisi dibuka: #{ticket}")
```

### 2. Order pasaran dengan SL/TP dalam pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} dibuka (1:2 R:R)")
```

### 3. Penentuan saiz posisi berasaskan risiko
```python
symbol = "EURUSD"
risk_percent = 2.0      # Risiko 2% daripada baki
sl_pips = 50            # stop loss 50 pip

# Kira saiz lot secara automatik
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Sahkan sebelum berdagang
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Tidak boleh berdagang: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posisi #{ticket} dibuka (berisiko {risk_percent}%)")
```

### 4. Aliran kerja dagangan lengkap
```python
# Langkah 1: Sambung
await sugar.quick_connect("FxPro-MT5 Demo")

# Langkah 2: Semak simbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Simbol tidak tersedia")

# Langkah 3: Kira saiz posisi (risiko 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Langkah 4: Sahkan
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Tidak boleh berdagang: {reason}")

# Langkah 5: Berdagang
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posisi #{ticket} dibuka")
```

### 5. Pantau posisi dan tutup apabila drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P/L terapung: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- menutup semua posisi")
    closed_count = await sugar.close_all_positions()
    print(f"Ditutup {closed_count} posisi")
```

### 6. Laporan prestasi harian
```python
info = await sugar.get_account_info()
print(f"Akaun: #{info.login}, Baki: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Hari ini -- Dagangan: {stats.deals_count}, Keuntungan: ${stats.profit:.2f}")
```

### 7. Analisis khusus simbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} mempunyai posisi terbuka: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L terapung: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Ditutup {closed} posisi untuk {symbol}")
```

### 8. Pending order dengan pengesahan
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Dapatkan harga semasa
price_info = await sugar.get_price_info(symbol)
print(f"Bid semasa: {price_info.bid}, ask: {price_info.ask}")

# Sahkan margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Margin tidak mencukupi")

# Letak Buy Limit di bawah harga semasa
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit diletakkan: #{ticket}")
```

### 9. Penjejakan prestasi mingguan
```python
deals = await sugar.get_deals_this_week()
print(f"Dagangan minggu ini: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Kadar menang: {win_rate:.1f}%")
    print(f"Jumlah keuntungan: ${total_profit:.2f}")
```

### 10. Portfolio berbilang simbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATUS PORTFOLIO")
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

print(f"\nJumlah P/L terapung: ${total_floating:.2f}")
```

---

## Dokumentasi Berkaitan

- **MT5Account** -- Kaedah gRPC/Proto peringkat rendah | [Gambaran Keseluruhan MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Lapisan perkhidmatan peringkat pertengahan | [Gambaran Keseluruhan MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dokumen ini) -- Kaedah mudah peringkat tinggi

---

## Seni Bina

```
MT5Sugar (Peringkat tinggi)  <-- Anda di sini
    |  Dagangan dipermudahkan, pengurusan risiko, analitik
    v
MT5Service (Peringkat pertengahan)
    |  Penukaran jenis, pengurusan tamat masa
    v
MT5Account (Peringkat rendah)
    |  Panggilan gRPC/Protobuf langsung
    v
Terminal MetaTrader 5
```

**Perbandingan Lapisan:**

| Ciri | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Kerumitan | Proto peringkat rendah | Bertaip peringkat pertengahan | Kemudahan peringkat tinggi |
| Keluk pembelajaran | Curam | Sederhana | Landai |
| Kepanjangan | Tinggi | Sederhana | Rendah |
| Pengurusan risiko | Manual | Manual | Terbina dalam |
| Penentuan saiz posisi | Manual | Manual | Automatik |
| SL/TP | Harga sahaja | Harga sahaja | Pip atau harga |
| Kes penggunaan | Pembalut tersuai | Apl standard | Bot dagangan |

---

## Konvensyen

- Semua kaedah adalah async -- sentiasa guna `await`
- Harga sentiasa mutlak (cth., 1.08500), bukan relatif
- Volume sentiasa dalam lots (cth., 0.1), bukan unit mata wang
- **Points** -- kenaikan harga minimum (untuk 5-digit: 0.00001)
- **Pips** -- unit pedagang standard (untuk 5-digit: 1 pip = 10 points = 0.0001)
- parameter `sl_pips` / `tp_pips` menerima pips
- `get_min_stop_level()` mengembalikan points (bukan pips)
- Tamat masa terbina dalam (biasanya 5 saat) -- tidak perlu dinyatakan
- Semua masa ialah masa pelayan MT5 (bukan masa tempatan)
- Nama simbol sensitif huruf besar/kecil -- guna huruf besar (cth., "EURUSD")
- `get_profit()` mengembalikan keuntungan kasar -- tidak menolak komisen/swap. Guna `get_daily_stats()` untuk bersih
- `get_deals()` mengembalikan sehingga 10,000 posisi setiap permintaan -- pecahkan julat tarikh yang besar

---

## Amalan Terbaik

### Pengurusan Risiko

```python
# SENTIASA guna calculate_position_size untuk dagangan berasaskan risiko
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Baik

# Jangan guna saiz lot tetap -- tidak berskala dengan saiz akaun
# volume = 0.1  # Buruk
```

### Pengesahan Pra-Dagangan

```python
# SENTIASA sahkan sebelum berdagang
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Tidak boleh berdagang: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Pengendalian Ralat

```python
# SENTIASA semak ralat
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Berjaya: #{ticket}")
except RuntimeError as e:
    print(f"Dagangan gagal: {e}")
```

### Guna Kaedah Berasaskan Pip

```python
# Utamakan notasi berasaskan pip (lebih intuitif)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Baik

# Daripada mengira harga secara manual (terdedah ralat)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Buruk -- pengiraan manual
```

### Pengurusan Sambungan

```python
# Semak sambungan sebelum berdagang
if not sugar.is_connected():  # is_connected() adalah segerak (tiada await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Sahkan dengan ping
if not await sugar.ping():
    raise RuntimeError("Sambungan terputus")
```

---

## Permulaan Pantas

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Cipta tika
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Sambung
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Kira saiz posisi (risiko 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Sahkan
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Tidak boleh berdagang: {reason}")

    # 5. Berdagang dengan pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posisi #{ticket} dibuka")
    print(f"Risiko: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Mulakan dengan `buy_market_with_sltp()`, `calculate_position_size()`, dan `can_open_position()` -- tiga kaedah ini merangkumi 80% keperluan dagangan.
