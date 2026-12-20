# Protobuf Inspector - Etkileşimli Tür Gezgini

> **MT5 gRPC API içindeki protobuf türlerini, alanları, enum değerlerini ve veri yapılarını incelemeye yarayan etkileşimli geliştirici aracı**

---

## 🏛️ Bu araç ne işe yarar?

Protobuf Inspector, MT5 gRPC API yapısını incelemenize yardımcı olan **etkileşimli bir komut satırı aracıdır**:

- Tür, alan ve enum değerleri için etkileşimli arama
- Protobuf message yapılarının anında incelenmesi
- Alan keşfi - belirli alanları hangi türlerin içerdiğini bulma
- Alan türü keşfi - veri türüne göre alanları bulma (double, string, enum vb.)
- Enum değerlerini inceleme - tüm olası değerleri görme
- Enum kullanımını izleme - belirli enum'ların nerelerde kullanıldığını bulma
- Filtrelerle türleri inceleme - türleri kategorilerine göre listeleme
- JSON dışa aktarma - tür yapılarını dokümantasyon için dışa aktarma
- İstatistik analizi - alan türleri, enum sayıları ve kapsamlı ölçümler

!!! note "Bu kılavuzdaki sayılar anlık bir görüntüdür"
    Aşağıdaki sayılar ve örnek çıktılar mevcut `MetaRpcMT5` protobuf paketinden alınmıştır. API geliştikçe bu değerler **artabilir**; sizin çalıştırmanızda farklı toplamlar görebilirsiniz. Güncel değerler için `stats` ve ilgili komutları çalıştırın. Komutlar ve iş akışı değişmez.

---

## 🏁 Başlangıç

### Inspector'ı çalıştırma

```bash
cd examples
python main.py inspect
```

Etkileşimli bir komut istemi görürsünüz:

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

## 🧰 Kullanılabilir komutlar

| Komut | Açıklama | Örnek |
|---------|-------------|---------|
| `list` veya `ls` | Kullanılabilir tüm protobuf türlerini göster | `list` |
| `list --request` | Yalnızca Request türlerini göster | `list --request` |
| `list --reply` | Yalnızca Reply türlerini göster | `list --reply` |
| `list --data` | Yalnızca Data türlerini göster | `list --data` |
| `list --info` | Yalnızca Info türlerini göster | `list --info` |
| `<TypeName>` | Belirli bir türün yapısını incele | `PositionInfo` |
| `search <text>` veya `find <text>` | Metin içeren türleri ara | `search Order` |
| `field <name>` | Belirli bir alanı içeren tüm türleri bul | `field ticket` |
| `findtype <type>` | Belirli bir türdeki tüm alanları bul | `findtype double` |
| `enum <name>` | Tüm enum değerlerini göster | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Enum'un kullanıldığı yerleri bul | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Tür yapısını JSON olarak dışa aktar | `export PositionInfo` |
| `stats` | Ayrıntılı istatistikleri göster | `stats` |
| `help` veya `?` | Yardım mesajını göster | `help` |
| `exit` veya `quit` | Inspector'dan çık | `exit` |

---

## Uygulamalı örnekler

### Örnek 1: PositionInfo türünde hangi alanlar var?

**Komut:**
```
> PositionInfo
```

**Çıktı:**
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

### Örnek 2: "ticket" alanını içeren türleri bulun

**Komut:**
```
> field ticket
```

**Çıktı:**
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

### Örnek 3: Tüm ORDER_TYPE enum değerlerini görün

**Komut:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Çıktı:**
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

### Örnek 3a: Streaming olaylarındaki ORDER_TYPE enum değerlerini görün

**Komut:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Çıktı:**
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

**Not:** Streaming olaylarında (on_trade, on_trade_transaction vb.) `SUB_ENUM_*` enum'larını; işlem fonksiyonlarında (order_send, order_modify vb.) `ENUM_*_TF` enum'larını kullanın.

---

### Örnek 4: "Position" ile ilişkili tüm türleri bulun

**Komut:**
```
> search Position
```

**Çıktı:**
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

### Örnek 5: Kullanılabilir tüm türleri gösterin

**Komut:**
```
> list
```

**Çıktı:**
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

### Örnek 6: Tüm double alanları bulun

**Komut:**
```
> findtype double
```

**Çıktı:**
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

### Örnek 7: Enum'un kullanıldığı yerleri bul

**Komut:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Çıktı:**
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

### Örnek 8: Türü JSON olarak dışa aktarın

**Komut:**
```
> export PositionInfo
```

**Çıktı:**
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

### Örnek 9: İstatistikleri gösterin

**Komut:**
```
> stats
```

**Çıktı:**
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

### Örnek 10: Yalnızca Request türlerini listeleyin

**Komut:**
```
> list --request
```

**Çıktı:**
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

