# Piyasa derinliği verilerini alma

> **Request:** Abone olunan bir sembolün güncel piyasa derinliği (emir defteri) verilerini getirir.

**API bilgileri:**

* **Python API:** `MT5Account.market_book_get(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.MarketInfo`
* **Proto tanımı:** `MarketBookGet` (şu dosyada tanımlıdır: `mt5-term-api-market-info.proto`)
* **Bu metottaki enum değerleri:** 1 enum ve 4 sabit (1 çıktı)

### RPC

* **Servis:** `mt5_term_api.MarketInfo`
* **Metot:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Düşük seviyeli istemci (oluşturulan):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Belirtilen sembolün güncel Piyasa Derinliği (DOM) verilerini getirir.

        Döndürür:
            MarketBookGetData: Sembolün DOM emir defterindeki kayıtların listesi.
        """
```

**Request mesajı:**

```protobuf
MarketBookGetRequest {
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

Dönen değer `MarketBookGetData` nesnesidir.

**MarketBookGetData alanları:**

| Alan                   | Tür                      | Açıklama                                |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Emir defteri kayıtlarının listesi           |

**MrpcMqlBookInfo alanları:**

| Alan                   | Tür       | Açıklama                                |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Emir türü (enum)                   |
| `price`                | `double`  | Fiyat seviyesi                          |
| `volume`               | `int64`   | Lot cinsinden hacim (eski alan)              |
| `volume_real`          | `double`  | Lot cinsinden gerçek hacim                  |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `BookType`

`MrpcMqlBookInfo` içindeki enum değerleri, emir defteri kayıtlarının türünü belirtir.

| Sabit adı           | Değer | Açıklama                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Satış emri                           |
| `BOOK_TYPE_BUY`         | 1     | Alış emri                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Piyasa fiyatından satış emri           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Piyasa fiyatından alış emri            |

**Kullanım:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Enum değerlerini görüntüle
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Kısaca

* **Nedir?** Bir sembolün güncel Level 2 piyasa verilerini (emir defterini) getirir.
* **Neden gerekli?** Piyasa derinliğini, Bid/Ask likiditesini ve emir akışını analiz etmenizi sağlar.
* **Abonelik gereklidir.** Önce `market_book_add` metodunu çağırın.

---

## 🎯 Amaç

Şunlar için kullanın:

* Güncel DOM anlık görüntüsünü alın
* Bid/Ask likidite seviyelerini analiz edin
* Emir defterinin derinliğini izleyin
* Destek ve direnç bölgelerini belirleyin
* Fiyat seviyelerindeki hacmi hesaplayın
* Büyük emirleri tespit edin (iceberg tespiti)
* Piyasa mikro yapısı analizi

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**[MarketBookGet - Nasıl çalışır](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotlarında geçici gRPC hatalarına karşı `execute_with_reconnect` aracılığıyla otomatik yeniden bağlanma koruması bulunur.
* **Abonelik gereklidir:** Bu metodu çağırmadan önce `market_book_add` metoduyla DOM aboneliğini başlatın.
* **Boş veri:** DOM verisi yoksa boş liste döndürür.
* **Aracı kurum desteği:** Her aracı kurum DOM verisi sağlamaz.
* **Gerçek zamanlı anlık görüntü:** İstek yapıldığı andaki güncel durumu döndürür.
* **Hacim alanları:** `volume` (int64) yerine `volume_real` (double) kullanın.
* **Fiyat seviyesis:** Fiyata göre sıralanır (en iyi Bid/Ask ilk sırada).

---

## 🔗 Kullanım örnekleri

### 1) Güncel DOM verilerini alma

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Önce DOM aboneliğini başlatın
        await account.market_book_add("EURUSD")

        # DOM verilerini alma
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD piyasa derinliği:")
        print(f"Toplam seviye: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Tür':<10} {'Fiyat':<15} {'İşlem hacmi':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # İlk 10 seviyeyi göster
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/Ask spread’ini analiz edin

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] {symbol} için DOM verisi yok")
            return

        # Alış ve satış emirlerini ayırın
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  En iyi Bid: {best_bid.price:.5f} (Hacim: {best_bid.volume_real:.2f})")
            print(f"  En iyi Ask: {best_ask.price:.5f} (Hacim: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pip)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Toplam likiditeyi hesaplayın

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # Alış ve satış tarafındaki toplam hacmi hesaplayın
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Toplam DOM seviyesi: {len(dom_data.mql_book_infos)}")
        print(f"  BUY tarafındaki hacim: {buy_volume:.2f} lot")
        print(f"  SELL tarafındaki hacim: {sell_volume:.2f} lot")
        print(f"  Toplam hacim: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY tarafında güçlü likidite")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL tarafında güçlü likidite")
            else:
                print("  [SIGNAL] Likidite dengeli")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Destek ve direnç seviyelerini bulma

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Hacmin en yüksek olduğu seviyeler:\n")
        print(f"{'Sıra':<6} {'Tür':<10} {'Fiyat':<15} {'İşlem hacmi':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Yüksek hacimli kümeler destek/direnç görevi görebilir")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM dengesizliğini izleyin

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Belirtilen süre boyunca DOM dengesizliğini izler."""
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
        print(f"[MONITORING] {symbol} DOM dengesizliği {duration} saniye boyunca izleniyor\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Dengesizliği hesaplayın
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Ekranı temizleyin
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM dengesizliği ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lot")
                print(f"SELL: {sell_volume:>8.2f} lot")
                print(f"\nDengesizlik: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Güçlü BUY baskısı")
                elif imbalance < -20:
                    print("\n[SIGNAL] Güçlü SELL baskısı")
                else:
                    print("\n[SIGNAL] Piyasa dengeli")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] İzleme sona erdi")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Fiyat seviyesine göre hacim (VAP) analizi

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # Hacmi fiyat aralıklarına göre gruplayın (ör. 5 piplik aralıklar)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Fiyatı en yakın aralığa yuvarlayın
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Fiyata göre sıralayın
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip aralıkları)\n")
        print(f"{'Fiyat aralığı':<20} {'İşlem hacmi':<15} {'Çubuk':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Show top 15 bins
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lot  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Ayrıca bakınız

* [MarketBookAdd](./market_book_add.md) - DOM güncellemelerine abone olma
* [MarketBookRelease](./market_book_release.md) - DOM aboneliğini iptal etme
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Güncel tick fiyatlarını alma
