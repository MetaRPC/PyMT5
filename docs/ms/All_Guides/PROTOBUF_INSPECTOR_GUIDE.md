# Protobuf Inspector - Penjelajah Jenis Interaktif

> **Utiliti pembangun interaktif untuk meneroka jenis protobuf MT5, medan, enum, dan struktur data daripada API gRPC MT5**

---

## 🏛️ Apa yang Dilakukan Alat Ini

Protobuf Inspector ialah **alat baris perintah interaktif** yang membantu anda meneroka struktur API gRPC MT5:

- Carian interaktif untuk jenis, medan, dan enum
- Pemeriksaan masa nyata struktur mesej protobuf
- Penemuan peringkat medan - cari jenis mana yang mengandungi medan tertentu
- Penemuan jenis medan - cari medan mengikut jenis datanya (double, string, enum, dll.)
- Penerokaan nilai enum - lihat semua nilai enum yang mungkin
- Penjejakan penggunaan enum - cari di mana enum tertentu digunakan
- Pelayaran jenis dengan penapis - senaraikan jenis mengikut kategori
- Eksport JSON - eksport struktur jenis untuk dokumentasi
- Analisis statistik - jenis medan, kiraan enum, metrik menyeluruh

!!! note "Nombor dalam panduan ini ialah snapshot langsung"
    Kiraan dan output contoh di bawah ditangkap daripada pakej protobuf `MetaRpcMT5` semasa. Ia **berkembang apabila API berkembang**, jadi larian anda mungkin menunjukkan jumlah yang berbeza — jalankan `stats` dan perintah itu sendiri untuk nilai langsung. Perintah dan aliran kerja kekal sama.

---

## 🏁 Bermula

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

## 🧰 Perintah Tersedia

| Perintah | Penerangan | Contoh |
|---------|-------------|---------|
| `list` atau `ls` | Tunjukkan semua jenis protobuf yang tersedia | `list` |
| `list --request` | Tunjukkan hanya jenis Request | `list --request` |
| `list --reply` | Tunjukkan hanya jenis Reply | `list --reply` |
| `list --data` | Tunjukkan hanya jenis Data | `list --data` |
| `list --info` | Tunjukkan hanya jenis Info | `list --info` |
| `<TypeName>` | Periksa struktur jenis tertentu | `PositionInfo` |
| `search <text>` atau `find <text>` | Cari jenis yang mengandungi teks | `search Order` |
| `field <name>` | Cari semua jenis dengan medan tertentu | `field ticket` |
| `findtype <type>` | Cari semua medan jenis tertentu | `findtype double` |
| `enum <name>` | Tunjukkan semua nilai enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Cari di mana enum digunakan | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Eksport struktur jenis ke JSON | `export PositionInfo` |
| `stats` | Tunjukkan statistik terperinci | `stats` |
| `help` atau `?` | Tunjukkan mesej bantuan | `help` |
| `exit` atau `quit` | Keluar dari inspector | `exit` |

---

## Contoh Praktikal

### Contoh 1: Ketahui medan apa yang ada pada PositionInfo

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

### Contoh 2: Cari jenis mana yang mempunyai medan "ticket"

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

### Contoh 3a: Lihat enum ORDER_TYPE peristiwa penstriman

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

**Nota:** Guna enum `SUB_ENUM_*` untuk peristiwa penstriman (on_trade, on_trade_transaction, dll.), dan enum `ENUM_*_TF` untuk fungsi dagangan (order_send, order_modify, dll.).

---

### Contoh 4: Cari semua jenis berkaitan "Position"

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

### Contoh 5: Tunjukkan semua jenis yang tersedia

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

### Contoh 6: Cari semua medan double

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

### Contoh 7: Cari di mana enum digunakan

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

### Contoh 8: Eksport jenis ke JSON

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

### Contoh 9: Tunjukkan statistik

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

### Contoh 10: Senaraikan hanya jenis Request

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

## 📦 Kes Penggunaan Biasa

### KES PENGGUNAAN 1: "Mendapat error 'field not found'"

**Masalah:** Kod anda membaca `position.balance` tetapi ia tidak berfungsi

**Penyelesaian:**
```
> field balance
```