## 📦 Yaygın kullanım senaryoları

### KULLANIM SENARYOSU 1: "field not found" hatası alma

**Sorun:** Kodunuz `position.balance` değerini okumaya çalışıyor ancak çalışmıyor

**Çözüm:**
```
> field balance
```

**Sonuç:** Balance alanını gerçekten hangi türlerin içerdiğini gösterir
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Çözüm:** Balance pozisyonda değil, hesapta bulunur. `AccountSummaryData.account_balance` alanını okuyun (`MT5Service.get_account_summary()` veya `MT5Sugar.balance` üzerinden).

---

### KULLANIM SENARYOSU 2: "X hangi alanlara sahip?"

**Sorun:** `PositionInfo` içinde hangi verilerin olduğunu bilmiyorsunuz

**Çözüm:**
```
> PositionInfo
```

**Sonuç:** 20 alanın tamamını gösterir (ticket, type, symbol, profit vb.)

---

### KULLANIM SENARYOSU 3: "Geçerli enum değerleri nelerdir?"

**Sorun:** `order_type` için hangi değeri kullanacağınızı bilmiyorsunuz

**Çözüm:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Sonuç:** Tüm değerleri gösterir:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### KULLANIM SENARYOSU 4: "Position ile ilişkili türleri bulma"

**Sorun:** API'yi inceliyorsunuz ve pozisyonla ilişkili tüm yapıları görmek istiyorsunuz

**Çözüm:**
```
> search Position
```

**Sonuç:** Adında "Position" geçen 16 türün tamamını gösterir

---

### KULLANIM SENARYOSU 5: "Kullanılabilir olanlara göz atma"

**Sorun:** API'de yenisiniz ve keşfetmek istiyorsunuz

**Çözüm:**
```
> list
```

**Sonuç:** Kullanılabilir tüm türleri kategorilere göre gruplandırıp gösterir

---

### KULLANIM SENARYOSU 6: "Tüm fiyat alanlarını bulma"

**Sorun:** API'deki fiyatla ilgili tüm alanları bulmak istiyorsunuz

**Çözüm:**
```
> findtype double
```

**Sonuç:** Tüm double alanlarını (fiyat, hacim, kâr vb.) türe göre gruplandırıp gösterir

---

### KULLANIM SENARYOSU 7: "Bu enum nerede kullanılıyor?"

**Sorun:** Bir enum'unuz var ve hangi türlerin kullandığını öğrenmek istiyorsunuz

**Çözüm:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Sonuç:** Bu enum'u kullanan tüm türleri ve alanları gösterir

---

### KULLANIM SENARYOSU 8: "Dokümantasyon oluşturma"

**Sorun:** Ekip veya harici araçlar için tür yapısını dokümante etmeniz gerekiyor

**Çözüm:**
```
> export PositionInfo
```

**Sonuç:** Alan numaralarını, türleri ve enum değerlerini içeren eksiksiz JSON yapısını alırsınız

---

## ℹ️ İstatistikler

Inspector çalıştırıldığında mevcut protobuf paketinin tamamına ilişkin bilgiler sunar:

- **Toplam mesaj türü:** 216 (tüm MT5 gRPC protobuf mesaj türleri)
- **Toplam enum:** 60 (644 enum değeriyle)
- **Toplam alan:** 945 (tüm türlerde)
- **Alan türleri:** 167 farklı protobuf türü
- **Kapsam:** Taranan MT5 gRPC modüllerinin %100'ü

---

## Önemli enum'lar (sık kullanılanlar)

| Enum adı | Açıklama | Yaygın değerler |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Emir türleri (işlem fonksiyonları) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 değer) |
| `TMT5_ENUM_ORDER_TYPE` | Emir türleri (`order_send`) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT vb. (9 değer) |
| `SUB_ENUM_ORDER_TYPE` | Emir türleri (streaming olayları) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL vb. (9 değer) |
| `BMT5_ENUM_POSITION_TYPE` | Pozisyon yönü | BMT5_POSITION_TYPE_BUY, …_SELL (2 değer) |
| `BMT5_ENUM_ORDER_STATE` | Emir durumları | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 değer) |
| `SUB_ENUM_DEAL_TYPE` | Deal türleri (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL vb. (18 değer) |
| `BMT5_ENUM_DEAL_REASON` | Deal'in gerçekleşme nedeni | Client, Expert, SL, TP, Mobile (11 değer) |
| `BMT5_ENUM_POSITION_REASON` | Pozisyonun açılma nedeni | Client, Mobile, Web, Expert, SL, TP, SO (7 değer) |
| `SymbolInfoDoubleProperty` | Sembol fiyat özellikleri | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 değer) |
| `SymbolInfoIntegerProperty` | Sembol integer özellikleri | DIGITS, SPREAD, TRADE_MODE vb. (37 değer) |
| `AccountInfoDoublePropertyType` | Hesabın double özellikleri | BALANCE, EQUITY, MARGIN vb. (14 değer) |

