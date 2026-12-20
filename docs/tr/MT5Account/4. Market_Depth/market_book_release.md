# Piyasa derinliği aboneliğini iptal etme

> **Request:** Bir sembolün piyasa derinliği (emir defteri) güncellemeleri aboneliğini iptal etme.

**API bilgileri:**

* **Python API:** `MT5Account.market_book_release(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `MarketBookRelease` (şu dosyada tanımlıdır: `mt5-term-api-market-info.proto`)
* **Bu metottaki enum değerleri:** 0 enum (basit bir boolean sonuç)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Belirtilen sembolün Piyasa Derinliği'ni (DOM) kapatır ve güncelleme aboneliğini sonlandırır.

        Döndürür:
            MarketBookReleaseData: Aboneliği kaldırma sonucu.
        """
```

**Request mesajı:**

```protobuf
MarketBookReleaseRequest {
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

Dönen değer `MarketBookReleaseData` nesnesidir.

**MarketBookReleaseData alanları:**

| Alan                   | Tür    | Açıklama                                |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | Abonelik iptali başarılıysa True|

---

## 💬 Kısaca

* **Nedir?** Bir sembolün Level 2 piyasa verileri (emir defteri) aboneliğini iptal eder.
* **Neden gerekli?** İhtiyaç kalmadığında kaynakları serbest bırakır ve DOM güncellemelerini durdurur.
* **En iyi uygulama.** Kaynakları serbest bırakmak için DOM izleme işiniz bittiğinde bu metodu mutlaka çağırın.

---

## 🎯 Amaç

Şunlar için kullanın:

* DOM aboneliği güncellemelerini durdurma
* Sistem kaynaklarını serbest bırakın
* DOM analizinden sonra kaynakları temizleyin
* Piyasa derinliği izlemeyi durdurun
* Abonelik yaşam döngüsünü yönetin
* Bant genişliği kullanımını azaltın

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[MarketBookRelease - Nasıl çalışır](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Kaynakları serbest bırakma:** DOM izleme işiniz bittiğinde bu metodu mutlaka çağırın.
* **Abone olunmamışsa hata oluşmaz:** Şu anda abone olunmasa bile güvenle çağrılabilir.
* **Her sembol için ayrı ayrı:** Her sembolün aboneliği ayrı ayrı iptal edilmelidir.
* **Abonelik eşleştirmesi:** Her `market_book_add` çağrısına karşılık bir `market_book_release` çağrısı yapın.
* **Oturum sonunda temizleme:** Abonelikler açıkça iptal edilene veya oturum sona erene kadar devam eder.
* **Başarı durumunu kontrol edin:** `closed_successfully == True` olduğunu doğrulayın.

---

## 🔗 Kullanım örnekleri

### 1) Temel abonelik iptali

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # DOM aboneliği başlat
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[ABONE OLUNDU] {symbol} için DOM aboneliği başlatıldı")

        # Analiz yap...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM seviyesi")

        # İşiniz bitince aboneliği iptal edin
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} için DOM aboneliği iptal edildi")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Bağlam yöneticisi kalıbı

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM aboneliğini otomatik yönetmek için context manager."""
    try:
        # Abone olun
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM aboneliği başlatılamadı")

        print(f"[ABONE OLUNDU] {symbol} için DOM aboneliği başlatıldı")
        yield
    finally:
        # Çıkışta aboneliği mutlaka kapat
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM aboneliği kapatıldı")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # DOM etkin here
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM seviyesi")
        # DOM aboneliği burada otomatik olarak kapatılır

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Birden fazla sembolün aboneliğini iptal etme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Birden fazla sembole abone olma
        print("[SUBSCRIBING] To multiple semboller...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} için abonelik başlatıldı")

        # Analiz yap...
        await asyncio.sleep(5)

        # Tüm sembollerin aboneliğini iptal edin
        print("\n[RELEASING] Tüm abonelikler iptal ediliyor...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} aboneliği iptal edildi")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Error-handling ve temizleme

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Abone olun
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} için abonelik başlatılamadı")
            return

        subscribed = True
        print(f"[ABONE OLUNDU] {symbol} için DOM aboneliği başlatıldı")

        # Analiz yap
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} seviye")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Beklenmeyen hata: {e}")

    finally:
        # Abone olunduysa kaynakları her zaman temizle
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM aboneliği sonlandırıldı")
                else:
                    print(f"[WARNING] Abonelik kaldırılamadı: {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] Temizleme hatası: {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Abonelik yöneticisi sınıfı

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """DOM verilerine abone olun ve aboneliği izleyin"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[ABONE OLUNDU] {symbol} (Toplam: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol} için abonelik başlatılamadı")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM aboneliğini iptal etme"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} etkin aboneliklerde yok")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Kalan abonelik: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol} aboneliği iptal edilemedi")
            return False

    async def release_all(self):
        """Etkin tüm abonelikleri sonlandırın"""
        print(f"[RELEASING] {len(self.active_subscriptions)} aboneliğin tümü kapatılıyor...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Tüm abonelikler kapatıldı")

    def list_active(self):
        """Etkin tüm abonelikleri listeleyin"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # Birden fazla sembole abone olma
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Etkin abonelikler: {manager.list_active()}")

        # Analiz yap...
        await asyncio.sleep(5)

        # Belirtilen sembolün aboneliğini sonlandır
        await manager.unsubscribe("GBPUSD")

        # Kalan tüm abonelikleri sonlandır
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Geçici DOM anlık görüntüsü yardımcısı

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Abone ol -> Verileri al -> Aboneliği kapat
    """
    try:
        # Abone olun
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} için abonelik başlatılamadı")
            return None

        # DOM verilerini alma
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Aboneliği mutlaka kapat
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Temizleme hatası: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] {symbol} DOM verileri alınıyor...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Seviye: {len(dom_data.mql_book_infos)}")
                print(f"  BUY hacmi: {buy_volume:.2f} lot")
                print(f"  SELL hacmi: {sell_volume:.2f} lot")

            await asyncio.sleep(1)  # Brief pause between snapshots

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Ayrıca bakınız

* [MarketBookAdd](./market_book_add.md) - DOM güncellemelerine abone olma
* [MarketBookGet](./market_book_get.md) - DOM verilerini alma
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch sembollerini yönetme
