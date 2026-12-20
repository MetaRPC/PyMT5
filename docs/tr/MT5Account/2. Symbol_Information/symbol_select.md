# Market Watch’a symbol ekleme veya kaldırma

> **İstek:** işlem ve veri aboneliklerinde kullanılabilir olması için Market Watch penceresine symbol ekleme veya kaldırma.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolSelect` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Market Watch penceresine symbol ekler veya kaldırır (sembolü alım satım ve abonelikler için kullanılabilir ya da kullanılamaz hâle getirir).
* **Neden gerekli?** Alım satım yapmadan veya symbol verilerine abone olmadan önce gereklidir; MT5 yalnızca Market Watch’ta bulunan sembollerde işlem yapılmasına izin verir.
* **Ne zaman kullanılmalı?** Bir sembolde alım satım yapmadan veya verilerine abone olmadan önce ve kullanılmayan sembolleri temizlerken kullanın.

---

## 🎯 Amaç

Market Watch’ı yönetmek için kullanın:

* Alım satımdan önce sembolü Market Watch’a ekleyin
* Kotasyon abonelikleri için sembolü etkinleştirin
* Gereksiz yükü azaltmak için kullanılmayan sembolleri kaldırın
* Alım satım ortamını program aracılığıyla hazırlayın
* Alım satım seansı sonrasında Market Watch’ı temizleyin
* Symbolün işlemler için kullanılabilir olduğunu doğrulayın

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_select - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Metot imzası

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**İstek mesajı:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Reply mesajı:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (zorunlu)        | sembol adı (ör. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (zorunlu)       | `True` = Market Watch’a ekle, `False` = kaldır          |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)               |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

---

## ⬆️ Çıktı

| Alan     | Tür   | Python türü | Açıklama                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | İşlem başarılıysa `True`, başarısızsa `False`         |

**Dönüş değeri:** Metot, başarı durumunu içeren bir `SymbolSelectData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri

Bu metot enum kullanmaz.

---

## 🧩 Notlar ve ipuçları

* **İşlem öncesi gereklilik:** Sembolde işlem yapmadan veya verilerine abone olmadan önce sembol MUTLAKA Market Watch’ta bulunmalıdır.
* **Idempotent operation:** Zaten seçili bir sembolü eklemek veya zaten kaldırılmış bir sembolü kaldırmak başarılı sonuç döndürür.
* **Non-existent symbol:** Mevcut olmayan bir symbol seçilirse `success=False`.
* **Market Watch yönetimi:** MT5’te hangi sembollerin görünür olacağını program aracılığıyla yönetmek için kullanın.
* **Performans:** Kullanılmayan sembolleri Market Watch’tan kaldırmak performansı artırabilir ve ağ trafiğini azaltabilir.
* **Sembol grupları:** Bazı aracı kurumlar sembolleri gruplara ayırır. Sonekler dâhil sembol adının tam olarak eşleştiğinden emin olun.
* **Büyük/küçük harf duyarlılığı:** Sembol adları büyük/küçük harfe duyarlıdır (genellikle büyük harfle yazılır).
* **Başarı göstergesi:** İşlemin başarılı olduğunu doğrulamak için her zaman `data.success` değerini kontrol edin.

---

## 🔗 Kullanım örnekleri

### 1) Market Watch’a symbol ekleme (ÖNERİLEN)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Alım satımdan önce sembolü Market Watch’a ekler"""

    # Symbolü ekleyin
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} Market Watch’a eklendi")
        return True
    else:
        print(f"Eklenemedi: {symbol} Market Watch’a")
        return False

# Kullanım
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch’tan symbol kaldırma

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Temizlik amacıyla sembolü Market Watch’tan kaldırır"""

    # Symbolü kaldırın
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} Market Watch’tan kaldırıldı")
        return True
    else:
        print(f"Kaldırılamadı: {symbol}")
        return False

# Kullanım
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Error-handling ile birden fazla sembol ekleme

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Market Watch’a birden fazla symbol ekler"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nEklenen: {len(results['added'])}, Başarısız: {len(results['failed'])}")
    return results

# Kullanım
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Alım satım ortamını hazırlama

```python
async def setup_trading_symbols(account: MT5Account):
    """İşlem seansından önce sembolleri hazırlar"""

    # Gerekli sembolleri tanımlayın
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Alım satım ortamı hazırlanıyor...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} hazır")
        else:
            print(f"  {symbol} BAŞARISIZ - sembol adını kontrol edin")
            return False

    print("All symbol hazır for trading!")
    return True

# Kullanım
if await setup_trading_symbols(account):
    print("Alım satım stratejisi başlatılıyor...")
```

### 5) Kullanılmayan sembolleri temizleme

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Belirtilenler dışındaki tüm sembolleri kaldırır"""

    # Tüm sembolleri alın currently in Market Watch

    # Toplam sembol sayısını alın
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Önce tüm adları toplayın: semboller kaldırıldığında indeksler değişir,
    # Bu nedenle listeyi indeks üzerinden dolaşırken sembolleri kaldırmayın.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Ardından ayrı bir döngüde keep listesinde olmayanları kaldırın
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Kaldırıldı: {symbol}")

    print(f"\nRemoved {len(removed)} symbol from Market Watch")
    return removed

# Kullanım
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Symbol seçimini timeout ile doğrulama

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Symbolü timeout ile seçer"""

    # Deadline hesaplayın
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"İşlem başarısız: {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Zaman aşımı veya hata seçilirken {symbol}: {e}")
        return False

# Kullanım
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Strateji için sembolleri hazırlama

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Bir işlem stratejisi için Market Watch'ı hazırla

    Parametreler:
        strategy_symbols: {symbol: should_select} biçimindeki sözlük
    """

    print("Strateji için Market Watch yapılandırılıyor...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nSonuçlar: {success_count} başarılı, {fail_count} başarısız")

    if fail_count > 0:
        print("UYARI: Bazı semboller başarısız oldu; sembol adlarını kontrol edin")
        return False

    return True

# Kullanım
strategy_config = {
    "EURUSD": True,   # Add
    "GBPUSD": True,   # Add
    "USDJPY": True,   # Add
    "XAUUSD": False,  # Remove
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch başarıyla yapılandırıldı!")
```

---

## 📚 Ayrıca bakınız

* [symbol_exist](./symbol_exist.md) - Symbolün var olup olmadığını kontrol etme on server
* [symbol_name](./symbol_name.md) - Sembol adını indeksine göre alın
* [symbols_total](./symbols_total.md) - Toplam sembol sayısını alın
* [symbol_info_tick](./symbol_info_tick.md) - Symbolün tick verisini alın (önce symbol seçilmelidir)