**Not:** Enum adı önekleri, kullanım bağlamını belirtir:

- `TMT5_*` / `ENUM_*_TF` - işlem fonksiyonlarının enum'ları (order_send, order_calc_*)
- `BMT5_*` - temel MT5 enum'ları (pozisyonlar, emirler, geçmiş veriler ve nedenler)
- `SUB_*` - abonelik/streaming enum'ları (gerçek zamanlı olaylar)

---

## Özellikler

| Özellik | Açıklama |
|---------|-------------|
| **Büyük/küçük harfe duyarsız arama** | `search Order` = `search order` |
| **Kısmi alan eşleştirme** | `field profit`, hem `profit` hem de `take_profit` alanlarını bulur |
| **Tür kategorilendirme** | `[Request]`, `[Reply]`, `[Data]` ve `[Info]` etiketlerini gösterir |
| **Kategori filtreleme** | `list --request`, `list --reply` vb. |
| **Alan türü arama** | `findtype double`, tüm double alanlarını bulur |
| **Enum kullanımını izleme** | `whereenum <name>`, enum'un nerelerde kullanıldığını gösterir |
| **JSON dışa aktarma** | `export <TypeName>` yapılandırılmış JSON çıktısı verir |
| **Ayrıntılı istatistikler** | `stats`, kapsamlı ölçümleri gösterir |
| **Dizi göstergeleri** | Tekrarlanan/dizi alanları için `[]` soneki |
| **Protobuf alan numaraları** | Her alan için `#N` numarasını gösterir |
| **Akıllı hata mesajları** | Tür bulunamadığında alternatifler önerir |

---

## Etkileşimli oturum örneği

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

## Uygulama ayrıntıları

Protobuf Inspector, Python reflection kullanarak şunları yapar:

1. Başlangıçta tüm protobuf türlerini kaydeder
2. Şunlar için bellek içi indeksler oluşturur:
   - Alan adları → tür eşlemesi
   - Alan türleri → alan eşlemesi
   - Enum adları → kullanım eşlemesi
3. Anında arama ve sorgulama sağlar
4. Çıktıyı düzenli ve anlaşılır biçimde biçimlendirir
5. Tüm metadata ile JSON'a aktarır

**Kaynak dosya:** `examples/0_common/16_protobuf_inspector.py`

**Taranan modüller:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming olayları, SUB_ENUM_* enum'ları)
- `mt5_term_api_connection_pb2` (bağlantı yönetimi)

---

## Teknik notlar

- **MT5 bağlantısı gerekmez** - Tür tanımlarını inceleyen tamamen offline bir araçtır
- **Eksiksiz kapsam** - Taranan MT5 gRPC modüllerindeki tüm türler ve enum'lar
- **Anında arama** - Hızlı sorgulama için bellek içi indeksler
- **Yalnızca geliştirme amaçlıdır** - Canlı ortamda kullanılmak üzere tasarlanmamıştır
- **Python reflection** - İnceleme için protobuf DESCRIPTOR API'sini kullanır
- **JSON dışa aktarma** - Harici dokümantasyon araçlarıyla uyumludur

---

## Bu araç ne zaman kullanılmalı?

**Inspector'ı şu durumlarda kullanın:**

- MT5 gRPC API yapısını öğrenirken
- "field not found" hatalarını ayıklarken
- Kullanılabilir protobuf türlerini keşfederken
- Enum değerlerine bakarken
- API çağrıları için doğru request/response türlerini bulurken
- Kod yazmadan önce message yapılarını anlamak için
- Belirli bir türdeki tüm alanları belirlerken (ör. tüm double alanları)
- API genelinde enum kullanımını takip ederken
- Türler için dokümantasyon oluştururken
- API istatistiklerini analiz ederken

**Şu amaçlarla kullanmayın:**

- Çalışma zamanı verilerini inceleme (debugger kullanın)
- Canlı ortam kodu (bu bir geliştirme aracıdır)
- API bağlantısını test etme (demo bağlantısı kullanın)

---

## İpuçları

1. **Aramayla başlayın** - Genel konuyu biliyorsanız önce `search <keyword>` komutunu kullanın
2. **Alan aramasını kullanın** - Bir alan adını biliyor ancak türünü bilmiyorsanız `field <name>` komutunu kullanın
3. **Enum değerlerini erkenden inceleyin** - Enum değerlerini anlamak, ileride hata ayıklarken zaman kazandırır
4. **Takıldığınızda `list` komutundan yararlanın** - Kullanılabilir türlere göz atmak için `list` komutunu kullanın
5. **Büyük/küçük harf fark etmez** - Daha hızlı olması için komutları küçük harfle yazın
6. **Filtrelerden yararlanın** - `list --request` yalnızca ihtiyacınız olanları gösterir
7. **Türe göre bulun** - Tüm fiyat/hacim alanlarını görmek için `findtype double` komutunu kullanın
8. **Enum kullanımını izleyin** - `whereenum` türler arasındaki ilişkileri gösterir
9. **Belgeler için dışa aktarın** - Ekip belgeleri için JSON oluşturmak üzere `export` komutunu kullanın
10. **İstatistikleri kontrol edin** - API yapısına genel bakış için `stats` komutunu kullanın

