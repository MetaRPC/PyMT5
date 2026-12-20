# ENUM Kullanım Referansı - MT5Account (Python)

> Tüm MT5Account düşük seviyeli metotlarında ENUM kullanımını gösteren tablo

---

## ✅ Özet istatistikler

| Metot grubu | ENUM içeren | Toplam | Yüzde |
|--------------|------------|-------|------------|
| **Hesap bilgileri** | 4 | 4 | 100% |
| **Sembol bilgileri** | 7 | 13 | 54% |
| **Pozisyonlar ve emirler** | 3 | 6 | 50% |
| **Piyasa derinliği/DOM** | 1 | 3 | 33% |
| **İşlem operasyonları** | 6 | 6 | 100% |
| **Streaming metotları** | 3 | 5 | 60% |
| **TOPLAM** | **24** | **37** | **65%** |

---

## 👤 1. Hesap bilgileri (4 metot)

### 4/4 metot ENUM kullanıyor (%100)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Toplam: 1 ENUM (3 değer) | Tüm hesap verilerini tek çağrıda al (ÖNERİLİR) | - | `MrpcEnumAccountTradeMode` (3 değer) - Hesap türü: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (14 değer) | double türündeki özellikleri al (Balance, Equity, Margin vb.) | `AccountInfoDoublePropertyType` (14 değer): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (11 değer) | integer türündeki özellikleri al (Login, Leverage vb.) | `AccountInfoIntegerPropertyType` (11 değer): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (4 değer) | string türündeki özellikleri al (Currency, Company vb.) | `AccountInfoStringPropertyType` (4 değer): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Sembol bilgileri (13 metot)

### 7/13 metot ENUM kullanıyor (%54)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Toplam/seçili sembol sayısını say | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Sembolün mevcut olup olmadığını kontrol et | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | İndekse göre sembol adını al | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Sembolü Market Watch'a ekle/kaldır | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Sunucuyla senkronizasyon durumunu kontrol et | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (60 değer) | double türündeki özellikleri al (Bid, Ask, Point vb.) | `SymbolInfoDoubleProperty` (60 değer) - Özellik seçici | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (37 değer) | integer türündeki özellikleri al (Digits, Spread vb.) | `SymbolInfoIntegerProperty` (37 değer) - Özellik seçici | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (15 değer) | string türündeki özellikleri al (Description vb.) | `SymbolInfoStringProperty` (15 değer) - Özellik seçici | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (9 değer) | Emir türleri için teminat gereksinimlerini al | `ENUM_ORDER_TYPE` (9 değer) - Emir türü | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Son tick verilerini timestamp ile al | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (7 değer) | Kotasyon seansı saatlerini al | `BMT5_ENUM_DAY_OF_WEEK` (7 değer) - Haftanın günü | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (7 değer) | İşlem seansı saatlerini al | `BMT5_ENUM_DAY_OF_WEEK` (7 değer) - Haftanın günü | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Toplam: 14 ENUM | Birden fazla sembolün ayrıntılı parametrelerini al | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 değer) - Sıralama modu | **SymbolParameters içinde 13 ENUM:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Pozisyon ve emir bilgileri (6 metot)

### 3/6 metot ENUM kullanıyor (%50)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Açık pozisyon sayısını say | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Toplam: 7 ENUM | Açık tüm emir ve pozisyonları al | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 değer) - Sıralama modu | **6 ENUM:**<br>**In PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**In OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Yalnızca ticket numaralarını al (daha az veri) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Toplam: 8 ENUM | Geçmiş emirleri sayfalama ile al | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 değer) - Sıralama modu | **7 ENUM:**<br>**In OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**In DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Toplam: 2 ENUM | Geçmiş pozisyonları P&L ile al | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 değer) - Sıralama modu | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 değer) - Emir türü |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Sembollerin tick değeri ve boyutunu al | - | - |

---

## 📚 4. Piyasa derinliği / DOM (3 metot)

### 1/3 metot ENUM kullanıyor (%33)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Piyasa derinliği güncellemelerine abone ol | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | DOM aboneliğini iptal et | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Toplam: 1 ENUM (4 değer) | Güncel piyasa derinliğinin anlık görüntüsünü al | - | `BookType` (4 değer) - Emir defterindeki emir türü: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. İşlem operasyonları (6 metot)

