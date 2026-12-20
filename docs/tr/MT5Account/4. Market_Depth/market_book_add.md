# Piyasa derinliğine (DOM) abone olma

> **Request:** Bir sembolün piyasa derinliği (emir defteri) güncellemelerine abone olma.

**API bilgileri:**

* **Python API:** `MT5Account.market_book_add(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `MarketBookAdd` (şu dosyada tanımlıdır: `mt5-term-api-market-info.proto`)
* **Bu metottaki enum değerleri:** 0 enum (basit bir boolean sonuç)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Belirtilen sembolün Piyasa Derinliği'ni (DOM) açar ve güncellemelere abone olur.

        Döndürür:
            MarketBookAddData: Abonelik sonucu.
        """
```

**Request mesajı:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Sembol adı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                            | Açıklama                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Sembol adı (ör. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | İşlem için deadline (isteğe bağlı)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | İsteği iptal etmek için event (isteğe bağlı)        |

---

## ⬆️ Çıktı

Dönen değer `MarketBookAddData` nesnesidir.

**MarketBookAddData alanları:**

| Alan                   | Tür    | Açıklama                                |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | Abonelik başarılıysa True  |

---

## 💬 Kısaca

* **Nedir?** Bir sembolün Level 2 piyasa verilerine (emir defterine) abone olmanızı sağlar.
* **Neden gerekli?** DOM verilerini almak için önce `market_book_add` metodunu, ardından `market_book_get` metodunu çağırmanız gerekir.
* **Tek seferlik abonelik.** Her sembol için bir kez çağırın; ardından verileri almak için `market_book_get` metodunu kullanın.

---

## 🎯 Amaç

Şunlar için kullanın:

* Piyasa derinliği (DOM) güncellemelerine abone olmak
* Bir sembolün Level 2 verilerine erişmek
* Emir defteri analizine hazırlanmak
* Bid/Ask likidite seviyelerini izlemek
* Piyasa mikro yapısını analiz etmek

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[market_book_add - Nasıl çalışır](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Abonelik gereklidir:** `market_book_get` metodundan önce abonelik başlatmak için bu metodu çağırın.
* **Sembol önceden seçilmiş olmalıdır:** Abonelik başlatmadan önce sembolün Market Watch’ta bulunduğundan emin olun.
* **Aracı kurum desteği:** Her aracı kurum DOM verisi sağlamaz.
* **Kaynakları serbest bırakma:** Aboneliği iptal etmek için işiniz bittiğinde `market_book_release` metodunu çağırın.
* **Tek abonelik:** Her sembole yalnızca bir kez abone olmanız yeterlidir.
* **Başarı durumunu kontrol edin:** `opened_successfully == True` olduğunu doğrulayın.

---

## 🔗 Kullanım örnekleri

### 1) EURUSD için DOM aboneliği başlatma

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # DOM aboneliği başlat
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD için DOM aboneliği başlatıldı")
        else:
            print(f"[FAILED] DOM aboneliği başlatılamadı")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Abone olma ve doğrulama

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Önce sembolün Market Watch’ta seçili olduğundan emin olun
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] {symbol} Market Watch’ta seçildi")

        # Şimdi DOM aboneliği başlatın
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} için DOM aboneliği başlatıldı")

            # DOM verilerini alarak aboneliği doğrulayın
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM’da {len(dom_data.mql_book_infos)} seviye var")
        else:
            print(f"[2] DOM aboneliği başlatılamadı")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Birden fazla sembole abone olma

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM aboneliği başlatıldı")
            else:
                print(f"[FAIL] {symbol} - Abonelik başlatılamadı")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) error-handling ile abone olma

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # DOM aboneliği başlat
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} için DOM aboneliği başlatıldı")
            return True
        else:
            print(f"[WARNING] Abonelik başlatılamadı")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Beklenmeyen hata: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Aracı kurumun DOM desteğini kontrol etme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Sembollerde DOM desteği kontrol ediliyor:\n")
        print(f"{'Sembol':<10} {'DOM desteği':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM verilerini almaya çalış
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'EVET ('+str(len(dom_data.mql_book_infos))+' seviye)':<15}")
                    else:
                        print(f"{symbol:<10} {'VERİ YOK':<15}")

                    # Kaynakları serbest bırak
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'DESTEKLENMİYOR':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'HATA':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Abone olup DOM verilerini izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Belirtilen süre boyunca DOM’a abone olma ve DOM verilerini izleme"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # DOM aboneliği başlat
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} için DOM aboneliği başlatılamadı")
            return

        print(f"[ABONE OLUNDU] {symbol} DOM {duration} saniye boyunca izleniyor\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Mevcut DOM durumunu al
            dom_data = await account.market_book_get(symbol)

            # Ekranı temizleyin
            print("\033[2J\033[H")

            print(f"=== {symbol} Piyasa Derinliği ===")
            print(f"Toplam seviye: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tür':<10} {'Fiyat':<15} {'İşlem hacmi':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # İlk 10 seviyeyi göster
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Her saniye güncelle

        # İşiniz bitince aboneliği iptal edin
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM izlemesi durduruldu")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Ayrıca bakınız

* [MarketBookGet](./market_book_get.md) - Güncel DOM verilerini alma
* [MarketBookRelease](./market_book_release.md) - DOM aboneliğini iptal etme
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Sembolü Market Watch’a ekleme
