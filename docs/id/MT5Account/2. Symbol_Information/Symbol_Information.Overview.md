# MT5Account - Symbol Information - Ikhtisar

> Harga simbol, properti, parameter, dan kondisi trading. Query properti individual atau dapatkan data simbol lengkap.

## 📁 Apa yang ada di sini

* **[symbols_total](./symbols_total.md)** - **jumlah** simbol yang tersedia.
* **[symbol_exist](./symbol_exist.md)** - **periksa apakah simbol ada** di platform.
* **[symbol_name](./symbol_name.md)** - **dapatkan nama simbol** berdasarkan posisi indeks.
* **[symbol_select](./symbol_select.md)** - **tambah/hapus simbol** dari Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **periksa apakah data simbol** tersinkronisasi.
* **[symbol_info_double](./symbol_info_double.md)** - **satu properti double** (BID, ASK, POINT, dll.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **satu properti integer** (DIGITS, SPREAD, dll.).
* **[symbol_info_string](./symbol_info_string.md)** - **satu properti string** (DESCRIPTION, CURRENCY_BASE, dll.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **data tick saat ini** (BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **margin rates** untuk simbol dan tipe order.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **waktu sesi kuotasi** untuk hari dalam seminggu.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **waktu sesi trading** untuk hari dalam seminggu.
* **[symbol_params_many](./symbol_params_many.md)** - **semua parameter simbol sekaligus** (DIREKOMENDASIKAN untuk banyak properti).

---

## 📚 Tutorial langkah demi langkah

Ingin penjelasan rinci dengan pembahasan kode baris demi baris? Lihat panduan berikut:

* **[symbols_total - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Cara kerjanya](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Bahasa sederhana

* **symbols_total** - berapa banyak simbol yang tersedia (semua atau hanya Market Watch).
* **symbol_exist** - periksa apakah nama simbol valid.
* **symbol_name** - dapatkan nama simbol berdasarkan nomor posisi.
* **symbol_select** - tampilkan/sembunyikan simbol di Market Watch.
* **symbol_is_synchronized** - verifikasi data simbol terkini.
* **symbol_info_double** - dapatkan satu nilai numerik (harga, spread, dll.).
* **symbol_info_integer** - dapatkan satu nilai integer (digits, spread points, dll.).
* **symbol_info_string** - dapatkan satu nilai teks (deskripsi, mata uang, dll.).
* **symbol_info_tick** - dapatkan snapshot harga saat ini.
* **symbol_info_margin_rate** - dapatkan persyaratan margin.
* **symbol_info_session_quote/trade** - dapatkan jam trading.
* **symbol_params_many** - dapatkan SEMUA properti dalam satu panggilan (paling efisien).

> Aturan praktis: butuh **semua properti** - `symbol_params_many()` (DIREKOMENDASIKAN); butuh **satu properti** - `symbol_info_*`; butuh **harga saat ini** - `symbol_info_tick()`.

---

## Pemilihan cepat

| Jika Anda butuh                                      | Gunakan                       | Mengembalikan              | Input utama                         |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Jumlah simbol                                        | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| Periksa simbol ada                                   | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| Nama simbol berdasarkan posisi                       | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Tambah/hapus dari Market Watch                       | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Periksa data tersinkronisasi                         | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| Satu nilai double                                    | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Satu nilai integer                                   | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Satu nilai string                                    | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Tick saat ini (BID/ASK/volume)                       | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| Margin rates                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Waktu sesi kuotasi                                   | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Waktu sesi trading                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| SEMUA parameter simbol (DIREKOMENDASIKAN)            | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (opsional), pagination  |

---

## ℹ️ Referensi silang & jebakan

* **symbol_params_many** - DIREKOMENDASIKAN untuk mendapatkan banyak properti (satu panggilan alih-alih banyak).
* **BID vs ASK** - BID adalah harga jual, ASK adalah harga beli. Spread = ASK - BID.
* **DIGITS** - jumlah tempat desimal untuk simbol (misalnya, 5 untuk EURUSD = 1.12345).
* **SPREAD** - spread saat ini dalam points, bukan pips (untuk 5-digit: 1 pip = 10 points).
* **Market Watch** - simbol harus ada di Market Watch untuk mendapatkan harga.
* **Sinkronisasi** - periksa `symbol_is_synchronized()` sebelum trading.
* **Waktu sesi** - dikembalikan dalam detik dari tengah malam (konversi ke jam:menit).
* **Data tick** - gunakan `symbol_info_tick()` untuk snapshot harga real-time.

---

## 🟢 Cuplikan minimal

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan parameter simbol lengkap (DIREKOMENDASIKAN)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Dapatkan tick saat ini
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Dapatkan properti tertentu
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Periksa apakah simbol ada
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD ada ({'custom' if data.is_custom else 'standard'})")
```

```python
# Dapatkan semua simbol Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Simbol Market Watch: {symbols}")
```

```python
# Tambahkan simbol ke Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Simbol ditambahkan ke Market Watch")
```

```python
# Hitung spread dalam pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Dapatkan semua simbol dengan parameter
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Total simbol: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Dapatkan margin rates
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial margin: {rates.initial_margin_rate}")
print(f"Maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# Periksa jam trading
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Trading Senin: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Lihat juga

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - dapatkan saldo akun, Equity, leverage
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - kelola posisi dan order terbuka
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - tempatkan dan kelola trade
