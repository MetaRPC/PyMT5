# Rujukan Penggunaan ENUM - MT5Account (Python)

> Jadual carian kehadiran ENUM untuk semua kaedah peringkat rendah MT5Account

---

## ✅ Statistik Ringkasan

| Kumpulan Kaedah | Dengan ENUM | Jumlah | Peratusan |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **JUMLAH** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 kaedah)

### 4/4 kaedah menggunakan ENUM (100%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Jumlah: 1 ENUM (3 nilai) | Dapatkan semua data akaun dalam satu panggilan (DISYORKAN) | - | `MrpcEnumAccountTradeMode` (3 nilai) - Jenis akaun: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (14 nilai) | Dapatkan properties double (Balance, Equity, Margin, dll.) | `AccountInfoDoublePropertyType` (14 nilai): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (11 nilai) | Dapatkan properties integer (Login, Leverage, dll.) | `AccountInfoIntegerPropertyType` (11 nilai): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (4 nilai) | Dapatkan properties string (Currency, Company, dll.) | `AccountInfoStringPropertyType` (4 nilai): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 kaedah)

### 7/13 kaedah menggunakan ENUM (54%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Kira jumlah simbol/terpilih | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Semak jika simbol wujud | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Dapatkan nama simbol mengikut indeks | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Tambah/buang simbol dari Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Semak status penyegerakan dengan pelayan | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (60 nilai) | Dapatkan properties double (Bid, Ask, Point, dll.) | `SymbolInfoDoubleProperty` (60 nilai) - Pemilih property | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (37 nilai) | Dapatkan properties integer (Digits, Spread, dll.) | `SymbolInfoIntegerProperty` (37 nilai) - Pemilih property | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (15 nilai) | Dapatkan properties string (Description, dll.) | `SymbolInfoStringProperty` (15 nilai) - Pemilih property | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (9 nilai) | Dapatkan keperluan margin untuk jenis order | `ENUM_ORDER_TYPE` (9 nilai) - Jenis order | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Dapatkan data tick terakhir dengan timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (7 nilai) | Dapatkan masa sesi sebut harga | `BMT5_ENUM_DAY_OF_WEEK` (7 nilai) - Hari dalam minggu | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (7 nilai) | Dapatkan masa sesi dagangan | `BMT5_ENUM_DAY_OF_WEEK` (7 nilai) - Hari dalam minggu | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Jumlah: 14 ENUM | Dapatkan parameter terperinci untuk berbilang simbol | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 nilai) - Mod isih | **13 ENUM dalam SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 kaedah)

### 3/6 kaedah menggunakan ENUM (50%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Kira posisi terbuka | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Jumlah: 7 ENUM | Dapatkan semua order & posisi terbuka | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 nilai) - Mod isih | **6 ENUM:**<br>**Dalam PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Dalam OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Dapatkan hanya nombor ticket (ringan) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Jumlah: 8 ENUM | Dapatkan order bersejarah dengan penomboran halaman | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 nilai) - Mod isih | **7 ENUM:**<br>**Dalam OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Dalam DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Jumlah: 2 ENUM | Dapatkan posisi bersejarah dengan P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 nilai) - Mod isih | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 nilai) - Jenis order |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Dapatkan nilai tick dan saiz untuk simbol | - | - |

---

## 📚 4. Market Depth / DOM (3 kaedah)

### 1/3 kaedah menggunakan ENUM (33%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Langgan kemas kini Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Nyahlanggan dari DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Jumlah: 1 ENUM (4 nilai) | Dapatkan snapshot kedalaman pasaran semasa | - | `BookType` (4 nilai) - Jenis order dalam buku: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 kaedah)

### 6/6 kaedah menggunakan ENUM (100%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Jumlah: 2 ENUM (13 nilai) | Hantar market atau pending order | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 nilai) - Jenis order<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 nilai) - Jangka hayat order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (4 nilai) | Ubah suai parameter order sedia ada | `TMT5_ENUM_ORDER_TYPE_TIME` (4 nilai) - Jangka hayat order | - |
| **order_close** | **[In: 0, Out: 1]**<br>Jumlah: 1 ENUM (3 nilai) | Tutup market atau pending order | - | `MRPC_ORDER_CLOSE_MODE` (3 nilai): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Jumlah: 4 ENUM (23 nilai) | Sahkan order sebelum menghantar | **4 ENUM dalam MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 nilai) - Jenis tindakan dagangan<br>`ENUM_ORDER_TYPE_TF` (9 nilai) - Jenis order<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 nilai) - Polisi pengisian order<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 nilai) - Jangka hayat order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (9 nilai) | Kira margin diperlukan | `ENUM_ORDER_TYPE_TF` (9 nilai) - Jenis order | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Jumlah: 1 ENUM (9 nilai) | Kira potensi keuntungan/kerugian | `ENUM_ORDER_TYPE_TF` (9 nilai) - Jenis order | - |

---

## 📡 6. Streaming Methods (5 kaedah)

### 3/5 kaedah menggunakan ENUM (60%)

| Kaedah | Kiraan ENUM | Penerangan | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Striming data tick (kemas kini Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Jumlah: 11 ENUM (75 nilai) | Striming peristiwa dagangan | - | **1 langsung + 10 dalam struktur bersarang:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - OnTradeData.type<br>2-11. **Dalam struktur bersarang event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Jumlah: 1 ENUM (2 nilai) | Striming kemas kini P&L posisi | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - Jenis peristiwa dalam medan OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Jumlah: 0 ENUM | Striming perubahan ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Jumlah: 9 ENUM (107 nilai) | Striming peristiwa transaksi dagangan | - | **11 medan ENUM daripada 9 jenis unik:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - OnTradeTransactionData.type<br>2-6. **Dalam MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 nilai), SUB_ENUM_ORDER_TYPE (9 nilai), SUB_ENUM_ORDER_STATE (10 nilai), SUB_ENUM_DEAL_TYPE (18 nilai), SUB_ENUM_ORDER_TYPE_TIME (4 nilai)<br>7-10. **Dalam MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 nilai), SUB_ENUM_ORDER_TYPE (9 nilai), SUB_ENUM_ORDER_TYPE_FILLING (4 nilai), SUB_ENUM_ORDER_TYPE_TIME (4 nilai)<br>11. **Dalam MqlTradeResult:** MqlErrorTradeCode (42 nilai) |

---

## Nota Penting

### Akses ENUM Python

Python mengakses ENUM melalui modul protobuf:

**Betul:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Menggunakan ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Salah:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Kes Khas

**1. AccountInfoInteger dan SymbolInfoInteger:**

- Sesetengah properties mengembalikan nilai yang **mewakili ENUM**, tetapi dikembalikan sebagai `int64`

- Ini **BUKAN ENUM bertaip**, hanya nombor!

**2. ReturnedCode:**

- Medan ReturnedCode dalam operasi dagangan **BUKAN ENUM**

- Ia adalah kod pulangan operasi uint32 biasa

---

## Lihat Juga

- [MT5Account — Gambaran Keseluruhan Master](../MT5Account/MT5Account.Master.Overview.md) — semua kaedah peringkat rendah, dikumpulkan (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Rujukan Kod Pulangan](RETURN_CODES_REFERENCE.md) — kod pulangan dagangan (bukan enum).
- [Glosari → Enums](GLOSSARY.md) — cara enum diakses daripada modul protobuf.
