# MT5Account - Piyasa Derinliği - Genel Bakış

> Piyasa derinliği (DOM) verilerine abone olun, bu verileri alın ve yönetin; emir defterini izleyin, likiditeyi analiz edin, Bid/Ask seviyelerini takip edin.

## 📁 Bu bölümde neler var

### DOM işlemleri

* **[market_book_add](./market_book_add.md)** - bir sembolün DOM güncellemelerine abone olur.
* **[market_book_get](./market_book_get.md)** - güncel DOM verilerini getirir.
* **[market_book_release](./market_book_release.md)** - DOM güncellemeleri aboneliğini iptal eder.

---

## 📚 Adım adım kılavuzlar

**Not:** Tüm DOM işlemleri async metotlardır. Ayrıntılı örnekler için ilgili metot sayfalarına bakın.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Abonelik örnekleri
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM analiz örüntüleri
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Kaynak temizleme örnekleri

---

## 🧭 Kısaca

* **market_book_add** -> Level 2 piyasa verilerine (emir defterine) **abone olur**.
* **market_book_get** -> Bid/Ask seviyelerini içeren güncel DOM anlık görüntüsünü **getirir**.
* **market_book_release** -> aboneliği **iptal eder** ve iş bitince kaynakları serbest bırakır.

> Genel kural: `market_book_add` ile **bir kez abone olun**, `market_book_get` ile **düzenli olarak sorgulayın**, `market_book_release` ile **aboneliği iptal edin**.

---

## Hızlı seçim

| İhtiyacınız olan...                                   | Kullanılacak metot                   | Dönen değer                    | Temel parametreler                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM güncellemelerine abone olma                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| Güncel emir defteri anlık görüntüsünü alma                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM aboneliğini iptal etme                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/Ask likiditesini analiz etme                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| Emir akışını izleme                               | `market_book_get`     | MarketBookGetData          | symbol (döngü içinde)                |
| Destek ve direnç seviyelerini bulma                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ İlgili bağlantılar ve dikkat edilmesi gerekenler

* **Aracı kurum desteği:** Her aracı kurum DOM verisi sağlamaz; aracı kurumunuza danışın.
* **Abonelik gereklidir:** `market_book_get` metodunu çağırmadan önce `market_book_add` metodunu çağırın.
* **Sembol seçilmiş olmalıdır:** Abone olmadan önce sembolün Market Watch’ta bulunduğundan emin olun.
* **Aboneliği mutlaka iptal edin:** Kaynakları serbest bırakmak için işiniz bittiğinde `market_book_release` metodunu çağırın.
* **Boş veri:** DOM verisi yoksa veya abonelik başlatılmamışsa boş liste döndürülür.
* **Async metotlar:** Tüm DOM işlemleri async’tir; `await` kullanın.
* **Otomatik yeniden bağlanma:** Tüm metotlarda `execute_with_reconnect` aracılığıyla yerleşik yeniden bağlanma desteği bulunur.
* **Her sembol için ayrı ayrı:** Her sembole ayrı ayrı abone olun veya aboneliğini iptal edin.
* **Tür enum’u:** `MrpcMqlBookInfo` içinde 0 ve 2 türleri SELL emirlerini, 1 ve 3 türleri BUY emirlerini belirtir.
* **Hacim alanları:** `volume` (int64) yerine `volume_real` (double) kullanın.
* **Gerçek zamanlı veri:** DOM verileri gerçek zamanlı güncellenir; izlemek için `market_book_get` metodunu tekrar tekrar çağırın.

---

## 🟢 Kısa örnekler

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM aboneliği başlat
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
        # EURUSD için DOM aboneliği başlatın
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD için DOM aboneliği başlatıldı")
        else:
            print(f"[FAILED] Abonelik başlatılamadı")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM verilerini alma
async def get_dom():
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
        # Önce abone olun
        await account.market_book_add("EURUSD")

        # DOM anlık görüntüsünü alın
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD için {len(dom_data.mql_book_infos)} seviye var")

        for entry in dom_data.mql_book_infos[:5]:  # İlk 5 seviyeyi göster
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Hacim: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM aboneliğini iptal etme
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
        # Abone olun
        await account.market_book_add("EURUSD")

        # Analiz yap...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} seviye")

        # İşiniz bitince aboneliği iptal edin
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM aboneliği kapatıldı")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# DOM iş akışının tamamı
async def dom_workflow():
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
        # 1. DOM aboneliğini başlatın
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} için abonelik başlatılamadı")
            return

        print(f"[1] {symbol} için DOM aboneliği başlatıldı")

        # 2. DOM verilerini 10 saniye boyunca izleyin
        print(f"[2] DOM izleniyor...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Likiditeyi hesapla
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Seviye: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Aboneliği iptal edin
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM aboneliği sonlandırıldı")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/Ask spread’ini analiz edin
async def analyze_spread():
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

        # Abone olun ve DOM verilerini alın
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Alış ve satış emirlerini ayırın
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  En iyi Bid: {best_bid.price:.5f}")
            print(f"  En iyi Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pip")

        # Kaynakları serbest bırak
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Birden fazla sembolü izle
async def monitor_multiple_symbols():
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
        # Abone olun to all semboller
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ABONE OLUNDU] {symbol}")

        # Tüm sembolleri izle
        print("\n[MONITORING] Tüm sembollerin DOM verileri izleniyor:")

        for _ in range(5):  # 5 yineleme boyunca izle
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Seviye: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Aboneliği iptal edin from all semboller
        print("\n[RELEASING] Tüm abonelikler iptal ediliyor...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# DOM aboneliğini otomatik olarak yöneten bağlam yöneticisi
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM aboneliğini otomatik olarak yöneten bağlam yöneticisi"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM aboneliği başlatılamadı")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # Çıkışta DOM aboneliği otomatik olarak kapatılır
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} levels")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Önemli likidite seviyelerini bul
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Hacmi en yüksek 5 fiyat seviyesini bulun
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - En yüksek hacimli 5 seviye:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lot")

        # Kaynakları serbest bırak
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Ayrıca bakınız

* **Semboller:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - Abone olmadan önce sembolü Market Watch’a ekleyin
* **Fiyatlar:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - güncel tick fiyatlarını alın
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - gerçek zamanlı tick akışı
