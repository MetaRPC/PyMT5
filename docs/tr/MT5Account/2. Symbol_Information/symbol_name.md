# sembol adını indeksine göre alma

> **İstek:** indeks numarasına göre sembol adını alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_name(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolName` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Retrieve sembol adı by its numerical index position in the symbol list.
* **Neden gerekli?** Enumerate symbol sequentially, iterate through kullanılabilir symbol programmatically.
* **Ne zaman kullanılmalı?** Tüm platformdaki veya Market Watch’taki sembolleri dolaşmak için `symbols_total()` ile birlikte kullanın.

---

## 🎯 Amaç

Sembolleri listelemek için kullanın:

* Kullanılabilir tüm sembollerde dolaşın
* Market Watch’taki sembolleri indekslerine göre alın
* Symbol listelerini program aracılığıyla oluşturun
* Symbol seçim arayüzü oluşturun
* Kullanılabilir işlem enstrümanlarını keşfedin
* İndeks numaralarını sembol adlarıyla eşleştirin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_name - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Metot imzası

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**İstek mesajı:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (zorunlu)        | symbol index (zero-based, starting at 0)                |
| `selected`    | `bool` (zorunlu)       | True = yalnızca Market Watch’taki semboller, False = tüm kullanılabilir semboller |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)               |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

---

## ⬆️ Çıktı

| Alan  | Tür     | Python türü | Açıklama                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | sembol adı at the specified index |

**Dönüş değeri:** Metot, sembol adını içeren `name` alanına sahip bir `SymbolNameData` nesnesi döndürür.

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` kullanılarak otomatik yeniden bağlanma sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Değere erişim:** Döndürülen nesnede sembol adını içeren bir `.name` string alanı bulunur.
* **İndeks range:** Geçerli indeksler 0 ile `symbols_total() - 1` arasındadır. Aralık dışındaki indeksler hata oluşturur.
* **Selected vs all:** Market Watch sembolleri için `selected=True`, aracı kurumun tüm sembolleri için `selected=False` kullanın.
* **Order dependency:** Market Watch değiştirilirse çağrılar arasında sembollerin sırası değişebilir.
* **Sıfır tabanlı indeksleme:** İlk sembol 1’de değil, 0 indeksinde yer alır.
* **`symbols_total()` ile birlikte kullanma:** Geçerli indeks aralığını öğrenmek için önce `symbols_total()` çağrısını yapın.

---

## 🔗 Kullanım örnekleri

### 1) Market Watch’taki tüm sembolleri alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch’taki tüm sembollerin listesini alır"""

    # Market Watch’taki toplam sembol sayısını alın
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Bulunan: {total} Market Watch sembolü")

    # Tüm sembol adlarını dolaşıp toplayın
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Kullanım
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch sembolleri: {mw_symbols}")
```

### 2) Broker’daki tüm kullanılabilir sembolleri alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Broker’da bulunan TÜM sembollerin listesini alır"""

    # Tüm sembollerin toplam sayısını alın
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Bulunan toplam aracı kurum sembolü: {total}")

    # Tüm sembol adlarını dolaşıp toplayın
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Kullanım
all_symbols = await get_all_broker_symbols(account)
print(f"Kullanılabilir toplam symbol sayısı: {len(all_symbols)}")
```

### 3) Market Watch’taki ilk 10 sembolü yazdırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch’taki ilk N symbolü görüntüler"""

    print(f"İlk {count} Market Watch sembolleri:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] İndeks {i}: {e}")
            break

# Kullanım
await print_first_symbols(account, count=10)
```

### 4) Desenle eşleşen sembolleri bulma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Bir metin deseniyle eşleşen sembolleri bulur"""

    # Toplam sayıyı alın
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Eşleşen sembolleri arayın
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Kullanım
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Bulunan: {len(usd_symbols)} symbol containing 'USD': {usd_symbols}")
```

### 5) Market Watch’taki sembolleri tüm kullanılabilir sembollerle karşılaştırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch sembollerini tüm available sembollerle karşılaştırır"""

    # Market Watch sembollerini alın
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Broker’daki tüm sembolleri alın
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbol istatistikleri:")
    print(f"  Market Watch: {mw_total} symbol")
    print(f"  Broker’dan kullanılabilir: {all_total} symbol")
    print(f"  Market Watch’ta olmayanlar: {all_total - mw_total} symbol")

# Kullanım
await compare_symbol_lists(account)
```

### 6) Error-handling kullanarak sembolleri alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Sembolleri kapsamlı error-handling ile alır"""

    symbols = []

    try:
        # Toplam sayıyı alın
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Error-handling kullanarak döngüde gezin
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Şu indeksteki symbol alınırken hata oluştu: {i}: {e}")
                # Sonraki sembolle devam edin
                continue

        print(f"Successfully retrieved {len(symbols)} out / {total} symbol")

    except Exception as e:
        print(f"Symbol sayısı alınırken hata oluştu: {e}")

    return symbols

# Kullanım
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Sembol adını timeout ile alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Deadline belirleyin
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"İlk symbol: {symbol_data.name}")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

### 8) Metadata ile symbol sözlüğü oluşturma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """İndeksleri symbol bilgileriyle eşleyen bir sözlük oluşturur"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Ek bilgileri alın
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Kullanım
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (basamak={info['digits']})")
```

---

## 📚 Ayrıca bakınız

* [symbols_total](./symbols_total.md) - Toplam sembol sayısını alın (symbol_name çağrısından önce kullanın)
* [symbol_exist](./symbol_exist.md) - Belirli bir sembolün var olup olmadığını kontrol etme
* [symbol_select](./symbol_select.md) - Market Watch’a symbol ekleyin/kaldırın
