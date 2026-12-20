# Protobuf Inspector - Penjelajah Tipe Interaktif

> **Utilitas developer interaktif untuk menjelajahi tipe, field, enum, dan struktur data protobuf MT5 dari API gRPC MT5**

---

## 🏛️ Apa yang Dilakukan Alat Ini

Protobuf Inspector adalah **alat command-line interaktif** yang membantu Anda menjelajahi struktur API gRPC MT5:

- Pencarian interaktif untuk tipe, field, dan enum
- Inspeksi real-time struktur pesan protobuf
- Penemuan tingkat field - temukan tipe mana yang berisi field tertentu
- Penemuan tipe field - temukan field berdasarkan tipe datanya (double, string, enum, dll.)
- Eksplorasi nilai enum - lihat semua nilai enum yang mungkin
- Pelacakan penggunaan enum - temukan di mana enum tertentu digunakan
- Penelusuran tipe dengan filter - daftar tipe berdasarkan kategori
- Ekspor JSON - ekspor struktur tipe untuk dokumentasi
- Analisis statistik - tipe field, jumlah enum, metrik komprehensif

!!! note "Angka dalam panduan ini adalah snapshot langsung"
    Jumlah dan contoh output di bawah diambil dari paket protobuf `MetaRpcMT5` saat ini. Jumlahnya **bertambah seiring API berkembang**, jadi hasil yang Anda jalankan mungkin menunjukkan total yang berbeda — jalankan `stats` dan perintah-perintahnya sendiri untuk nilai live. Perintah dan alur kerjanya tetap sama.

---

## 🏁 Memulai

### Menjalankan Inspector

```bash
cd examples
python main.py inspect
```

Anda akan melihat prompt interaktif:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 Perintah yang Tersedia

| Perintah | Deskripsi | Contoh |
|---------|-------------|---------|
| `list` atau `ls` | Menampilkan semua tipe protobuf yang tersedia | `list` |
| `list --request` | Menampilkan hanya tipe Request | `list --request` |
| `list --reply` | Menampilkan hanya tipe Reply | `list --reply` |
| `list --data` | Menampilkan hanya tipe Data | `list --data` |
| `list --info` | Menampilkan hanya tipe Info | `list --info` |
| `<TypeName>` | Memeriksa struktur tipe tertentu | `PositionInfo` |
| `search <text>` atau `find <text>` | Mencari tipe yang berisi teks | `search Order` |
| `field <name>` | Menemukan semua tipe dengan field tertentu | `field ticket` |
| `findtype <type>` | Menemukan semua field dengan tipe tertentu | `findtype double` |
| `enum <name>` | Menampilkan semua nilai enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Menemukan di mana enum digunakan | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Mengekspor struktur tipe ke JSON | `export PositionInfo` |
| `stats` | Menampilkan statistik terperinci | `stats` |
| `help` atau `?` | Menampilkan pesan bantuan | `help` |
| `exit` atau `quit` | Keluar dari inspector | `exit` |

---

## Contoh Praktis

### Contoh 1: Cari tahu field apa saja yang dimiliki PositionInfo

**Perintah:**
```
> PositionInfo
```

**Output:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Contoh 2: Temukan tipe mana yang memiliki field "ticket"

**Perintah:**
```
> field ticket
```

