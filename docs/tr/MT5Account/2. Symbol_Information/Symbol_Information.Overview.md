# MT5Account - symbol bilgileri - Genel bakış

> symbol fiyatları, özellikleri, parametreleri ve işlem koşulları. Tek tek özellikleri sorgulayın veya symbol verilerinin tamamını alın.

## 📁 Bu bölümde neler var

* **[symbols_total](./symbols_total.md)** - kullanılabilir sembollerin **sayısı**.
* **[symbol_exist](./symbol_exist.md)** - **sembolün platformda bulunup bulunmadığını kontrol edin** platformda.
* **[symbol_name](./symbol_name.md)** - indeksine göre **sembol adını alır**.
* **[symbol_select](./symbol_select.md)** - Market Watch’a **symbol ekler/kaldırır**.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **symbol verilerinin** senkronize olup olmadığını kontrol eder.
* **[symbol_info_double](./symbol_info_double.md)** - **tek bir double türü özelliği** (BID, ASK, POINT, vb.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **tek bir integer türü özelliği** (DIGITS, SPREAD, vb.).
* **[symbol_info_string](./symbol_info_string.md)** - **tek bir string türü özelliği** (DESCRIPTION, CURRENCY_BASE, vb.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **güncel tick verilerini** (BID, ASK, hacim, zaman).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **teminat oranlarını** symbol ve emir türü için.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **kotasyon seans saatlerini** gün/hafta için.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **işlem seans saatlerini** gün/hafta için.
* **[symbol_params_many](./symbol_params_many.md)** - **tüm sembol parametresilerini tek seferde** (birden fazla özellik için ÖNERİLİR).

---

## 📚 Adım adım kılavuzlar

Kodun satır satır açıklandığı ayrıntılı anlatımlar için şu kılavuzlara göz atın:

* **[symbols_total - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Kısaca

* **symbols_total** - tüm platformda veya yalnızca Market Watch’ta kaç symbol bulunduğunu verir.
* **symbol_exist** - sembol adının geçerli olup olmadığını kontrol edin.
* **symbol_name** - sembol adını sıra numarasına göre getirir.
* **symbol_select** - Market Watch’ta sembolü gösterir/gizler.
* **symbol_is_synchronized** - symbol verilerinin güncel olduğunu doğrular.
* **symbol_info_double** - tek bir sayısal değeri alır (fiyat, spread vb.).
* **symbol_info_integer** - tek bir integer değeri alır (basamak sayısı, puan cinsinden spread vb.).
* **symbol_info_string** - tek bir metin değerini alır (açıklama, para birimi vb.).
* **symbol_info_tick** - güncel fiyat anlık görüntüsünü alır.
* **symbol_info_margin_rate** - teminat gereksinimlerini alır.
* **symbol_info_session_quote/trade** - işlem saatlerini alır.
* **symbol_params_many** - TÜM özellikleri tek çağrıda alır (en verimli yöntem).

> Genel kural: ihtiyacınız olan **tüm özellikler** - `symbol_params_many()` (ÖNERİLEN); ihtiyacınız olan **tek bir özellik** - `symbol_info_*`; ihtiyacınız olan **güncel fiyat** - `symbol_info_tick()`.

---

## Hızlı seçim

| İhtiyacınız olan                                          | Kullanılacak metot                           | Dönen değer                    | Temel parametreler                          |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Symbol sayısı                                     | `symbols_total`               | SymbolsTotalData (sayı)   | selected_only (bool)                |
| Symbolün varlığını kontrol etme                                  | `symbol_exist`                | SymbolExistData (bool)     | sembol adı                         |
| Sıra numarasına göre sembol adı                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Market Watch’a ekleme/kaldırma                         | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Veri senkronizasyonunu kontrol etme                              | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | sembol adı                         |
| Tek bir double değer                                  | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Tek bir integer değer                                 | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Tek bir string değer                                  | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Güncel tick (BID/ASK/hacim)                        | `symbol_info_tick`            | MrpcMqlTick                | sembol adı                         |
| Teminat oranları                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Kotasyon seansı saatleri                                  | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| İşlem seansı saatleri                                  | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| TÜM sembol parametresileri (ÖNERİLEN)                  | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (isteğe bağlı), pagination  |

---

## ℹ️ İlgili bilgiler ve dikkat edilmesi gerekenler

* **symbol_params_many** - Birden fazla özelliği almak için ÖNERİLİR (çok sayıda çağrı yerine tek çağrı).
* **BID vs ASK** - BID satış fiyatı, ASK alış fiyatıdır. Spread = ASK - BID.
* **DIGITS** - sembol fiyatındaki ondalık basamak sayısı (ör. EURUSD için 5: 1.12345).
* **SPREAD** - pip değil, puan cinsinden güncel spread (for 5-digit: 1 pip = 10 puan).
* **Market Watch** - fiyatları alabilmek için semboller Market Watch’ta bulunmalıdır.
* **Eşitleme** - İşlem yapmadan önce `symbol_is_synchronized()` sonucunu kontrol edin.
* **Seans saatleri** - gece yarısından itibaren saniye cinsinden döner (saat:dakika biçimine dönüştürün).
* **Tick data** - use `symbol_info_tick()` gerçek zamanlı fiyat anlık görüntüsü için.

---

## 🟢 Kısa örnekler

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Symbol parametrelerinin tamamını alın (ÖNERİLEN)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Basamak sayısı: {info.digits}")
    print(f"Sözleşme büyüklüğü: {info.trade_contract_size}")
```

```python
# Güncel tick verisini alın
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Belirli özellikleri alın
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.değer:.{digits_data.value}f}")
```

```python
# Symbolün mevcut olup olmadığını kontrol edin
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD mevcut ({'custom' if data.is_custom else 'standard'})")
```

```python
# Get all Market Watch symbol
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch sembolleri: {symbols}")
```

```python
# Symbolü ekleyin Market Watch’a
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol Market Watch’a eklendi")
```

```python
# Spread değerini hesaplayın in pips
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
# Parametreleriyle birlikte tüm sembolleri alın
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Toplam symbol: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Teminat oranlarını alın
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Başlangıç teminatı: {rates.initial_margin_rate}")
print(f"Sürdürme teminatı: {rates.maintenance_margin_rate}")
```

```python
# İşlem saatlerini kontrol et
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

print(f"Pazartesi trading: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Ayrıca bakınız

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hesap bakiyesini, özkaynağını ve kaldıraç oranını alma
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - açık pozisyonları ve emirleri yönetme
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - işlem gönderme ve yönetme
