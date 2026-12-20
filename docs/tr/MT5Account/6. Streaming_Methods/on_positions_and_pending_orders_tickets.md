# Pozisyon ve bekleyen emir ticket bilgilerini akış olarak alma

> **Request:** Pozisyon ve bekleyen emir ticket ID’lerinin belirli aralıklarla gönderilen güncellemelerine abone olun.

**API bilgileri:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.SubscriptionService`
* **Proto tanımı:** `OnPositionsAndPendingOrdersTickets` (`mt5-term-api-subscriptions.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.SubscriptionService`
* **Metot:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Düşük seviyeli istemci (oluşturulan):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Kısa özet

* **Nedir?** Açık pozisyonların ve bekleyen emirlerin ticket ID’lerini belirli aralıklarla ileten bir akıştır.
* **Ne işe yarar?** Tüm ayrıntıları almadan pozisyonları ve emirleri izleyebilir, değişiklikleri tespit edebilirsiniz.
* **Düzenli güncellemeler.** Belirlenen aralıklarla (ör. her 1000 ms’de bir) anlık görüntü gönderilir.

---

## 🎯 Amaç

Şu amaçlarla kullanabilirsiniz:

* Pozisyon ve emir sayısındaki değişiklikleri izleyin
* Yeni pozisyon açıldığını (yeni ticket oluştuğunu) tespit edin
* Pozisyonların kapandığını (ticket’ların kaybolduğunu) tespit edin
* Yalnızca ticket ID’lerine ihtiyaç duyduğunuzda `on_trade` metoduna hafif bir alternatif olarak kullanın
* Pozisyon verilerinin tamamını almadan ticket yaşam döngüsünü takip edin
* Verimli değişiklik algılama sistemleri oluşturun


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Pozisyon ve bekleyen emir ticket ID’lerinin güncellemelerine abone olur.

        Üretilen veri:
            OnPositionsAndPendingOrdersTicketsData: Ticket bilgilerinin anlık görüntüsü.
        """
```

**Request message:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Milisaniye cinsinden polling aralığı
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Sorgulama aralığı (milisaniye)              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Akışı iptal etmek için kullanılacak olay (isteğe bağlı)          |

---

## ⬆️ Çıktı - Async Generator

`OnPositionsAndPendingOrdersTicketsData` nesneleri üreten bir async generator döndürür.

**OnPositionsAndPendingOrdersTicketsData alanları:**

| Alan                         | Tür                          | Açıklama                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Açık pozisyon ticket ID’lerinin listesi     |
| `pending_order_tickets`       | `repeated uint64`             | Bekleyen emir ticket ID’lerinin listesi     |
| `server_time`                 | `google.protobuf.Timestamp`   | Sunucu saatistamp                     |
| `terminal_instance_guid_id`   | `str`                         | Terminal örneğinin tanımlayıcısı         |


---

## 📚 Kılavuz