**Hasil:** Menunjukkan jenis mana yang sebenarnya membawa medan balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Pembetulan:** Balance berada pada akaun, bukan posisi — baca `AccountSummaryData.account_balance` (melalui `MT5Service.get_account_summary()` atau `MT5Sugar.balance`).

---

### KES PENGGUNAAN 2: "Medan apa yang ada pada X?"

**Masalah:** Tidak tahu data apa yang ada dalam `PositionInfo`

**Penyelesaian:**
```
> PositionInfo
```

**Hasil:** Menunjukkan kesemua 20 medan (ticket, type, symbol, profit, dll.)

---

### KES PENGGUNAAN 3: "Apakah nilai enum yang sah?"

**Masalah:** Tidak tahu nilai apa untuk digunakan bagi `order_type`

**Penyelesaian:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Hasil:** Menunjukkan semua nilai:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### KES PENGGUNAAN 4: "Perlu mencari jenis berkaitan posisi"

**Masalah:** Meneroka API, perlu melihat semua struktur berkaitan posisi

**Penyelesaian:**
```
> search Position
```

**Hasil:** Menunjukkan kesemua 16 jenis dengan "Position" dalam namanya

---

### KES PENGGUNAAN 5: "Mahu menyemak imbas apa yang tersedia"

**Masalah:** Baharu dengan API, mahu meneroka

**Penyelesaian:**
```
> list
```

**Hasil:** Menunjukkan semua jenis yang tersedia, dikumpulkan mengikut kategori

---

### KES PENGGUNAAN 6: "Perlu semua medan harga"

**Masalah:** Mahu mencari semua medan berkaitan harga dalam API

**Penyelesaian:**
```
> findtype double
```

**Hasil:** Menunjukkan semua medan double (harga, volume, keuntungan, dll.) dikumpulkan mengikut jenis

---

### KES PENGGUNAAN 7: "Di mana enum ini digunakan?"

**Masalah:** Ada enum, perlu tahu jenis mana yang menggunakannya

**Penyelesaian:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Hasil:** Menunjukkan semua jenis dan medan yang menggunakan enum ini

---

### KES PENGGUNAAN 8: "Jana dokumentasi"

**Masalah:** Perlu mendokumentasikan struktur jenis untuk pasukan atau alat luaran

**Penyelesaian:**
```
> export PositionInfo
```

**Hasil:** Mendapat struktur JSON lengkap dengan nombor medan, jenis, dan nilai enum

---

## ℹ️ Statistik

Apabila anda menjalankan inspector, ia menyediakan liputan lengkap pakej protobuf semasa:

- **Jumlah Jenis Mesej:** 216 (semua jenis mesej protobuf gRPC MT5)
- **Jumlah Enum:** 60 (dengan 644 nilai enum)
- **Jumlah Medan:** 945 (merentas semua jenis)
- **Jenis Medan:** 167 jenis protobuf berbeza
- **Liputan:** 100% modul gRPC MT5 yang diimbas

---

## Enum Penting (Kerap Digunakan)

| Nama Enum | Penerangan | Nilai Biasa |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Jenis order (fungsi dagangan) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 nilai) |
| `TMT5_ENUM_ORDER_TYPE` | Jenis order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, dll. (9 nilai) |
| `SUB_ENUM_ORDER_TYPE` | Jenis order (peristiwa penstriman) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, dll. (9 nilai) |
| `BMT5_ENUM_POSITION_TYPE` | Arah posisi | BMT5_POSITION_TYPE_BUY, …_SELL (2 nilai) |
| `BMT5_ENUM_ORDER_STATE` | State order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 nilai) |
| `SUB_ENUM_DEAL_TYPE` | Jenis dagangan (penstriman) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, dll. (18 nilai) |
| `BMT5_ENUM_DEAL_REASON` | Sebab pelaksanaan dagangan | Client, Expert, SL, TP, Mobile (11 nilai) |
| `BMT5_ENUM_POSITION_REASON` | Mengapa posisi dibuka | Client, Mobile, Web, Expert, SL, TP, SO (7 nilai) |
| `SymbolInfoDoubleProperty` | Properties harga simbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 nilai) |
| `SymbolInfoIntegerProperty` | Properties integer simbol | DIGITS, SPREAD, TRADE_MODE, dll. (37 nilai) |
| `AccountInfoDoublePropertyType` | Properties double akaun | BALANCE, EQUITY, MARGIN, dll. (14 nilai) |

