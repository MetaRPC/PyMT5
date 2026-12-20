# sembolün senkronize olup olmadığını kontrol etme

> **İstek:** symbol verilerinin sunucuyla senkronize olup olmadığını kontrol etme.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Bir sembolün piyasa verilerinin aracı kurum sunucusuyla senkronize olup olmadığını kontrol eder.
* **Neden gerekli?** Fiyatları sorgulamadan veya emir göndermeden önce symbol verilerinin geçerli ve güncel olduğundan emin olun.
* **Ne zaman kullanılmalı?** Bir sembolü seçtikten sonra, tick verilerini okumadan önce veya sembolün kullanılabilirliğini doğrularken kullanın.

---

## 🎯 Amaç

Sembol verilerinin kullanılabilir olduğunu doğrulamak için bu metodu kullanın:

* Alım satımdan önce symbol senkronizasyonunu kontrol edin
* Validate symbol verileri sonra calling `symbol_select()`
* Tick verilerinin güncel ve geçerli olduğundan emin olun
* Eksik veya güncel olmayan piyasa verilerinin nedenini belirleyin
* Symbol seçimi için yeniden deneme mantığı ekleyin
* İşlemlerden önce symbol bağlantısını doğrulayın

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbol_is_synchronized - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Metot imzası

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**İstek mesajı:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply mesajı:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (zorunlu)        | Kontrol edilecek sembolün adı                                  |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)               |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

---

## ⬆️ Çıktı

| Alan          | Tür   | Python türü | Açıklama                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | Sembol verileri eşitlenmişse True        |

**Dönüş değeri:** Metot ``synchronized` boolean alanını içeren bir `SymbolIsSynchronizedData` nesnesi döndürür.

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarında `execute_with_reconnect` kullanılarak otomatik yeniden bağlanma sağlanır.
* **Varsayılan zaman aşımı:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **Değere erişim:** Döndürülen nesnede bir `.synchronized` alanı bulunur ( `.is_synchronized`).
* **Sembol seçimi:** `synchronized` değeri `False` ise, sembolü Market Watch’a eklemek için `symbol_select(symbol, True)` çağrısını yapın.
* **Eşitleme gecikmesi:** Bir sembol seçildikten sonra eşitleme 1–2 saniye sürebilir.
* **Retry logic:** Senkronizasyonu beklerken aralıklarla sorgulama yapın.
* **Tick data dependency:** Senkronize değilse `symbol_info_tick()` sıfır veya güncel olmayan değerler döndürebilir.
* **Hata değildir:** `False` dönmesi normal bir durumdur ve hata anlamına gelmez.

---

## 🔗 Kullanım örnekleri

### 1) Symbolün senkronize olup olmadığını kontrol etme

```python

# Senkronizasyon durumunu kontrol edin
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol senkronize")
else:
    print("Symbol senkronize DEĞİL")
```

### 2) Tick verisini almadan önce sembolün senkronize olduğundan emin olma

```python

async def get_synchronized_tick(account, symbol: str):
    """Tick verisini yalnızca symbol senkronizeyse alır"""

    # Senkronizasyonu kontrol edin
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} senkronize değil, seçiliyor...")

        # Symbolü seçin
        await account.symbol_select(symbol, True)

        # Senkronizasyon için kısa süre bekleyin
        import asyncio
        await asyncio.sleep(1)

        # Yeniden kontrol edin
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # Artık tick verisini güvenle alabilirsiniz
    tick = await account.symbol_info_tick(symbol)
    return tick

# Kullanım
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Timeout ile senkronizasyonu bekleme

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Symbolün senkronize olmasını timeout ile bekler"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Güncel durumu kontrol edin
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} senkronize")
            return True

        # Timeout durumunu kontrol edin
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Bekleme timeout’u: {symbol} senkronizasyonu")
            return False

        # Bir sonraki kontrolden önce bekleyin
        await asyncio.sleep(check_interval)

# Kullanım
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Alım satıma hazır")
else:
    print("Symbol mevcut değil")
```

### 4) Birden fazla sembolü toplu olarak kontrol etme

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Birden fazla sembolün senkronizasyon durumunu kontrol eder"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Kontrol hatası: {symbol}: {e}")
            results[symbol] = False

    # Sonuçları görüntüleyin
    print(f"{'Sembol':<10} {'Durum':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# Kullanım
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Symbolü seçip senkronizasyonu bekleme

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Symbolü seçer ve senkronizasyonu bekler"""

    # Önce zaten eşitlenmiş olup olmadığını kontrol et
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} zaten senkronize")
        return True

    # Symbolü seçin
    print(f"Seçiliyor: {symbol}...")
    await account.symbol_select(symbol, True)

    # Üstel geri çekilme aralığıyla yeniden deneyin
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} senkronize sonra {attempt + 1} deneme")
            return True

        print(f"Deneme {attempt + 1}/{max_retries}: bekleniyor...")

    print(f"Senkronizasyon başarısız: {symbol} sonra {max_retries} denemede")
    return False

# Kullanım
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Senkronizasyonu timeout parametresiyle kontrol etme

```python
from datetime import datetime, timedelta, timezone

# Deadline belirleyin for the call
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol senkronize")
    else:
        print("Symbol needs senkronizasyonu")
except Exception as e:
    print(f"Zaman aşımı veya hata: {e}")
```

### 7) Alım satım işleminden önce doğrulama

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # Adım 1: Symbolün mevcut olup olmadığını kontrol edin
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} mevcut değil")
        return False
    print(f"Symbol mevcut")

    # Adım 2: Seçili olup olmadığını kontrol edin
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol not selected, adding Market Watch’a...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # 3. adım: Eşitleme durumunu kontrol et
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Waiting for senkronizasyonu...")

        # Wait up to 5 saniye
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} başarısız to synchronize")
            return False

    print(f"Symbol {symbol} is hazır for trading")
    return True

# Kullanım
if await validate_symbol_ready(account, "EURUSD"):
    # Emir vermek güvenli
    print("İşleme devam ediliyor...")
else:
    print("Cannot trade - symbol not hazır")
```

---

## 📚 Ayrıca bakınız

* [symbol_select](./symbol_select.md) - Market Watch’ta sembolü seçin/seçimini kaldırın
* [symbol_exist](./symbol_exist.md) - Symbolün var olup olmadığını kontrol etme
* [symbol_info_tick](./symbol_info_tick.md) - Güncel tick verilerini alın (symbol senkronize olmalıdır)
* [symbol_info_integer](./symbol_info_integer.md) - Symbolün integer türü özelliklerini alın