Satır satır açıklamalar ve örnekler için şu sayfaya bakın:
**[OnPositionsAndPendingOrdersTickets - nasıl çalışır](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` streaming metotları, geçici gRPC hatalarına karşı korumalıdır ve `execute_stream_with_reconnect` aracılığıyla otomatik olarak yeniden bağlanır.
* **Async generator:** Metot bir async generator döndürür; verileri almak için `async for` kullanın.
* **Düzenli anlık görüntüler:** Her güncelleme, artımlı değişiklikler değil, tam bir anlık görüntüdür.
* **Hafif:** Yalnızca ticket ID’lerini döndürür; pozisyon ve emirlerin tüm verilerine ihtiyaç duymadığınızda kullanın.
* **Değişiklik tespiti:** Yeni açılan veya kapanan pozisyonları belirlemek için güncellemelerdeki ticket listelerini karşılaştırın.
* **Sorgulama aralığı:** İhtiyacınıza göre aralık belirleyin; aralık kısaldıkça güncellemeler sıklaşır.
* **Resource açısından verimli:** `on_trade` veya `on_position_profit` metodundan çok daha az resource kullanır.

---

## 🔗 Kullanım örnekleri

### 1) Ticket değişikliklerini izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Her saniye sunucuyu sorgula
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Yeni pozisyonları tespit et
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Pozisyonlar: {new_positions}")

            # Kapanan pozisyonları tespit et
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Pozisyonlar: {closed_positions}")

            # Yeni bekleyen emirleri tespit et
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Emirler: {new_orders}")

            # Kaldırılan bekleyen emirleri tespit et
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Emirler: {removed_orders}")

            # Mevcut durumu göster
            print(f"[STATUS] Pozisyonlar: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("İzleyici durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Pozisyon sayısı değiştiğinde uyarı verme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Değişikliklerde uyarı ver
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} pozisyon AÇILDI")
                print(f"   Toplam pozisyon: {current_count}")
                print(f"   Ticket’lar: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} pozisyon KAPANDI")
                print(f"   Kalan pozisyonlar: {current_count}")
                print(f"   Ticket’lar: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nUyarılar durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Pozisyon ve emir istatistiklerini takip etme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # En yüksek sayıları güncelle
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Açılan ve kapanan pozisyonları say
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # İstatistikleri yazdır
        print("\n" + "=" * 60)
        print("TICKET İSTATİSTİK RAPORU")
        print("=" * 60)
        print(f"Süre:          {duration_seconds} seconds")
        print(f"Alınan güncelleme:  {stats['updates']}")
        print(f"En yüksek pozisyon sayısı:     {stats['max_positions']}")
        print(f"En yüksek emir sayısı:        {stats['max_orders']}")
        print(f"Toplam açılan:      {stats['total_opened']}")
        print(f"Toplam kapanan:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Beş dakika boyunca izle
asyncio.run(track_ticket_statistics(300))
```

### 4) Pozisyon sayısı sınırı koyma

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Pozisyon sınırına ulaşıldı!")
                print(f"   Mevcut pozisyonlar: {position_count}/{max_positions}")
                print(f"   Ticket’lar: {list(update.position_tickets)}")
                print(f"   [BLOCK] Yeni pozisyon açılmamalı\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Pozisyonlar: {position_count}/{max_positions} "
                      f"({available} kullanılabilir slot)")

    except KeyboardInterrupt:
        print("\nSınır denetleyicisi durduruluyor...")

    finally:
        await account.channel.close()

# Beş veya daha fazla pozisyon açık olduğunda uyarı ver
asyncio.run(position_count_limiter(5))
```

### 5) Ticket değişikliklerini dosyaya kaydetme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Yeni pozisyonları kaydet
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozisyon açıldı: {ticket}")

                # Kapanan pozisyonları kaydet
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozisyon kapandı: {ticket}")

                # Yeni emirleri kaydet
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Emir oluşturuldu: {ticket}")

                # Kaldırılan emirleri kaydet
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Emir kaldırıldı: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nGünlükleyici durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Hafif pozisyon izleme panosu

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Ekranı temizle
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POZİSYON İZLEME PANOSU")
            print("=" * 70)
            print(f"Çalışma süresi:     {runtime}")
            print(f"Sunucu saati: {server_time}")
            print(f"Son güncelleme: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nAçık pozisyonlar: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (yok)")

            print(f"\nBekleyen emirler: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (yok)")

            print("\n" + "=" * 70)
            print("Durdurmak için Ctrl+C tuşlarına basın")

    except KeyboardInterrupt:
        print("\n\nPano durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Ayrıca bakınız

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Ticket listesinin anlık görüntüsünü alın (tek seferlik)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pozisyon verilerinin tamamını alın (tek seferlik)
* [OnTrade](./on_trade.md) - Ayrıntılı işlem olaylarını akışla alın
* [OnPositionProfit](./on_position_profit.md) - Pozisyon kâr güncellemelerini akışla alın
