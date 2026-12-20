# MT5Account - Symbol Information - Gambaran Keseluruhan

> Harga simbol, sifat, parameter, dan syarat dagangan. Tanya sifat individu atau dapatkan data simbol lengkap.

## 📁 Apa yang berada di sini

* **[symbols_total](./symbols_total.md)** - **bilangan** simbol yang tersedia.
* **[symbol_exist](./symbol_exist.md)** - **semak sama ada simbol wujud** pada platform.
* **[symbol_name](./symbol_name.md)** - **dapatkan nama simbol** mengikut kedudukan indeks.
* **[symbol_select](./symbol_select.md)** - **tambah/buang simbol** daripada Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **semak sama ada data simbol** diselaraskan.
* **[symbol_info_double](./symbol_info_double.md)** - **sifat double tunggal** (BID, ASK, POINT, dll.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **sifat integer tunggal** (DIGITS, SPREAD, dll.).
* **[symbol_info_string](./symbol_info_string.md)** - **sifat string tunggal** (DESCRIPTION, CURRENCY_BASE, dll.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **data tick semasa** (BID, ASK, volume, masa).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **kadar margin** untuk simbol dan jenis order.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **masa sesi sebut harga** untuk hari dalam minggu.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **masa sesi dagangan** untuk hari dalam minggu.
* **[symbol_params_many](./symbol_params_many.md)** - **semua parameter simbol sekali gus** (DISYORKAN untuk berbilang sifat).

---

## 📚 Tutorial langkah demi langkah

Mahukan penjelasan terperinci dengan pecahan kod baris demi baris? Semak panduan ini:

* **[symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Bahasa mudah

* **symbols_total** - berapa banyak simbol yang tersedia (semua atau Market Watch sahaja).
* **symbol_exist** - semak sama ada nama simbol sah.
* **symbol_name** - dapatkan nama simbol mengikut nombor kedudukan.
* **symbol_select** - tunjuk/sembunyi simbol dalam Market Watch.
* **symbol_is_synchronized** - sahkan data simbol terkini.
* **symbol_info_double** - dapatkan satu nilai berangka (harga, spread, dll.).
* **symbol_info_integer** - dapatkan satu nilai integer (digit, titik spread, dll.).
* **symbol_info_string** - dapatkan satu nilai teks (keterangan, mata wang, dll.).
* **symbol_info_tick** - dapatkan snapshot harga semasa.
* **symbol_info_margin_rate** - dapatkan keperluan margin.
* **symbol_info_session_quote/trade** - dapatkan waktu dagangan.
* **symbol_params_many** - dapatkan SEMUA sifat dalam satu panggilan (paling cekap).

> Peraturan umum: perlukan **semua sifat** - `symbol_params_many()` (DISYORKAN); perlukan **satu sifat** - `symbol_info_*`; perlukan **harga semasa** - `symbol_info_tick()`.

---

## Pilihan pantas

| Jika anda perlukan                                   | Guna                          | Mengembalikan              | Input utama                         |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Bilangan simbol                                      | `symbols_total`               | SymbolsTotalData (bilangan)| selected_only (bool)                |
| Semak simbol wujud                                   | `symbol_exist`                | SymbolExistData (bool)     | nama simbol                         |
| Nama simbol mengikut kedudukan                       | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Tambah/buang daripada Market Watch                   | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Semak data diselaraskan                              | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | nama simbol                         |
| Nilai double tunggal                                 | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, enum sifat                  |
| Nilai integer tunggal                                | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, enum sifat                  |
| Nilai string tunggal                                 | `symbol_info_string`          | SymbolInfoStringData       | symbol, enum sifat                  |
| Tick semasa (BID/ASK/volume)                         | `symbol_info_tick`            | MrpcMqlTick                | nama simbol                         |
| Kadar margin                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Masa sesi sebut harga                                | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Masa sesi dagangan                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| SEMUA parameter simbol (DISYORKAN)                   | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (pilihan), penomboran halaman |

---

## ℹ️ Rujukan silang & perangkap

* **symbol_params_many** - DISYORKAN untuk mendapatkan berbilang sifat (satu panggilan berbanding banyak).
* **BID vs ASK** - BID ialah harga jual, ASK ialah harga beli. Spread = ASK - BID.
* **DIGITS** - bilangan tempat perpuluhan untuk simbol (cth. 5 untuk EURUSD = 1.12345).
* **SPREAD** - spread semasa dalam points, bukan pips (untuk 5-digit: 1 pip = 10 points).
* **Market Watch** - simbol mesti berada dalam Market Watch untuk mendapatkan harga.
* **Penyelarasan** - semak `symbol_is_synchronized()` sebelum berdagang.
* **Masa sesi** - dikembalikan dalam saat dari tengah malam (tukar kepada jam:minit).
* **Data tick** - guna `symbol_info_tick()` untuk snapshot harga masa nyata.

---

## 🟢 Potongan kod minimum

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dapatkan parameter simbol lengkap (DISYORKAN)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Dapatkan tick semasa
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Dapatkan sifat tertentu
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
# Semak sama ada simbol wujud
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD wujud ({'custom' if data.is_custom else 'standard'})")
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
# Tambah simbol ke Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Simbol ditambah ke Market Watch")
```

```python
# Kira spread dalam pips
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

print(f"Jumlah simbol: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Dapatkan kadar margin
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial margin: {rates.initial_margin_rate}")
print(f"Maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# Semak waktu dagangan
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

print(f"Dagangan Isnin: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Lihat juga

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - dapatkan baki, Equity, leveraj akaun
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - urus posisi dan order terbuka
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - letak dan urus dagangan