**Output:**
```
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Contoh 3: Lihat semua nilai enum ORDER_TYPE

**Perintah:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Output:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Contoh 3a: Lihat enum ORDER_TYPE untuk event streaming

**Perintah:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Output:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Catatan:** Gunakan enum `SUB_ENUM_*` untuk event streaming (on_trade, on_trade_transaction, dll.), dan enum `ENUM_*_TF` untuk fungsi trading (order_send, order_modify, dll.).

---

### Contoh 4: Temukan semua tipe yang terkait dengan "Position"

**Perintah:**
```
> search Position
```

**Output:**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Contoh 5: Tampilkan semua tipe yang tersedia

**Perintah:**
```
> list
```

**Output:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Contoh 6: Temukan semua field double

**Perintah:**
```
> findtype double
```

**Output:**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

---

### Contoh 7: Temukan di mana enum digunakan

**Perintah:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Output:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Contoh 8: Ekspor tipe ke JSON

**Perintah:**
```
> export PositionInfo
```

**Output:**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Contoh 9: Tampilkan statistik

**Perintah:**
```
> stats
```

**Output:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### Contoh 10: Daftar hanya tipe Request

**Perintah:**
```
> list --request
```

**Output:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 Kasus Penggunaan Umum

### KASUS PENGGUNAAN 1: "Mendapatkan error 'field not found'"

**Masalah:** Kode Anda membaca `position.balance` tetapi tidak berfungsi

**Solusi:**
```
> field balance
```

**Hasil:** Menampilkan tipe mana yang sebenarnya membawa field balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Perbaikan:** Saldo berada pada akun, bukan pada posisi — baca `AccountSummaryData.account_balance` (melalui `MT5Service.get_account_summary()` atau `MT5Sugar.balance`).

---

### KASUS PENGGUNAAN 2: "Field apa saja yang dimiliki X?"

**Masalah:** Tidak tahu data apa yang ada di `PositionInfo`

**Solusi:**
```
> PositionInfo
```

**Hasil:** Menampilkan semua 20 field (ticket, type, symbol, profit, dll.)

---

### KASUS PENGGUNAAN 3: "Nilai enum apa yang valid?"

**Masalah:** Tidak tahu nilai apa yang digunakan untuk `order_type`

**Solusi:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Hasil:** Menampilkan semua nilai:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### KASUS PENGGUNAAN 4: "Perlu menemukan tipe yang terkait posisi"

**Masalah:** Menjelajahi API, perlu melihat semua struktur yang terkait posisi

**Solusi:**
```
> search Position
```

**Hasil:** Menampilkan semua 16 tipe dengan "Position" di namanya

---

### KASUS PENGGUNAAN 5: "Ingin menelusuri apa yang tersedia"

**Masalah:** Baru mengenal API, ingin menjelajah

**Solusi:**
```
> list
```

**Hasil:** Menampilkan semua tipe yang tersedia, dikelompokkan berdasarkan kategori

---

### KASUS PENGGUNAAN 6: "Perlu semua field harga"

**Masalah:** Ingin menemukan semua field yang terkait harga di API

**Solusi:**
```
> findtype double
```

**Hasil:** Menampilkan semua field double (harga, volume, keuntungan, dll.) dikelompokkan berdasarkan tipe

---

### KASUS PENGGUNAAN 7: "Di mana enum ini digunakan?"

**Masalah:** Memiliki sebuah enum, perlu tahu tipe mana yang menggunakannya

**Solusi:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Hasil:** Menampilkan semua tipe dan field yang menggunakan enum ini

---

### KASUS PENGGUNAAN 8: "Membuat dokumentasi"

**Masalah:** Perlu mendokumentasikan struktur tipe untuk tim atau alat eksternal

**Solusi:**
```
> export PositionInfo
```

**Hasil:** Mendapatkan struktur JSON lengkap dengan nomor field, tipe, dan nilai enum

---

## ℹ️ Statistik

Saat Anda menjalankan inspector, ia memberikan cakupan lengkap dari paket protobuf saat ini:

- **Total Tipe Pesan:** 216 (semua tipe pesan protobuf gRPC MT5)
- **Total Enum:** 60 (dengan 644 nilai enum)
- **Total Field:** 945 (di semua tipe)
- **Tipe Field:** 167 tipe protobuf yang berbeda
- **Cakupan:** 100% dari modul gRPC MT5 yang dipindai

---

## Enum Penting (Sering Digunakan)

| Nama Enum | Deskripsi | Nilai Umum |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Tipe order (fungsi trading) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 nilai) |
| `TMT5_ENUM_ORDER_TYPE` | Tipe order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, dll. (9 nilai) |
| `SUB_ENUM_ORDER_TYPE` | Tipe order (event streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, dll. (9 nilai) |
| `BMT5_ENUM_POSITION_TYPE` | Arah posisi | BMT5_POSITION_TYPE_BUY, …_SELL (2 nilai) |
| `BMT5_ENUM_ORDER_STATE` | State order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 nilai) |
| `SUB_ENUM_DEAL_TYPE` | Tipe Deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, dll. (18 nilai) |
| `BMT5_ENUM_DEAL_REASON` | Alasan eksekusi Deal | Client, Expert, SL, TP, Mobile (11 nilai) |
| `BMT5_ENUM_POSITION_REASON` | Alasan posisi dibuka | Client, Mobile, Web, Expert, SL, TP, SO (7 nilai) |
| `SymbolInfoDoubleProperty` | Properti harga simbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 nilai) |
| `SymbolInfoIntegerProperty` | Properti integer simbol | DIGITS, SPREAD, TRADE_MODE, dll. (37 nilai) |
| `AccountInfoDoublePropertyType` | Properti double akun | BALANCE, EQUITY, MARGIN, dll. (14 nilai) |

**Catatan:** Prefiks nama enum menunjukkan konteks penggunaannya:

- `TMT5_*` / `ENUM_*_TF` - enum fungsi-trading (order_send, order_calc_*)
- `BMT5_*` - enum dasar MT5 (posisi, order, data historis, alasan)
- `SUB_*` - enum langganan/streaming (event real-time)

---

## Fitur

| Fitur | Deskripsi |
|---------|-------------|
| **Pencarian tidak peka huruf besar/kecil** | `search Order` = `search order` |
| **Pencocokan field parsial** | `field profit` menemukan `profit` dan `take_profit` |
| **Kategorisasi tipe** | Menampilkan tag `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Pemfilteran kategori** | `list --request`, `list --reply`, dll. |
| **Pencarian tipe field** | `findtype double` menemukan semua field double |
| **Pelacakan penggunaan enum** | `whereenum <name>` menampilkan di mana enum digunakan |
| **Ekspor JSON** | `export <TypeName>` menghasilkan JSON terstruktur |
| **Statistik terperinci** | `stats` menampilkan metrik komprehensif |
| **Indikator array** | Akhiran `[]` untuk field berulang/array |
| **Nomor field protobuf** | Menampilkan field `#N` untuk setiap field |
| **Pesan error cerdas** | Menyarankan alternatif ketika tipe tidak ditemukan |

