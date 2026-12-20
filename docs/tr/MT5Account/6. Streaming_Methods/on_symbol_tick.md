# Sembollerin gerçek zamanlı tick verilerini akış olarak alma

> **Request:** Belirtilen sembollerin tick verilerine gerçek zamanlı olarak abone olun.

**API bilgileri:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.SubscriptionService`
* **Proto tanımı:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.SubscriptionService`
* **Metot:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Düşük seviyeli istemci (oluşturulan):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Kısa özet

* **Nedir?** Belirtilen sembollerin fiyat tick’lerini gerçek zamanlı ileten bir akıştır.
* **Ne işe yarar?** Canlı fiyatları izlemenizi, tick tabanlı stratejiler uygulamanızı ve piyasa hareketlerini takip etmenizi sağlar.
* **Yüksek sıklık.** Aktif işlem sırasında saniyede çok sayıda güncelleme üretebilir.

---

## 🎯 Amaç

Şu amaçlarla kullanabilirsiniz:

* Sembollerdeki fiyat değişimlerini gerçek zamanlı izlemek
* Tick tabanlı işlem stratejileri uygulamak
* Bid/Ask spread değerlerini gerçek zamanlı takip etmek
* Canlı fiyat panoları oluşturmak
* Fiyat hareketlerini anında tespit etmek
* Analiz için tick verilerini toplamak


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Belirtilen sembollerin tick verilerine gerçek zamanlı olarak abone olur.

        Üretilen veri:
            OnSymbolTickData: Tick verisi response’larını taşıyan async stream.
        """
```

**Request message:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Abone olunacak sembollerin listesi
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Abone olunacak sembol adları (ör. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Akışı iptal etmek için kullanılacak olay (isteğe bağlı)          |

---

## ⬆️ Çıktı - Async Generator

`OnSymbolTickData` nesneleri üreten bir async generator döndürür.

**OnSymbolTickData alanları:**

| Alan                         | Tür                      | Açıklama                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick verileri (aşağıya bakın)                |
| `terminal_instance_guid_id`   | `str`                     | Terminal örneğinin tanımlayıcısı         |

**MrpcSubscriptionMqlTick alanları:**

| Alan         | Tür                          | Açıklama                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbol adı                              |
| `time`        | `google.protobuf.Timestamp`   | Son fiyat güncellemesinin zamanı                |
| `time_msc`    | `int64`                       | Son fiyat güncellemesinin zamanı (milisaniye) |
| `bid`         | `float64`| Güncel Bid fiyatı                        |
| `ask`         | `float64`| Güncel Ask fiyatı                        |
| `last`        | `float64`| Son işlemin fiyatı (Last)                |
| `volume`      | `uint64` | Güncel Last fiyatına ait hacim        |
| `volume_real` | `float64`| Güncel Last fiyatına ait gerçek hacim |
| `flags`       | `uint32` | Tick bayrakları (alış/satış göstergesi)         |


---

## 📚 Kılavuz

Satır satır açıklamalar ve örnekler için şu sayfaya bakın:
**[OnSymbolTick - nasıl çalışır](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` streaming metotları, geçici gRPC hatalarına karşı korumalıdır ve `execute_stream_with_reconnect` aracılığıyla otomatik olarak yeniden bağlanır.
* **Async generator:** Metot bir async generator döndürür; verileri almak için `async for` kullanın.
* **Birden fazla symbol:** Tek bir stream üzerinden birden fazla sembole abone olabilirsiniz.
* **İptal:** Stream’i kontrollü biçimde durdurmak için bir `asyncio.Event` iletin ve `event.set()` çağrısını yapın.
* **Yüksek sıklık:** Tick stream’leri çok sık güncellenebilir; bu nedenle verileri verimli işlediğinizden emin olun.
* **Resource yönetimi:** resource'ları serbest bırakmak için işiniz bittiğinde stream’leri mutlaka iptal edin.
* **Error-handling:** Error’lar exception olarak yükseltilir; bunları ele almak için try/except kullanın.
* **UUID yönetimi:** Terminal örneğinin UUID değeri belirtilmezse sunucu tarafından otomatik oluşturulur. 
  Açıkça kontrol etmek (ör. streaming senaryolarında) için constructor’a `id_=uuid4()` iletin.

---

## 🔗 Kullanım örnekleri

### 1) EURUSD canlı tick verilerini izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # EURUSD tick verilerine abone ol
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Tick akışı durduruluyor...")

    finally:
        await account.channel.close()

# Çalıştır
asyncio.run(monitor_ticks())
```

### 2) Birden fazla sembolü iptal desteğiyle izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # İptal olayını oluştur
    cancel_event = asyncio.Event()

    # 30 saniye sonra durdur
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nAkış durduruluyor...")

    try:
        # Otomatik iptal task’ını başlat
        cancel_task = asyncio.create_task(auto_cancel())

        # Birden fazla sembole abone ol
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Bid-ask spread istatistiklerini izleme

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # İstatistiklerin saklanması
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 saniye sonra durdur
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # İstatistikleri yazdır
        print("\n=== Spread istatistikleri ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Alınan tick sayısı: {len(spread_list)}")
            print(f"  Ortalama spread: {avg_spread * 10000:.1f} pips")
            print(f"  En düşük spread: {min_spread * 10000:.1f} pips")
            print(f"  En yüksek spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Fiyat alarmı sistemi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Fiyat alarmlarını ayarla
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Üst eşiği kontrol et
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Alt eşiği kontrol et
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Tüm uyarılar tetiklenince durdur
            if len(triggered) == len(alerts) * 2:
                print("\nTüm uyarılar tetiklendi. Durduruluyor...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Tick verilerini gerçek zamanlı olarak CSV’ye kaydetme

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # Beş dakika sonra durdur
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV dosyasını aç
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'İşlem hacmi'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV dosyasına yaz
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Logged {tick_count} ticks...")
                    csvfile.flush()  # Verileri diske aktar

        await stop_task
        print(f"\nToplam kaydedilen tick sayısı: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Task’lerle eşzamanlı tick izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD tick verilerini işleyin"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Çıktı sıklığını sınırla

async def process_gbpusd_ticks(account):
    """GBPUSD tick verilerini işleyin"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Çıktı sıklığını sınırla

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
        # Birden fazla veri akışını eşzamanlı çalıştır
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nAkışlar durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Ayrıca bakınız

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Güncel tick anlık görüntüsünü alın (tek seferlik)
* [OnTrade](./on_trade.md) - İşlem olaylarını akışla alın
* [OnPositionProfit](./on_position_profit.md) - Pozisyon kâr güncellemelerini akışla alın
