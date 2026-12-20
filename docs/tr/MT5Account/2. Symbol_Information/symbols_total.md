# Symbols toplam sayısını alma

> **İstek:** işlem platformunda kullanılabilir sembollerin toplam sayısı.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.symbols_total(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `SymbolsTotal` (`mt5-term-api-market-info.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Platformda bulunan sembollerin toplam sayısını alır.
* **Neden gerekli?** Tüm sembollerin veya yalnızca Market Watch’taki sembollerin sayısını kontrol edin.
* **Ne zaman kullanılmalı?** Symbol sayısını hızlıca öğrenmek için kullanın. Sembolleri dolaşırken birden fazla `symbol_params_many()` çağrısı yerine tek çağrı yapan `symbol_name()` metodunu tercih edin.

---

## 🎯 Amaç

Symbol sayısını almak için kullanın:

* Platformdaki toplam sembol sayısını kontrol edin
* Market Watch’taki sembolleri sayın
* Symbolün kullanılabilir olduğunu doğrulayın
* Semboller üzerinde döngü kurmadan önce hızlıca kontrol edin
* Symbol listesindeki değişiklikleri izleyin

---

## 📚 Öğretici

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [symbols_total - Nasıl çalışır](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Metot imzası

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**İstek mesajı:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Reply mesajı:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parametre eşlemesi:**
- Python parametresi `selected_only` protobuf alanına karşılık gelir `mode`

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (zorunlu)     | True = yalnızca Market Watch’taki sembolleri sayar, False = tümünü sayar |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için kullanılan event                    |

**Kullanım:**

```python
from datetime import datetime, timedelta

# Tüm sembolleri sayın
data = await account.symbols_total(selected_only=False)

# Yalnızca Market Watch’taki sembolleri sayın
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Çıktı - `SymbolsTotalData`

| Alan   | Tür    | Python türü | Açıklama                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Toplam symbol sayısı                          |

**Dönüş değeri:** Metot `total` alanını içeren bir `SymbolsTotalData` nesnesi döndürür.

---

## 🧱 İlgili enum değerleri (proto tanımından)

Bu metot enum kullanmaz.

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Geçici gRPC hatalarına karşı yerleşik koruma sağlar.
* **Market Watch vs All:** `selected_only=True` yalnızca Market Watch’ta görünen sembolleri sayar; `False` tüm kullanılabilir sembolleri sayar.
* **Bağlantı gereklidir:** Önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Eşzamanlı kullanım:** Birden fazla asyncio task içinden eşzamanlı olarak güvenle çağrılabilir.
* **Performance:** Bu hafif bir çağrıdır; işlemler öncesi doğrulama için rahatça kullanabilirsiniz.
* **Return type:** Metot `SymbolsTotalData` protobuf nesnesini döndürür (Python türleri alan türleriyle eşleşir).

---

## 🔗 Kullanım örnekleri

### 1) Toplam sembol sayısını alma

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Tüm sembolleri sayın
        data_all = await account.symbols_total(selected_only=False)
        print(f"Kullanılabilir toplam symbol sayısı: {data_all.total}")

        # Market Watch’taki sembolleri sayın
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch sembolleri: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch sembollerini tüm sembollerle karşılaştırma

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch’taki sembolleri tüm available sembollerle karşılaştırır"""
    # Sayıları alın
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbol istatistikleri:")
    print(f"  Tüm kullanılabilirler: {all_symbols.total}")
    print(f"  Market Watch listesi: {mw_symbols.total}")
    print(f"  Market Watch’ta olmayanlar: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Kullanım:
stats = await compare_symbol_counts(account)
```

### 3) Symbol bulunup bulunmadığını kontrol etme

```python
async def has_symbols(account: MT5Account) -> bool:
    """Kullanılabilir symbol olup olmadığını kontrol eder"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbol kullanılabilir")
        return True
    else:
        print("[WARNING] Kullanılabilir symbol yok")
        return False

# Kullanım:
if await has_symbols(account):
    print("Alım satıma hazır")
```

### 4) Symbol sayısındaki değişiklikleri izleme

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Symbol sayısındaki değişiklikleri izler"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol Market Watch’a eklendi; toplam: {count}")
                else:
                    print(f"[-] Symbol Market Watch’tan kaldırıldı; toplam: {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_symbol_count(account, interval=60.0)  # Symbol sayısını 60 saniyede bir izleyin
```

### 5) Döngüye başlamadan önce doğrulama

```python
async def iterate_symbols_safe(account: MT5Account):
    """Doğrulama yaparak semboller üzerinde güvenle gezinir"""
    # Önce sayıyı kontrol edin
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Yok: Market Watch sembolü")
        return []

    print(f"[OK] Bulunan: {data.total} symbol")

    # Artık döngüde güvenle gezinebilirsiniz
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Kullanım:
symbols = await iterate_symbols_safe(account)
print(f"Sembolsler: {symbols}")
```

### 6) Market Watch kullanımını hesaplama

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch kullanım istatistiklerini hesaplar"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch kullanımı:")
    print(f"  Kullanılan: {used} / {total} symbol ({usage_pct:.1f}%)")

    return result

# Kullanım:
usage = await calculate_mw_usage(account)
```

### 7) Sembollerin yüklenmesini bekleme

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Wait until minimum number / symbol available"""
    import time
    start_time = time.time()

    print(f"En az {min_symbols} sembol bekleniyor...")

    while True:
        # Timeout durumunu kontrol edin
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # Symbol sayısını kontrol edin
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbol loaded")
            return count

        print(f"[INFO] Waiting... ({count} symbol)")
        await asyncio.sleep(check_interval)

# Kullanım:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Symbol istatistiklerini loga yazma

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Sembol istatistiklerinin kapsamlı kaydını tutun"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Kullanım:
await log_symbol_statistics(account)
```

---

## Yaygın kullanım kalıpları

### Hızlı sayı kontrolü

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch listesindeki sembol sayısını alın"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Sembollerin yüklendiğini doğrulama

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Sembolün yüklenip yüklenmediğini kontrol et"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Ayrıca bakınız

* [symbol_params_many](./symbol_params_many.md) - Tüm sembollerin parametrelerini kapsamlı biçimde alma (döngü için ÖNERİLİR)
* [symbol_name](./symbol_name.md) - Sembol adını indeksine göre alın
* [symbol_exist](./symbol_exist.md) - Belirli bir sembolün var olup olmadığını kontrol etme
* [symbol_select](./symbol_select.md) - Market Watch’a symbol ekleme/kaldırma
