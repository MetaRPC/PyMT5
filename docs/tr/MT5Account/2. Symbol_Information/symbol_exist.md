# sembolün mevcut olup olmadığını kontrol etme

> **İstek:** belirtilen ada sahip sembolün işlem platformunda bulunup bulunmadığını kontrol etme.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolExist` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Symbolün var olup olmadığını ve standart mı özel mi olduğunu kontrol eder.
* **Neden gerekli?** Alım satım yapmadan veya veri sorgulamadan önce sembol adlarını doğrulayın.
* **Ne zaman kullanılmalı?** Alım satım yapmadan veya symbol verilerine abone olmadan önce bu metodu kullanın.

---

## 🎯 Amaç

Sembolleri doğrulamak için kullanın:

* Symbolün platformda var olup olmadığını kontrol edin
* Standart ve özel sembolleri ayırt edin
* Kullanıcı girdisini doğrulayın
* Mevcut olmayan sembolleri sorgularken oluşabilecek hataları önleyin
* Alım satım öncesi doğrulama

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_exist - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Metot imzası

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**İstek mesajı:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Reply mesajı:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (zorunlu)        | Kontrol edilecek sembolün adı                                  |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

---

## ⬆️ Çıktı - `SymbolExistData`

| Alan       | Tür   | Python türü | Açıklama                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | Symbol varsa True                            |
| `is_custom` | `bool` | `bool`      | Symbol özelse (standart değilse) True          |

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı yerleşik koruma sağlar.
* **Büyük/küçük harf duyarlılığı:** sembol adları büyük/küçük harfe duyarlıdır.

---

## 🔗 Kullanım örnekleri

### 1) Symbolün var olup olmadığını kontrol etme

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD mevcut ({symbol_type})")
    else:
        print("[ERROR] EURUSD mevcut değil")
```

### 2) Alım satım öncesinde sembolü doğrulama

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Alım satımdan önce sembolün mevcut olduğunu doğrular"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} mevcut değil")
        return False

    print(f"[OK] Symbol {symbol} doğrulandı")
    return True

# Kullanım:
if await validate_symbol(account, "EURUSD"):
    # İşlem emri gönderin
    pass
```

### 3) Birden fazla sembolü kontrol etme

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Hangi sembollerin mevcut olduğunu kontrol eder"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Sonuçları yazdırın
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'mevcut' if exists else 'bulunamadı'}")

    return results

# Kullanım:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Geçerli sembolleri filtreleme

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Mevcut olmayan sembolleri filtreler"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} / {len(symbols)} symbol geçerli")
    return valid_symbols

# Kullanım:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Özel sembolleri belirleme

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Get symbol type (standard/custom/bulunamadı)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Kullanım:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD türü: {symbol_type}")
```

---

## Yaygın kullanım kalıpları

### Hızlı varlık kontrolü

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Symbolün exists olup olmadığını hızlıca kontrol eder"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Ayrıca bakınız

* [symbols_total](./symbols_total.md) - Toplam sembol sayısını alma
* [symbol_name](./symbol_name.md) - Sembol adını indeksine göre alın
* [symbol_select](./symbol_select.md) - Market Watch’a symbol ekleme/kaldırma
