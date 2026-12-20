# gRPC Streaming ve Abonelik Yönetimi Kılavuzu

> PyMT5 içindeki gerçek zamanlı aboneliklerle çalışmak için **eksiksiz kılavuz**

Bu doküman şunları kapsar:

- ✅ Piyasa verisi stream'lerine **doğru şekilde abone olma**
- ✅ Kaynak sızıntısı oluşturmadan abonelikleri **durdurma**
- ✅ Basitten ileri düzeye **yaygın kalıplar**
- ✅ **Mimari** ve yerleşik güvenlik mekanizmaları
- ✅ **Sorun giderme** ve en iyi uygulamalar

---

## İçindekiler

1. [Hızlı Başlangıç - Basit Abonelik](#hızlı-başlangıç---basit-abonelik)
2. [Kullanılabilir Streaming Metotları](#kullanılabilir-streaming-metotları)
3. [Eksiksiz Kalıplar (Basitten İleri Düzeye)](#eksiksiz-kalıplar-basitten-ileri-düzeye)
4. [Sorun: Stream'leri Neden Yönetmek Gerekir](#sorun-streamler-neden-yönetilmelidir)
5. [Çözümler ve En İyi Uygulamalar](#çözümler-ve-en-iyi-uygulamalar)
6. [Enum'larla İleri Düzey Örnekler](#enumlarla-ileri-düzey-örnekler)
7. [Birden Fazla Eşzamanlı Stream](#birden-fazla-eşzamanlı-stream)
8. [Mimari Notlar](#mimari-notlar)
9. [Sorun Giderme ve Async Task Sızıntıları](#sorun-giderme-ve-async-task-sızıntıları)

---

## Hızlı Başlangıç - Basit abonelik

### 1️⃣ En basit kalıp (otomatik timeout)

**asyncio.wait_for kullanın** - süre dolunca otomatik olarak durur:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Bağlantıyı kur
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10 saniye veri akışını izle; otomatik durur!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Veri akışı sona erdi")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(main())
```

**Ne zaman kullanılır:** Hızlı örnekler, testler ve kısa izleme oturumları

---

### 2️⃣ Elle kontrol kalıbı

**Tam kontrol için** - ne zaman duracağınıza siz karar verin:

```python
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

    # ✅ `cancellation_event` oluştur
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Fiyat: {tick.bid:.5f}")

    # Arka planda izlemeyi başlat
    monitor_task = asyncio.create_task(monitor_prices())

    # ... diğer işleri yap ...

    # Gerektiğinde durdur
    await asyncio.sleep(5)
    cancel_event.set()  # Veri akışını durdurma sinyali gönder
    await asyncio.sleep(0.5)  # Veri akışının temizlenmesi için zaman tanı

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(main())
```

**Ne zaman kullanılır:** Uzun süreli izleme, arka plan servisleri ve canlı uygulamalar

---

## Kullanılabilir streaming metotları

### MT5Account (düşük seviyeli veri akışları)

Tüm streaming metotları veri nesneleri üreten **async generator** döndürür.

| Metot | Açıklama | Dönen değer (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Sembollerin gerçek zamanlı fiyat tick'leri | `OnSymbolTickData` |
| `on_trade()` | İşlem olayları (emirlerin gerçekleşmesi, değiştirilmesi vb.) | `OnTradeData` |
| `on_position_profit()` | Pozisyon P&L güncellemeleri | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Emir/pozisyon ticket'ları | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Düşük seviyeli işlem transaction olayları | `OnTradeTransactionData` |

**Tümü, kontrollü şekilde durdurmak için `cancellation_event` parametresini destekler!**

**Dokümantasyon:**

- [Streaming metotlarına genel bakış](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Örnekler:**

- `examples/1_lowlevel/03_streaming_methods.py` - Düşük seviyeli akış örnekleri

- `examples/2_service/05_service_streaming.py` - Orta seviyeli akış örnekleri

---

## Eksiksiz kalıplar (basitten ileri düzeye)

### Kalıp 1: Hızlı örnek (5-10 saniye)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Otomatik timeout - test için ideal
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(quick_stream_example())
# 5 tick veya 10 saniye sonra otomatik durur ✅
```

---

### Kalıp 2: Olay sayısıyla sınırlı streaming

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Maksimum olay sayısına ({max_events}) ulaşıldı - durduruluyor")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Temiz biçimde kapanmasını bekleyin
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(event_limited_streaming())
```

---

### Kalıp 3: Koşula bağlı durdurma

```python
async def condition_based_stop():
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

    try:
        # ✅ Belirli bir koşul sağlandığında durdur
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Fiyat: {tick.bid:.5f}")

            # Fiyat eşiği aşarsa durdur
            if tick.bid > 1.10000:
                print("Hedef fiyata ulaşıldı!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(condition_based_stop())
```

---

### Kalıp 4: Elle kontrol edilen arka plan servisi

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """İzlemeyi arka planda başlat"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Dahili izleme döngüsü"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Her tick'i işle"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Mantığınız buraya...

    async def stop(self):
        """İzlemeyi kontrollü şekilde durdur"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Temizlik için zaman tanıyın
            await self.task

# Kullanım:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("İzleniyor... Durdurmak için Ctrl+C tuşlarına basın")
    await asyncio.sleep(30)  # 30 saniye boyunca izleyin

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(main())
```

---

## Sorun: Stream'ler neden yönetilmelidir?

PyMT5'te gRPC streaming kullanırken stream yaşam döngüsünü anlamak kritik önem taşır:

**Stream abonelikleri** (`on_symbol_tick`, `on_trade` vb.), açıkça durdurulana kadar çalışmaya devam eden **ağ bağlantılı async task**'lardır.

---

## Sorunun açıklaması

### Doğru temizleme yapılmazsa ne olur?

```python
# ❌ KÖTÜ: Stream süresiz çalışmaya devam eder
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ SORUN: Akış arka planda hâlâ çalışıyor!
                   # ❌ SORUN: gRPC bağlantısı kapatılmadı!

    # ❌ Veri akışı kaynak tüketmeye devam ediyor
    # ❌ Ağ bağlantısı açık kalıyor
    # ❌ Bellek kullanımı giderek artıyor
```

**Sonuç:**

- Arka plandaki async task kaynak tüketmeye devam eder
- MT5 terminali güncellemeleri göndermeyi sürdürür
- **Async task sızıntısı** - task'lar event loop'ta birikir
- Ağ bağlantısı açık kalır
- Birden fazla terk edilmiş stream = **ciddi kaynak sızıntısı**

---

## Çözümler ve en iyi uygulamalar

## Çözüm 1: Her zaman cancellation_event kullanın ✅

### Kalıp 1: cancellation_event'i erkenden oluşturun

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRİTİK: cancellation event oluştur
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Veri akışına iletin
        ):
            tick = tick_data.symbol_tick
            print(f"Fiyat: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ DOĞRU: Durdurma sinyali gönderin
                break

    finally:
        # ✅ KRİTİK: Veri akışının temizlenmesi için zaman tanı
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(proper_cancellation())
```

### Kalıp 2: asyncio.wait_for ile timeout

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Fiyat: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30 saniye sonra otomatik durur
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Akış zaman aşımına uğradı")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(timeout_pattern())
```

---

## Çözüm 2: finally bloğunda her zaman temizleyin ✅

**KRİTİK:** Her zaman bağlantıyı kesin ve stream temizliğinin tamamlanmasını bekleyin

### ✅ DOĞRU - Doğru temizleme

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Verileri işle...
            pass

    finally:
        # ✅ KRİTİK: Doğru temizleme sırası
        # Adım 1: Tüm veri akışlarının durması için sinyal gönder
        cancel_event.set()

        # Adım 2: Kontrollü temizleme için bekle (0.5-1.0 saniye)
        await asyncio.sleep(0.5)

        # Adım 3: gRPC channel'ını kapat
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(proper_cleanup())
```

---

## Yaygın streaming hataları

### ❌ Hata 1: Cancellation event kullanmamak

```python
# ❌ YANLIŞ: Stream'i kontrollü durdurmanın yolu yok
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Durdurmak isterseniz kontrollü biçimde durduramazsınız!
```

**Düzeltme:**
```python
# ✅ DOĞRU: İstediğiniz zaman kontrollü durdurabilirsiniz
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Durdurmak için artık cancel_event.set() çağrısı yapılabilir
```

---

### ❌ Hata 2: Temizlemeden döngüden çıkmak

```python
# ❌ YANLIŞ: Döngüden çıkmak kaynakları temizlemez
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Akış hâlâ çalışıyor!

    # ❌ Temizleme yok - kaynak sızıntısı!
```

**Düzeltme:**
```python
# ✅ DOĞRU: finally içinde doğru temizleme
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Temizlik için zaman tanıyın
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")
```

---

### ❌ Hata 3: Bağlantıyı kesmemek

```python
# ❌ YANLIŞ: Channel hiç kapatılmadı
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # İşle...
        pass

    # ❌ Bağlantıyı kesmeyi unuttunuz - bağlantı sızıntısı!
```

**Düzeltme:**
```python
# ✅ DOĞRU: finally içinde her zaman bağlantıyı kesin
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # İşle...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITICAL: gRPC kanalını kapatır
```

---

## Enum'larla ileri düzey örnekler

### Örnek 1: İşlem olaylarını türe göre filtreleme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    İşlem olaylarını protobuf enum'larıyla türlerine göre izle ve filtrele.
    SUB_ENUM_TRADE_TRANSACTION_TYPE ile nasıl çalışılacağını gösterir.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Filtreleme için protobuf enum'larını kullan
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("İşlem hareketleri izleniyor (türe göre filtrelenmiş)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Enum'larla transaction türüne göre filtrele
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Sembol={tx.symbol}, "
                          f"Fiyat={tx.price:.5f}, Hacim={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] İşlem={tx.deal_ticket}, Emir={tx.order_ticket}, "
                          f"Sembol={tx.symbol}, Fiyat={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(filter_trade_events())
```

---

### Örnek 2: Pozisyonları kâra göre sıralama ve filtreleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Pozisyon kârlarını izle ve P&L değerine göre sırala.
    Streaming ile gelişmiş veri işlemenin nasıl yapılacağını gösterir.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Pozisyonlar kâra göre sıralanarak izleniyor...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Güncellenen tüm pozisyonları topla
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Kâra göre azalan düzende sırala (kazananlar önce)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Toplam pozisyon: {len(positions_sorted)}")
            print(f"{'Sembol':<10} {'Ticket':<10} {'Kâr':<12} {'Durum':<10}")
            print("-" * 60)

            # ✅ En iyi 5 kazananı ve en kötü 5 kaybedeni göster
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... ara pozisyonlar gösterilmedi ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ İstatistikleri hesapla
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Toplam P&L: {total_profit:+.2f} | Kazananlar: {winners} | Kaybedenler: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Örnek 3: Emirleri duruma ve türe göre filtreleme

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    İşlem olaylarını izle ve emirleri durumlarına ve türlerine göre filtrele.
    Birden fazla enum kullanarak gelişmiş filtrelemenin nasıl yapılacağını gösterir.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Filtreleme için enum değerlerini tanımla
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Bekleyen emirler duruma göre filtrelenerek izleniyor...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Yeni emirleri işle - yalnızca bekleyen limit emirlerini filtrele
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Durumu değişen emirleri işle - yalnızca gerçekleşen veya iptal edilenleri göster
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Emir #{current.ticket} gerçekleşti: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Emir #{current.ticket} iptal edildi: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Örnek 4: Birden fazla sembolün tick verisini birleştirip sıralama

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Birden fazla sembolden gelen tick verilerini birleştir ve spread değerine göre sırala.
    Birden fazla sembolle gelişmiş veri işlemenin nasıl yapılacağını gösterir.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Her sembolün en son tick verisini izle
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)} sembol izleniyor, spread değerine göre sıralanıyor...")
        print("-" * 80)

        update_interval = 5  # Sıralanmış sonuçları her 5 tick'te bir yazdır
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Sembolün en son tick verisini güncelle
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Her N tick'te sıralı özeti göster
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Spread değerine göre sıralanmış tick özeti:")
                print("-" * 80)
                print(f"{'Sıra':<6} {'Sembol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Tick':<8}")
                print("-" * 80)

                # ✅ Spread değerlerini hesapla ve sırala
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Spread'e göre artan sırada sırala (en dar spread önce)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Sıralanmış sonuçları göster
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4 basamaklı pariteler için
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Alınan toplam tick sayısı: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Birden fazla eşzamanlı stream

### Örnek: Birden fazla stream'i aynı anda çalıştırma

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Birden fazla streaming metodunu eşzamanlı çalıştır.
    Birden fazla stream'in doğru biçimde nasıl yönetileceğini gösterir.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ TÜM veri akışları için tek bir `cancellation_event`
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Tick verilerini izle"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """İşlem olaylarını izle"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Olay alındı: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Pozisyon kârlarını izle"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} pozisyon güncellendi")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Belirtilen süre sonunda otomatik durdur"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Otomatik durdurma başlatıldı; {duration} saniye sonra duracak...")
        cancel_event.set()

    try:
        print("Birden fazla eşzamanlı veri akışı başlatılıyor...")
        print("-" * 60)

        # ✅ Tüm veri akışlarını eşzamanlı çalıştır
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Tüm veri akışlarını 30 saniye sonra durdur
        )

    finally:
        # ✅ `cancellation_event` ayarlandığından emin ol
        cancel_event.set()

        # ✅ Tüm veri akışlarının temizlenmesini bekle
        await asyncio.sleep(0.5)

        # ✅ Bağlantıyı kes (channel kapanır)
        try:
            await account.disconnect()
            print("[DONE] Tüm stream'ler kontrollü şekilde durduruldu")
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Mimari notlar

### Python streaming, MT5Account içinde nasıl çalışır?

**🔑 Kritik bilgi:**

**TÜM streaming metotları** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) dahili olarak **aynı gizli mekanizmayı** kullanır: `execute_stream_with_reconnect`.

Bu nedenle:
- while döngüsünün davranışı **TÜM** streaming operasyonları için geçerlidir
- `cancellation_event` mekanizması **TÜM** streaming metotları için gereklidir
- Kaynak temizleme kuralları tüm streaming operasyonlarında **aynıdır**

**Kullanıcılar bu mekanizmayı doğrudan görmez** - `account.on_symbol_tick()` çağrıldığında, içeride sonsuz yeniden bağlanma döngüsü içeren `execute_stream_with_reconnect` çağrılır.

**Veri akışı:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**İptalin iletilmesi:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**cancellation_event ayarlandığında:**

1. Kullanıcı kodunda `cancel_event.set()` çağrılır
2. while döngüsü bir sonraki turda koşulu kontrol eder:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() sonrasında → iki koşul da False → döngü DURUR
   ```
3. Mevcut tur tamamlanır (async for son veriyi üretir)
4. `finally` bloğu çalışır → `stream.cancel()` gRPC stream'ini kapatır ✅
5. Döngü sona erer (yeni stream oluşturulmaz)
6. Ağ bağlantısı kapanır
7. Kaynaklar serbest bırakılır ✅

**Temel nokta:** while döngüsü her turda `cancellation_event.is_set()` değerini kontrol eder. `.set()` çağrısı, mevcut stream tamamlandıktan sonra döngünün bitmesini sağlar.

### MT5Account temizleme mekanizması

⚠️ **Önemli:** Bu mekanizma **TÜM streaming metotlarının içinde** çalışır. Herhangi bir streaming metodu (`on_symbol_tick`, `on_trade` vb.) çağrıldığında arka planda `execute_stream_with_reconnect` kullanılır.

`execute_stream_with_reconnect` metodu, otomatik stream temizleme özelliğine sahip yerleşik bir yeniden bağlantı mantığı içerir:

```python
# MT5Account içindeki gerçek yapı
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRİTİK: Sonsuz yeniden bağlanma döngüsü
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Veriyi kullanıcıya ilet
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Ağ hatası → yeniden bağlanmayı dene
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ HER ZAMAN mevcut gRPC akışını kapatır

        # Yeniden bağlantı mantığı
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Döngü sürer → YENİ veri akışı oluşturur
        else:
            break  # Yalnızca burada çık
```

**Bunun anlamı:**

✅ **Yaptıkları:**
- Mevcut gRPC stream'ini otomatik kapatır (`finally` bloğunda)
- Ağ hatalarını otomatik yeniden bağlanmayla ele alır
- Her stream'in kaynaklarını temizler

⚠️ **Yapmadıkları:**
- `cancellation_event` olmadan **yeniden bağlanma döngüsünü durdurmaz**
- **Yeni stream oluşturulmasını engellemez**

**Kritik bilgi:**

```python
# ❌ cancellation_event OLMADAN:
async for tick in account.on_symbol_tick(["EURUSD"]):  # cancellation_event yok!
    if count >= 10:
        break  # Kullanıcı döngüyü kırar → mevcut akış kapanır ✅
                # ANCAK while döngüsü sürer → YENİ stream oluşturur ❌
                # → SIZINTI: sahipsiz stream çalışmaya devam eder

# ✅ cancellation_event İLE:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while döngüsünü durdurur ✅
        break               # Mevcut akış kapanır ✅
                            # → TEMİZ: yeni stream oluşturulmaz
```

**Özetle:**

- ✅ `stream.cancel()` **mevcut** stream'i temizler
- ❌ **Yeniden bağlanma while döngüsünü yalnızca** `cancellation_event.set()` durdurur
- 🔑 **Çalışma şekli**: `while cancellation_event is None or not cancellation_event.is_set()` her turda kontrol edilir
- 🔴 **cancellation_event olmadan** → while koşulu daima True → döngü sonsuza dek çalışır → **SIZINTI**
- 🔴 **cancellation_event var ama .set() çağrılmamışsa** → while koşulu True kalır → döngü sonsuza dek çalışır → **SIZINTI**
- ✅ **cancellation_event.set() çağrılırsa** → while koşulu False olur → döngü durur → **TEMİZ**
- ✅ gRPC bağlantısını serbest bırakmak için **`disconnect()` çağrısını MUTLAKA yapın** (channel'ı kapatır)

---

## Öneriler

### ✅ Yapılması gerekenler:

1. Streaming metotlarıyla **her zaman `cancellation_event` kullanın**
2. Çıkmadan önce **her zaman `cancel_event.set()` çağırın**
3. Temizleme için **her zaman `try/finally` blokları kullanın**
4. cancellation_event ayarlandıktan sonra **her zaman 0.5-1.0 saniye bekleyin**
5. finally bloğunda **her zaman bağlantıyı kesin**: `await account.disconnect()`
6. Otomatik timeout için **`asyncio.wait_for()` kullanın**
7. Birden fazla stream'i eşzamanlı çalıştırmak için **`asyncio.gather()` kullanın**

### ❌ Yapılmaması gerekenler:

1. cancellation_event olmadan streaming'i **asla başlatmayın**
2. cancellation_event ayarlamadan döngüden **asla çıkmayın**
3. Temizleme kodu içeren finally bloğunu **asla unutmayın**
4. İptalden sonra bekleme süresini **asla atlamayın**
5. Streaming sonrasında channel'ı **asla açık bırakmayın**
6. Stream'lerden gelen exception'ları **asla göz ardı etmeyin**

---

## Sorun giderme ve async task sızıntıları

### Task sızıntılarını kontrol etme

```python
import asyncio

async def check_task_leaks():
    # Veri akışı öncesi
    before = len(asyncio.all_tasks())
    print(f"Önceki görev sayısı: {before}")

    # Veri akışı kodunuz buraya...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Bağlantı kesme uyarısı: {e}")

    # Veri akışı sonrasında (temizlik için biraz bekleyin)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Sonraki görev sayısı: {after}")
    print(f"Sızıntı yapan görev sayısı: {after - before}")
    # Doğru temizlendiyse 0-1 olmalı

asyncio.run(check_task_leaks())
```

### Bekleyen task'ları ayıklama

```python
import asyncio

async def debug_pending_tasks():
    # Tüm task'ları al
    tasks = asyncio.all_tasks()

    print(f"Toplam bekleyen görev sayısı: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Görev {i}: {task.get_name()}")
        print(f"  Coroutine: {task.get_coro()}")
        print(f"  Tamamlandı: {task.done()}")
        if not task.done():
            print(f"  ⚠️  HÂLÂ ÇALIŞIYOR!")
        print()
```

### Yaygın sızıntı kalıpları

1. **cancellation_event kullanmamak:**
   ```python
   # ❌ Sızıntı: stream hiç durmaz
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event parametresini unuttunuz
       pass
   ```

2. **cancellation_event ayarlamamak:**
   ```python
   # ❌ Sızıntı: break sonrasında stream çalışmaya devam eder
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() çağrısı unutuldu
   ```

3. **channel'ı kapatmamak:**
   ```python
   # ❌ Sızıntı: bağlantı açık kalır
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() çağrısı unutuldu
   ```

---

## Ayrıca bakınız

* **[Streaming metotlarına genel bakış](../MT5Account/MT5Account.Master.Overview.md)** - Streaming metotlarının eksiksiz dokümantasyonu
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tick streaming referansı
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - İşlem olayları referansı
* **[Python asyncio dokümantasyonu](https://docs.python.org/3/library/asyncio.html)** - Resmî asyncio kılavuzu
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Resmî gRPC Python kılavuzu

---

**Unutmayın:** Stream'ler gerçek zamanlı piyasa verileri için güçlü araçlardır; ancak yaşam döngülerinin doğru yönetilmesi gerekir. cancellation_event kullanımını öğrenin ve temizlemeyi her zaman finally bloklarında yapın. Böylece streaming kodunuz sağlam ve sızıntısız olur. İyi streaming'ler! 🚀