---

## Contoh Sesi Interaktif

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## Detail Implementasi

Protobuf Inspector menggunakan refleksi Python untuk:

1. Mendaftarkan semua tipe protobuf saat startup
2. Membangun indeks dalam-memori untuk:
   - Pemetaan nama field → Tipe
   - Pemetaan tipe field → Field
   - Pemetaan nama enum → Penggunaan
3. Menyediakan pencarian dan penelusuran instan
4. Memformat output dengan struktur dan kejelasan
5. Mengekspor ke JSON dengan metadata lengkap

**File sumber:** `examples/0_common/16_protobuf_inspector.py`

**Modul yang dipindai:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (event streaming, enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (manajemen koneksi)

---

## Catatan Teknis

- **Tidak perlu koneksi MT5** - Ini adalah alat yang sepenuhnya offline yang memeriksa definisi tipe
- **Cakupan lengkap** - Semua tipe dan enum dari modul gRPC MT5 yang dipindai
- **Pencarian instan** - Indeks dalam-memori untuk pencarian cepat
- **Hanya untuk pengembangan** - Tidak dimaksudkan untuk penggunaan produksi
- **Refleksi Python** - Menggunakan API DESCRIPTOR protobuf untuk introspeksi
- **Ekspor JSON** - Kompatibel dengan alat dokumentasi eksternal

---

## Kapan Menggunakan Alat Ini

**Gunakan inspector ketika:**

- Mempelajari struktur API gRPC MT5
- Men-debug error "field not found"
- Menjelajahi tipe protobuf yang tersedia
- Mencari nilai enum
- Menemukan tipe request/response yang benar untuk panggilan API
- Memahami struktur pesan sebelum menulis kode
- Mengidentifikasi semua field dengan tipe tertentu (mis. semua field double)
- Melacak penggunaan enum di seluruh API
- Membuat dokumentasi untuk tipe
- Menganalisis statistik API

**Jangan digunakan untuk:**

- Memeriksa data runtime (gunakan debugger sebagai gantinya)
- Kode produksi (ini adalah alat pengembangan)
- Menguji konektivitas API (gunakan koneksi demo sebagai gantinya)

---

## Tips dan Trik

1. **Mulai dengan search** - Jika Anda tahu area umumnya, gunakan `search <keyword>` terlebih dahulu
2. **Gunakan pencarian field** - Saat Anda melihat nama field tetapi tidak tahu tipenya, gunakan `field <name>`
3. **Jelajahi enum lebih awal** - Memahami nilai enum menghemat waktu debugging nanti
4. **List adalah teman Anda** - Saat buntu, gunakan `list` untuk menelusuri tipe yang tersedia
5. **Huruf besar/kecil tidak penting** - Ketik perintah dengan huruf kecil, lebih cepat
6. **Gunakan filter** - `list --request` hanya menampilkan apa yang Anda butuhkan
7. **Temukan berdasarkan tipe** - `findtype double` untuk melihat semua field harga/volume
8. **Lacak penggunaan enum** - `whereenum` menampilkan hubungan antar tipe
9. **Ekspor untuk dokumentasi** - Gunakan `export` untuk membuat JSON bagi dokumentasi tim
10. **Periksa stats** - Gunakan `stats` untuk memahami ikhtisar struktur API

---

## Alur Kerja Mulai Cepat

**Alur kerja pemula untuk menjelajahi API:**

```bash
# 1. Jalankan inspector
cd examples
python main.py inspect

# 2. Telusuri apa yang tersedia
> list

# 3. Cari apa yang Anda butuhkan
> search Position

# 4. Periksa sebuah tipe
> PositionInfo

# 5. Periksa nilai enum
> enum ENUM_ORDER_TYPE_TF

# 6. Temukan tipe terkait
> field ticket

# 7. Temukan field berdasarkan tipe
> findtype double

# 8. Periksa penggunaan enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Dapatkan stats terperinci
> stats

# 10. Ekspor ke JSON
> export PositionInfo
```

---

## Contoh Sesi Pembelajaran

**Tujuan:** "Saya ingin menutup sebuah posisi, apa yang saya butuhkan?"

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Sekarang Anda tahu:
# - Menutup melalui OrderCloseRequest (ticket, volume parsial opsional, slippage)
# - Anda mendapatkan OrderCloseReply kembali — periksa returned_code == 10009 untuk keberhasilan
#   (lihat RETURN_CODES_REFERENCE.md)
# - Dalam praktiknya, MT5Sugar.close_position(ticket) membungkus semua ini untuk Anda
```

---

## Pemecahan Masalah

**T: Tipe tidak ditemukan**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**J:** Gunakan search dengan nama parsial untuk menemukan tipe serupa

---

**T: Beberapa tipe cocok**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**J:** Pilih tipe spesifik yang Anda maksud (mis. `OpenedOrderInfo` untuk order tertunda/terbuka yang live).

---

**T: Apa perbedaan antara OpenedOrderInfo dan OrderSendRequest?**

**J:** Gunakan inspector:

- `OpenedOrderInfo` - Informasi tentang order yang sudah ada (24 field: state, waktu, type, dll.)
- `OrderSendRequest` - Permintaan untuk membuat order baru (13 field parameter order)

Aturan:

- `*Request` - Input untuk metode API (yang Anda kirim)
- `*Reply` - Output dari metode API (yang Anda terima)
- `*Info` - Data terstruktur tentang entitas (posisi, order, Deal, simbol)
- `*Data` - Struktur data payload yang dikembalikan di dalam balasan

---

**T: Field mana yang double vs int64?**

**J:** Gunakan pencarian tipe field:

```
> findtype double    # Semua field harga/volume/keuntungan
> findtype int64     # Semua field ID/magic/ticket
> findtype string    # Semua field teks (symbol, comment, dll.)
```

---

**T: Di mana enum X digunakan?**

**J:** Gunakan pencarian penggunaan enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Menampilkan semua tipe dan field yang menggunakan enum ini
```

---

## Referensi Perintah Cepat

```
PERINTAH DASAR:
  list               - Tampilkan semua tipe
  list --request     - Tampilkan hanya tipe Request
  <TypeName>         - Periksa struktur tipe
  search <text>      - Temukan tipe berdasarkan nama
  field <name>       - Temukan tipe dengan field
  enum <name>        - Tampilkan nilai enum

PERINTAH LAINNYA:
  findtype <type>    - Temukan field berdasarkan tipe
  whereenum <name>   - Temukan penggunaan enum
  export <TypeName>  - Ekspor ke JSON
  stats              - Tampilkan statistik

NAVIGASI:
  help               - Tampilkan bantuan
  exit               - Keluar dari inspector
```

---

**Langkah Selanjutnya:**

- Jalankan `python main.py inspect` dan jelajahi!
- Lihat [Ikhtisar Utama MT5Account](../MT5Account/MT5Account.Master.Overview.md) untuk dokumentasi API lengkap
- Coba contoh demo di `examples/`
- Lihat [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) untuk kode error
- Lihat [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) untuk contoh coding