**Nota:** Awalan nama enum menunjukkan konteks penggunaannya:

- `TMT5_*` / `ENUM_*_TF` - enum fungsi dagangan (order_send, order_calc_*)
- `BMT5_*` - enum asas MT5 (posisi, order, data bersejarah, sebab)
- `SUB_*` - enum langganan/penstriman (peristiwa masa nyata)

---

## Ciri-ciri

| Ciri | Penerangan |
|---------|-------------|
| **Carian tidak peka huruf besar** | `search Order` = `search order` |
| **Padanan medan separa** | `field profit` mencari kedua-dua `profit` dan `take_profit` |
| **Pengkategorian jenis** | Menunjukkan tag `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Penapisan kategori** | `list --request`, `list --reply`, dll. |
| **Carian jenis medan** | `findtype double` mencari semua medan double |
| **Penjejakan penggunaan enum** | `whereenum <name>` menunjukkan di mana enum digunakan |
| **Eksport JSON** | `export <TypeName>` menghasilkan JSON berstruktur |
| **Statistik terperinci** | `stats` menunjukkan metrik menyeluruh |
| **Penunjuk tatasusunan** | Akhiran `[]` untuk medan berulang/tatasusunan |
| **Nombor medan protobuf** | Menunjukkan medan `#N` untuk setiap medan |
| **Mesej error pintar** | Mencadangkan alternatif apabila jenis tidak ditemui |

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

## Butiran Pelaksanaan

Protobuf Inspector menggunakan refleksi Python untuk:

1. Mendaftarkan semua jenis protobuf semasa permulaan
2. Membina indeks dalam memori untuk:
   - Pemetaan nama medan → Jenis
   - Pemetaan jenis medan → Medan
   - Pemetaan nama enum → Penggunaan
3. Menyediakan carian dan carian segera
4. Memformat output dengan struktur dan kejelasan
5. Mengeksport ke JSON dengan metadata lengkap

**Fail sumber:** `examples/0_common/16_protobuf_inspector.py`