### 6/6 metot ENUM kullanıyor (%100)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Toplam: 2 ENUM (13 değer) | Piyasa veya bekleyen emir gönder | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 değer) - Emir türü<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 değer) - Emir geçerlilik süresi | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (4 değer) | Mevcut emir parametrelerini değiştir | `TMT5_ENUM_ORDER_TYPE_TIME` (4 değer) - Emir geçerlilik süresi | - |
| **order_close** | **[In: 0, Out: 1]**<br>Toplam: 1 ENUM (3 değer) | Piyasa veya bekleyen emri kapat | - | `MRPC_ORDER_CLOSE_MODE` (3 değer): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Toplam: 4 ENUM (23 değer) | Emri göndermeden önce doğrula | **4 ENUM in MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 değer) - İşlem eylemi türü<br>`ENUM_ORDER_TYPE_TF` (9 değer) - Emir türü<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 değer) - Emir gerçekleştirme politikası<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 değer) - Emir geçerlilik süresi | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (9 değer) | Gerekli teminatı hesapla | `ENUM_ORDER_TYPE_TF` (9 değer) - Emir türü | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Toplam: 1 ENUM (9 değer) | Olası kâr/zararı hesapla | `ENUM_ORDER_TYPE_TF` (9 değer) - Emir türü | - |

---

## 📡 6. Streaming metotları (5 metot)

### 3/5 metot ENUM kullanıyor (%60)

| Metot | ENUM sayısı | Açıklama | Girdi ENUM'ları | Çıktı ENUM'ları |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Tick verilerini stream et (Bid/Ask güncellemeleri) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Toplam: 11 ENUM (75 değer) | İşlem olaylarını stream et | - | **1 doğrudan + iç içe yapılarda 10 ENUM:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 değer) - OnTradeData.type<br>2-11. **event_data iç içe yapılarında:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Toplam: 1 ENUM (2 değer) | Pozisyon P&L güncellemelerini stream et | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 değer) - OnPositionProfitData.type alanındaki olay türü |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Toplam: 0 ENUM | Ticket değişikliklerini akış olarak ilet | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Toplam: 9 ENUM (107 değer) | İşlem transaction olaylarını stream et | - | **9 benzersiz türden 11 ENUM alanı:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 değer) - OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction içinde:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 değer), SUB_ENUM_ORDER_TYPE (9 değer), SUB_ENUM_ORDER_STATE (10 değer), SUB_ENUM_DEAL_TYPE (18 değer), SUB_ENUM_ORDER_TYPE_TIME (4 değer)<br>7-10. **MqlTradeRequest içinde:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 değer), SUB_ENUM_ORDER_TYPE (9 değer), SUB_ENUM_ORDER_TYPE_FILLING (4 değer), SUB_ENUM_ORDER_TYPE_TIME (4 değer)<br>11. **MqlTradeResult içinde:** MqlErrorTradeCode (42 değer) |

---

## Önemli notlar

### Python'da ENUM erişimi

Python, ENUM'lara protobuf modülleri üzerinden erişir:

**Doğru:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM kullanımı
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Yanlış:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Özel durumlar

**1. AccountInfoInteger ve SymbolInfoInteger:**

- Bazı özellikler **ENUM'ları temsil eden** değerler döndürür; ancak bunlar `int64` türünde gelir

- Bunlar **türlü ENUM değildir**, yalnızca sayıdır!

**2. ReturnedCode:**

- İşlem operasyonlarındaki ReturnedCode alanı **ENUM değildir**

- Standart bir uint32 işlem dönüş kodudur

---

## Ayrıca bakınız

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — gruplara ayrılmış tüm düşük seviyeli metotlar (Hesap, Sembol, Pozisyon ve emirler, Piyasa derinliği, İşlem, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — işlem dönüş kodları (ENUM değildir).
- [Glossary → Enums](GLOSSARY.md) — ENUM'lara protobuf modüllerinden nasıl erişileceği.