---

## Hızlı başlangıç iş akışı

**API'yi keşfetmeye yönelik başlangıç iş akışı:**

```bash
# 1. Inspector'ı başlat
cd examples
python main.py inspect

# 2. Kullanılabilir türlere göz at
> list

# 3. İhtiyacınız olanı ara
> search Position

# 4. Bir türü incele
> PositionInfo

# 5. Enum değerlerini kontrol et
> enum ENUM_ORDER_TYPE_TF

# 6. İlişkili türleri bul
> field ticket

# 7. Alanları türe göre bul
> findtype double

# 8. Enum kullanımını kontrol et
> whereenum ENUM_ORDER_TYPE_TF

# 9. Ayrıntılı istatistikleri al
> stats

# 10. JSON olarak dışa aktar
> export PositionInfo
```

---

## Öğrenme oturumu örneği

**Amaç:** "Bir pozisyonu kapatmak istiyorum, neye ihtiyacım var?"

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

# Artık şunları biliyorsunuz:
# - OrderCloseRequest kullanarak pozisyonu kapatın (ticket, isteğe bağlı kısmi hacim, slippage)
# - OrderCloseReply yanıtını alırsınız; işlemin başarılı olması için returned_code == 10009 değerini kontrol edin
#   (RETURN_CODES_REFERENCE.md dosyasına bakın)
# - Pratikte MT5Sugar.close_position(ticket) tüm bu adımları sizin için tek çağrıda gerçekleştirir
```

---

## Sorun giderme

**S: Tür bulunamadı**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**C:** Benzer türleri bulmak için kısmi adla arama yapın

---

**S: Birden fazla tür eşleşiyor**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**C:** İhtiyacınızı karşılayan belirli türü seçin (ör. canlı pending/açık emir için `OpenedOrderInfo`).

---

**S: OpenedOrderInfo ile OrderSendRequest arasındaki fark nedir?**

**C:** Inspector'ı kullanın:

- `OpenedOrderInfo` - Mevcut bir emir hakkındaki bilgiler (state, zamanlar, type vb. 24 alan)
- `OrderSendRequest` - Yeni emir oluşturma request'i (emir parametreleri için 13 alan)

Kural:

- `*Request` - API metoduna girdi (gönderdiğiniz veri)
- `*Reply` - API metodunun çıktısı (aldığınız veri)
- `*Info` - Varlıklara ilişkin yapılandırılmış veriler (position, order, deal, symbol)
- `*Data` - Reply içinde döndürülen payload veri yapıları

---

**S: Hangi alanlar double, hangileri int64?**

**C:** Alan türü aramasını kullanın:

```
> findtype double    # Tüm fiyat/hacim/kâr alanları
> findtype int64     # Tüm ID/magic/ticket alanları
> findtype string    # Tüm metin alanları (sembol, yorum vb.)
```

---

**S: X enum'u nerede kullanılıyor?**

**C:** Enum kullanım aramasını kullanın:

```
> whereenum ENUM_ORDER_TYPE_TF
# Bu enum’u kullanan tüm türleri ve alanları gösterir
```

---

## Komutlar için hızlı başvuru

```
TEMEL KOMUTLAR:
  list               - Tüm türleri göster
  list --request     - Yalnızca Request türlerini göster
  <TypeName>         - Tür yapısını incele
  search <text>      - Türe göre ara
  field <name>       - Bu alanı içeren türleri bul
  enum <name>        - Enum değerlerini göster

DİĞER KOMUTLAR:
  findtype <type>    - Türüne göre alanları bul
  whereenum <name>   - Enum kullanım yerlerini bul
  export <TypeName>  - JSON olarak dışa aktar
  stats              - İstatistikleri göster

GEZİNME:
  help               - Yardımı göster
  exit               - Inspector'dan çık
```

---

**Sonraki adımlar:**

- `python main.py inspect` komutunu çalıştırıp keşfe başlayın!
- Eksiksiz API dokümantasyonu için [MT5Account ana genel bakış](../MT5Account/MT5Account.Master.Overview.md) sayfasına bakın
- `examples/` içindeki demo örneklerini deneyin
- error code'lar için [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) dosyasına bakın
- Kod örnekleri için [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) dosyasına bakın
