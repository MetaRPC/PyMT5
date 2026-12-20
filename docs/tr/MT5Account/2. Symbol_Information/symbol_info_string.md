# sembolün string türü özelliğini alma

> **İstek:** bir sembolün string türündeki özellik değerini alma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolInfoString` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Bir sembolün tek bir string türü özellik değerini (DESCRIPTION, CURRENCY_BASE, PATH vb.) alır.
* **Neden gerekli?** Para birimi kodları, açıklamalar ve meta veriler gibi metin türündeki belirli sembol özelliklerini alın.
* **Ne zaman kullanılmalı?** Birden fazla özellik için `symbol_params_many()` kullanın. Tek bir özelliği sorgulamak için bu metodu tercih edin.

---

## 🎯 Amaç

Belirli string türü sembol özelliklerini sorgulamak için kullanın:

* Sembol açıklamasını ve görüntüleme adını alın
* Para birimi kodlarını alın (base, profit, margin)
* Sembol yolunu ve sınıflandırmasını kontrol edin
* Borsa ve ISIN bilgilerini alın
* Sembol formülünü ve metadata bilgilerini sorgulayın
* Banka ve ülke bilgilerini kontrol edin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_info_string - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Metot imzası

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**İstek mesajı:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Girdi

| Parametre   | Tür                             | Açıklama                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (zorunlu)                 | sembol adı                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Alınacak özellik (DESCRIPTION, PATH vb.) |
| `deadline`    | `datetime` (isteğe bağlı)             | gRPC çağrısı için deadline (UTC tarih ve saati) |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event |

---

## ⬆️ Çıktı

| Alan   | Tür     | Python türü | Açıklama                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Özelliğin string değeri   |

**Dönüş değeri:** Metot, istenen özelliği içeren `value` alanına sahip bir `SymbolInfoStringData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

 > **Not:** Python kodunda enum için market_info modülündeki tam yolu kullanın.

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | sembolün dayanak varlığı |
| `SYMBOL_CATEGORY` | 1 | symbol kategorisi |
| `SYMBOL_COUNTRY` | 2 | sembolün ülkesi |
| `SYMBOL_SECTOR_NAME` | 3 | Sektör name |
| `SYMBOL_INDUSTRY_NAME` | 4 | Endüstri name |
| `SYMBOL_CURRENCY_BASE` | 5 | Base para birimi |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Profit para birimi |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin para birimi |
| `SYMBOL_BANK` | 8 | Aracı banka |
| `SYMBOL_DESCRIPTION` | 9 | symbol açıklaması |
| `SYMBOL_EXCHANGE` | 10 | Borsa adı |
| `SYMBOL_FORMULA` | 11 | Özel sembollerin formülü |
| `SYMBOL_ISIN` | 12 | ISIN kodu |
| `SYMBOL_PAGE` | 13 | Web sayfası URL’si |
| `SYMBOL_PATH` | 14 | symbol ağacındaki symbol yolu |

**Python’da kullanım:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Symbol açıklamasını alın
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Açıklama: {desc.value}")

# Döviz çiftini alın
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Çift: {base.value}/{profit.value}")
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı otomatik yeniden bağlanma koruması `execute_with_reconnect` kullanılarak sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Değere erişim:** Döndürülen `SymbolInfoStringData` nesnesindeki `.value` alanı metin değerini içerir.
* **Para birimi özellikleri:** CURRENCY_BASE, CURRENCY_PROFIT ve CURRENCY_MARGIN, teminat ve kâr hesaplamaları için gereklidir.
* **Yol biçimi:** SYMBOL_PATH, ters eğik çizgi ayırıcılarını kullanır (ör. "Forex\\Majors\\EURUSD").
* **Boş değerler:** Broker tarafından tanımlanmamış bazı özellikler boş metin döndürebilir.
* **ISIN kodları:** Yalnızca hisse senedi ve tahvil gibi menkul kıymetlerde kullanılır.

---

## 🔗 Kullanım örnekleri

### 1) Symbol açıklamasını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Symbol açıklamasını alın
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Açıklama: {result.value}")  # Çıktı: Açıklama: Euro vs US Dollar
```

### 2) Para birimi üçlüsünü alma (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Üç para birimi kodunun tümünü alın
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD para birimleri:")
print(f"  Base para birimi: {base.value}")      # XAU (Altın)
print(f"  Profit para birimi: {profit.value}")  # USD
print(f"  Margin para birimi: {margin.value}")  # USD
```

### 3) Sembol yolunu alma ve hiyerarşiyi ayrıştırma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Yol hiyerarşisini ayrıştırın
path = result.value
folders = path.split("\\")

print(f"Symbol yolu: {path}")
print(f"Hiyerarşi: {' > '.join(folders)}")
# Çıktı: Hiyerarşi: Forex > Majors > EURUSD
```

### 4) Hisse senetlerinin ISIN kodunu alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN mevcut değil")
```

### 5) Borsa adını alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Borsa: {result.value}")
```

### 6) Symbol metadata’sını görüntüleme

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Symbolün string metadata bilgilerini kapsamlı biçimde görüntüler"""

    # Açıklamayı alın
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Yolu alın
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Para birimlerini alın
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol metadata bilgileri: {symbol}")
    print(f"  Açıklama: {desc.value}")
    print(f"  Yol: {path.value}")
    print(f"  Base para birimi: {base_curr.value}")
    print(f"  Profit para birimi: {profit_curr.value}")

# Kullanım
await display_symbol_metadata(account, "EURUSD")
```

### 7) Symbolü timeout ile alma

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Açıklama: {result.value}")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

---

## 📚 Ayrıca bakınız

* [symbol_info_double](./symbol_info_double.md) - Double türü özellikleri alma
* [symbol_info_integer](./symbol_info_integer.md) - Integer türü özellikleri alma
* [symbol_params_many](./symbol_params_many.md) - Tüm sembol parametresilerini tek seferde alma
