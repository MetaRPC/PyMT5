# Referensi Penggunaan ENUM - MT5Account (Python)

> Tabel pencarian keberadaan ENUM untuk semua metode tingkat rendah MT5Account

---

## ✅ Statistik Ringkasan

| Grup Metode | Dengan ENUM | Total | Persentase |
|--------------|------------|-------|------------|
| **Informasi Akun** | 4 | 4 | 100% |
| **Informasi Simbol** | 7 | 13 | 54% |
| **Posisi & Order** | 3 | 6 | 50% |
| **Kedalaman Pasar/DOM** | 1 | 3 | 33% |
| **Operasi Trading** | 6 | 6 | 100% |
| **Metode Streaming** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Informasi Akun (4 metode)

### 4/4 metode memakai ENUM (100%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 nilai) | Ambil semua data akun dalam satu panggilan (DIREKOMENDASIKAN) | - | `MrpcEnumAccountTradeMode` (3 nilai) - Tipe akun: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (14 nilai) | Ambil properti double (Balance, Equity, Margin, dll.) | `AccountInfoDoublePropertyType` (14 nilai): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (11 nilai) | Ambil properti integer (Login, Leverage, dll.) | `AccountInfoIntegerPropertyType` (11 nilai): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 nilai) | Ambil properti string (Currency, Company, dll.) | `AccountInfoStringPropertyType` (4 nilai): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Informasi Simbol (13 metode)

### 7/13 metode memakai ENUM (54%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Hitung simbol total/terpilih | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Periksa apakah simbol ada | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Ambil nama simbol berdasarkan indeks | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Tambah/hapus simbol dari Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Periksa status sinkronisasi dengan server | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (60 nilai) | Ambil properti double (Bid, Ask, Point, dll.) | `SymbolInfoDoubleProperty` (60 nilai) - Pemilih properti | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (37 nilai) | Ambil properti integer (Digits, Spread, dll.) | `SymbolInfoIntegerProperty` (37 nilai) - Pemilih properti | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (15 nilai) | Ambil properti string (Description, dll.) | `SymbolInfoStringProperty` (15 nilai) - Pemilih properti | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 nilai) | Ambil persyaratan margin untuk tipe order | `ENUM_ORDER_TYPE` (9 nilai) - Tipe order | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Ambil data tick terakhir dengan timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 nilai) | Ambil waktu sesi kuotasi | `BMT5_ENUM_DAY_OF_WEEK` (7 nilai) - Hari dalam seminggu | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 nilai) | Ambil waktu sesi trade | `BMT5_ENUM_DAY_OF_WEEK` (7 nilai) - Hari dalam seminggu | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Total: 14 ENUM | Ambil parameter rinci untuk beberapa simbol | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 nilai) - Mode urutan | **13 ENUM dalam SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informasi Posisi & Order (6 metode)

### 3/6 metode memakai ENUM (50%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Hitung posisi terbuka | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Total: 7 ENUM | Ambil semua order & posisi yang terbuka | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 nilai) - Mode urutan | **6 ENUM:**<br>**Dalam PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Dalam OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Ambil hanya nomor ticket (ringan) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Total: 8 ENUM | Ambil order historis dengan paginasi | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 nilai) - Mode urutan | **7 ENUM:**<br>**Dalam OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Dalam DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Total: 2 ENUM | Ambil posisi historis dengan P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 nilai) - Mode urutan | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 nilai) - Tipe order |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Ambil nilai dan ukuran tick untuk simbol | - | - |

---

## 📚 4. Kedalaman Pasar / DOM (3 metode)

### 1/3 metode memakai ENUM (33%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Berlangganan update Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Berhenti berlangganan dari DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (4 nilai) | Ambil snapshot kedalaman pasar saat ini | - | `BookType` (4 nilai) - Tipe order dalam book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Operasi Trading (6 metode)

### 6/6 metode memakai ENUM (100%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Total: 2 ENUM (13 nilai) | Kirim order market atau tertunda | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 nilai) - Tipe order<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 nilai) - Masa berlaku order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 nilai) | Modifikasi parameter order yang ada | `TMT5_ENUM_ORDER_TYPE_TIME` (4 nilai) - Masa berlaku order | - |
| **order_close** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 nilai) | Tutup order market atau tertunda | - | `MRPC_ORDER_CLOSE_MODE` (3 nilai): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Total: 4 ENUM (23 nilai) | Validasi order sebelum mengirim | **4 ENUM dalam MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 nilai) - Tipe aksi trade<br>`ENUM_ORDER_TYPE_TF` (9 nilai) - Tipe order<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 nilai) - Kebijakan filling order<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 nilai) - Masa berlaku order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 nilai) | Hitung margin yang diperlukan | `ENUM_ORDER_TYPE_TF` (9 nilai) - Tipe order | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 nilai) | Hitung potensi keuntungan/kerugian | `ENUM_ORDER_TYPE_TF` (9 nilai) - Tipe order | - |

---

## 📡 6. Metode Streaming (5 metode)

### 3/5 metode memakai ENUM (60%)

| Metode | Jumlah ENUM | Deskripsi | ENUM Input | ENUM Output |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Stream data tick (update Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Total: 11 ENUM (75 nilai) | Stream event trade | - | **1 langsung + 10 dalam struktur bersarang:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - OnTradeData.type<br>2-11. **Dalam struktur bersarang event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (2 nilai) | Stream update P&L posisi | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - Tipe event dalam field OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUM | Stream perubahan ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Total: 9 ENUM (107 nilai) | Stream event transaksi trade | - | **11 field ENUM dari 9 tipe unik:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 nilai) - OnTradeTransactionData.type<br>2-6. **Dalam MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 nilai), SUB_ENUM_ORDER_TYPE (9 nilai), SUB_ENUM_ORDER_STATE (10 nilai), SUB_ENUM_DEAL_TYPE (18 nilai), SUB_ENUM_ORDER_TYPE_TIME (4 nilai)<br>7-10. **Dalam MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 nilai), SUB_ENUM_ORDER_TYPE (9 nilai), SUB_ENUM_ORDER_TYPE_FILLING (4 nilai), SUB_ENUM_ORDER_TYPE_TIME (4 nilai)<br>11. **Dalam MqlTradeResult:** MqlErrorTradeCode (42 nilai) |

---

## Catatan Penting

### Akses ENUM Python

Python mengakses ENUM melalui modul protobuf:

**Benar:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Memakai ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Salah:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Kasus Khusus

**1. AccountInfoInteger dan SymbolInfoInteger:**

- Beberapa properti mengembalikan nilai yang **merepresentasikan ENUM**, tetapi dikembalikan sebagai `int64`

- Ini **BUKAN ENUM bertipe**, hanya angka!

**2. ReturnedCode:**

- Field ReturnedCode dalam operasi trading **BUKAN ENUM**

- Ini adalah return code operasi uint32 biasa

---

## Lihat Juga

- [MT5Account — Ikhtisar Utama](../MT5Account/MT5Account.Master.Overview.md) — semua metode tingkat rendah, dikelompokkan (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Referensi Return Code](RETURN_CODES_REFERENCE.md) — return code trade (bukan enum).
- [Glosarium → Enum](GLOSSARY.md) — bagaimana enum diakses dari modul protobuf.