**Modul yang diimbas:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (peristiwa penstriman, enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (pengurusan sambungan)

---

## Nota Teknikal

- **Tiada sambungan MT5 diperlukan** - Ini adalah alat luar talian tulen yang memeriksa definisi jenis
- **Liputan lengkap** - Semua jenis dan enum daripada modul gRPC MT5 yang diimbas
- **Carian segera** - Indeks dalam memori untuk carian pantas
- **Pembangunan sahaja** - Tidak bertujuan untuk kegunaan pengeluaran
- **Refleksi Python** - Menggunakan API DESCRIPTOR protobuf untuk introspeksi
- **Eksport JSON** - Serasi dengan alat dokumentasi luaran

---

## Bila Menggunakan Alat Ini

**Guna inspector apabila:**

- Mempelajari struktur API gRPC MT5
- Menyahpepijat error "field not found"
- Meneroka jenis protobuf yang tersedia
- Mencari nilai enum
- Mencari jenis request/response yang betul untuk panggilan API
- Memahami struktur mesej sebelum menulis kod
- Mengenal pasti semua medan jenis tertentu (cth., semua medan double)
- Menjejaki penggunaan enum merentas API
- Menjana dokumentasi untuk jenis
- Menganalisis statistik API

**Jangan guna untuk:**

- Memeriksa data runtime (guna debugger sebaliknya)
- Kod pengeluaran (ini adalah alat pembangunan)
- Menguji kesambungan API (guna sambungan demo sebaliknya)

---

## Petua dan Helah

1. **Mulakan dengan carian** - Jika anda tahu kawasan umum, guna `search <keyword>` dahulu
2. **Guna carian medan** - Apabila anda melihat nama medan tetapi tidak tahu jenis mana, guna `field <name>`
3. **Teroka enum awal** - Memahami nilai enum menjimatkan masa penyahpepijatan kemudian
4. **List ialah kawan anda** - Apabila tersekat, guna `list` untuk menyemak imbas jenis yang tersedia
5. **Huruf tidak penting** - Taip perintah dalam huruf kecil, ia lebih pantas
6. **Guna penapis** - `list --request` menunjukkan hanya apa yang anda perlukan
7. **Cari mengikut jenis** - `findtype double` untuk melihat semua medan harga/volume
8. **Jejak penggunaan enum** - `whereenum` menunjukkan hubungan antara jenis
9. **Eksport untuk dokumen** - Guna `export` untuk menjana JSON bagi dokumentasi pasukan
10. **Semak stats** - Guna `stats` untuk memahami gambaran keseluruhan struktur API

---

## Aliran Kerja Permulaan Pantas

**Aliran kerja pemula untuk meneroka API:**

```bash
# 1. Mulakan inspector
cd examples
python main.py inspect

# 2. Semak imbas apa yang tersedia
> list

# 3. Cari apa yang anda perlukan
> search Position

# 4. Periksa satu jenis
> PositionInfo

# 5. Semak nilai enum
> enum ENUM_ORDER_TYPE_TF

# 6. Cari jenis berkaitan
> field ticket

# 7. Cari medan mengikut jenis
> findtype double

# 8. Semak penggunaan enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Dapatkan stats terperinci
> stats

# 10. Eksport ke JSON
> export PositionInfo
```

---

## Contoh Sesi Pembelajaran

**Matlamat:** "Saya mahu menutup posisi, apa yang saya perlukan?"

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

# Kini anda tahu:
# - Tutup melalui OrderCloseRequest (ticket, volume separa pilihan, slippage)
# - Anda mendapat OrderCloseReply kembali — semak returned_code == 10009 untuk kejayaan
#   (lihat RETURN_CODES_REFERENCE.md)
# - Dalam amalan, MT5Sugar.close_position(ticket) membalut semua ini untuk anda
```

---

## Penyelesaian Masalah

**S: Jenis tidak ditemui**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**J:** Guna search dengan nama separa untuk mencari jenis yang serupa

---

**S: Berbilang jenis sepadan**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**J:** Pilih yang khusus yang anda maksudkan (cth. `OpenedOrderInfo` untuk pending/open order langsung).

---

**S: Apakah perbezaan antara OpenedOrderInfo dan OrderSendRequest?**

**J:** Guna inspector:

- `OpenedOrderInfo` - Maklumat tentang order sedia ada (24 medan: state, masa, type, dll.)
- `OrderSendRequest` - Permintaan untuk mencipta order baharu (13 medan parameter order)

Peraturan:

- `*Request` - Input untuk kaedah API (apa yang anda hantar)
- `*Reply` - Output daripada kaedah API (apa yang anda terima)
- `*Info` - Data berstruktur tentang entiti (posisi, order, dagangan, simbol)
- `*Data` - Struktur data muatan yang dikembalikan di dalam reply

---

**S: Medan mana yang double lwn int64?**

**J:** Guna carian jenis medan:

```
> findtype double    # Semua medan harga/volume/keuntungan
> findtype int64     # Semua medan ID/magic/ticket
> findtype string    # Semua medan teks (symbol, comment, dll.)
```

---

**S: Di mana enum X digunakan?**

**J:** Guna carian penggunaan enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Menunjukkan semua jenis dan medan yang menggunakan enum ini
```

---

## Rujukan Pantas Perintah

```
BASIC COMMANDS:
  list               - Show all types
  list --request     - Show only Request types
  <TypeName>         - Inspect type structure
  search <text>      - Find types by name
  field <name>       - Find types with field
  enum <name>        - Show enum values

MORE COMMANDS:
  findtype <type>    - Find fields by type
  whereenum <name>   - Find enum usage
  export <TypeName>  - Export to JSON
  stats              - Show statistics

NAVIGATION:
  help               - Show help
  exit               - Exit inspector
```

---

**Langkah Seterusnya:**

- Jalankan `python main.py inspect` dan teroka!
- Semak [Gambaran Keseluruhan Master MT5Account](../MT5Account/MT5Account.Master.Overview.md) untuk dokumentasi API lengkap
- Cuba contoh demo dalam `examples/`
- Lihat [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) untuk kod error
- Lihat [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) untuk contoh pengekodan
