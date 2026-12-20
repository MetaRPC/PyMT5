# İşlem olaylarını akış olarak alma

> **Request:** Emir, işlem ve pozisyonlarla ilgili tüm olaylara abone olun.

**API bilgileri:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.SubscriptionService`
* **Proto tanımı:** `OnTrade` (`mt5-term-api-subscriptions.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.SubscriptionService`
* **Metot:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Düşük seviyeli istemci (oluşturulan):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Emirler, işlemler ve pozisyonlarla ilgili tüm olaylara abone olur.

        Üretilen veri:
            OnTradeData: İşlem olayı verisi.
        """
```

**Request message:**

```protobuf
message OnTradeRequest {
  // Parametre yok; tüm işlem olaylarına abone olur
}
```

## 💬 Kısa özet

* **Nedir?** Hesaptaki tüm işlem etkinliklerini gerçek zamanlı ileten bir akıştır.
* **Ne işe yarar?** İşlemleri izlemenizi, pozisyon değişikliklerini tespit etmenizi ve emirlerin gerçekleşme sürecini takip etmenizi sağlar.
* **Olay tabanlıdır.** İşlem olayı gerçekleştiğinde güncelleme hemen gönderilir.

---

## 🎯 Amaç

Şu amaçlarla kullanabilirsiniz:

* Tüm işlem etkinliklerini gerçek zamanlı izleyin
* Pozisyonların ne zaman açıldığını veya kapandığını tespit edin
* Bekleyen emirlerin yaşam döngüsünü takip edin
* İşlem olaylarını kaydeden sistemler oluşturun
* İşlem bildirimleri uygulayın
* Yerel durumu MT5 ile eşitleyin


---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Akışı iptal etmek için kullanılacak olay (isteğe bağlı)          |

---

## ⬆️ Çıktı - Async Generator

`OnTradeData` nesneleri üreten bir async generator döndürür.

**OnTradeData alanları:**

| Alan                         | Tür                      | Açıklama                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Olay türü                           |
| `event_data`                  | `OnTradeEventData`        | Ayrıntılı olay bilgileri           |
| `account_info`                | `OnEventAccountInfo`      | Güncel hesap durumu                |
| `terminal_instance_guid_id`   | `str`                     | Terminal örneğinin tanımlayıcısı         |

**OnTradeEventData alanları (tümü tekrarlanan alanlar/listelerdir):**

| Alan                         | Tür                              | Açıklama                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Yeni oluşturulan bekleyen emirler           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Kaldırılan bekleyen emirler               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| State’i değişen emirler            |
| `new_positions`               | `repeated OnTradePositionInfo`    | Yeni açılan pozisyonlar                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Kapatılan pozisyonlar                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Değiştirilen pozisyonlar                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Yeni geçmiş emirler                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Geçmişten kaldırılan emirler            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Güncellenen geçmiş emirler          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Geçmişteki yeni işlemler                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Geçmişten kaldırılan işlemler           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Geçmişte güncellenen işlemler            |

**Yapıların ve ENUM’ların kullanımı:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Olay grubu türü
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Olay grubu türü enum’u (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

`OnTradeData.type` alanında kullanılır:

| Ad           | Değer | Açıklama                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Emir kârı olayı                   |
| `OrderUpdate`  | 1     | Emir güncelleme olayı                   |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**İç içe yapılarda kullanılan enum değerleri:**

Aşağıdaki enum’lar `OnTradeEventData` içindeki iç içe mesaj türlerinde kullanılır:

| İç içe yapı              | Kullanıldığı alanlar                                    | Kullanılan enum’lar                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Pozisyon türü enum’u (SUB_ENUM_POSITION_TYPE):**

| Ad                       | Değer | Açıklama                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Alış pozisyonu                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Satış pozisyonu                        |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Pozisyon nedeni enum’u (SUB_ENUM_POSITION_REASON):**

| Ad                           | Değer | Açıklama                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Masaüstü terminalinden açılan pozisyon|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Mobil uygulamadan açılan pozisyon      |
| `SUB_POSITION_REASON_WEB`      | 2     | Web terminalinden açılan pozisyon    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor tarafından açılan pozisyon    |
| `SUB_POSITION_REASON_SL`       | 4     | Stop Loss ile kapatılan pozisyon         |
| `SUB_POSITION_REASON_TP`       | 5     | Take Profit ile kapatılan pozisyon       |
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out nedeniyle kapatılan pozisyon          |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Emir türü enum’u (SUB_ENUM_ORDER_TYPE):**

| Ad                              | Değer | Açıklama                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Piyasadan alış emri                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | Piyasadan satış emri                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Bekleyen alış limit emri              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Bekleyen satış limit emri             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Bekleyen alış stop emri               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Bekleyen satış stop emri              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Bekleyen alış stop-limit emri         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Bekleyen satış stop-limit emri        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Emir state’i enum’u (SUB_ENUM_ORDER_STATE):**

| Ad                              | Değer | Açıklama                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Emir kontrol edildi ancak henüz kabul edilmedi  |
| `SUB_ORDER_STATE_PLACED`          | 1     | Emir kabul edildi                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Emir istemci tarafından iptal edildi             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Emir kısmen gerçekleştirildi             |
| `SUB_ORDER_STATE_FILLED`          | 4     | Emir tamamen gerçekleştirildi                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Emir reddedildi                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Emrin süresi doldu                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Emir kaydediliyor               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Emir değiştiriliyor                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Emir siliniyor                  |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**İşlem türü enum’u (SUB_ENUM_DEAL_TYPE):**

| Ad                                  | Değer | Açıklama                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | BUY işlemi                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | SELL işlemi                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Bakiye hareketi                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kredi hareketi                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Ek masraf                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Düzeltme                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Komisyon                           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Emir zaman türü enum’u (SUB_ENUM_ORDER_TYPE_TIME):**

| Ad                           | Değer | Açıklama                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | İptal edilene kadar geçerli                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Mevcut işlem gününün sonuna kadar geçerli        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Belirtilen tarihe kadar geçerli             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Belirtilen günün sonuna kadar geçerli              |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Emir doldurma türü enum’u (SUB_ENUM_ORDER_TYPE_FILLING):**

| Ad                         | Değer | Açıklama                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Tamamını gerçekleştir veya iptal et (Fill or Kill)                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Hemen gerçekleştir veya iptal et (Immediate or Cancel)                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Emri emir defterine ekle veya iptal et (Book or Cancel)                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Kalan miktarı emir defterine geri gönder (Return)                               |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Emir nedeni enum’u (SUB_ENUM_ORDER_REASON):**

| Ad                         | Değer | Açıklama                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Masaüstü terminalinden verilen emir   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Mobil uygulamadan verilen emir         |
| `SUB_ORDER_REASON_WEB`       | 3     | Web terminalinden verilen emir       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor tarafından verilen emir       |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss tarafından tetiklenen emir         |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit tarafından tetiklenen emir       |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out tarafından tetiklenen emir          |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**İşlem giriş türü enum’u (SUB_ENUM_DEAL_ENTRY):**

| Ad                       | Değer | Açıklama                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Piyasaya giriş                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Piyasadan çıkış                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Tersine çevirme                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Karşıt pozisyonla kapatma           |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**İşlem nedeni enum değeri (SUB_ENUM_DEAL_REASON):**

| Ad                                 | Değer | Açıklama                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Masaüstü terminalinden yapılan işlem           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Mobil uygulamadan yapılan işlem                 |
| `SUB_DEAL_REASON_WEB`                | 2     | Web terminalinden yapılan işlem               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Expert Advisor tarafından gerçekleştirilen işlem               |
| `SUB_DEAL_REASON_SL`                 | 4     | Stop Loss ile gerçekleşen işlem                    |
| `SUB_DEAL_REASON_TP`                 | 5     | Take Profit ile gerçekleşen işlem                  |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out nedeniyle gerçekleşen işlem                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Swap (gecelik taşıma) nedeniyle gerçekleşen işlem                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Değişken teminat nedeniyle gerçekleşen işlem             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Bölünme nedeniyle gerçekleşen işlem                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Kurumsal işlem nedeniyle gerçekleşen işlem             |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Kılavuz

Satır satır açıklamalar ve örnekler için şu sayfaya bakın:
**[OnTrade - nasıl çalışır](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` streaming metotları, geçici gRPC hatalarına karşı korumalıdır ve `execute_stream_with_reconnect` aracılığıyla otomatik olarak yeniden bağlanır.
* **Async generator:** Metot bir async generator döndürür; verileri almak için `async for` kullanın.
* **Parametre yok:** Bu akış tüm işlem olaylarına otomatik olarak abone olur.
* **Kapsamlı:** Emirleri, pozisyonları ve işlemleri (aktif ve geçmiş) takip eder.
* **Olay tabanlı:** Güncellemeler periyodik değil, olay gerçekleştiği anda gelir.
* **Birden fazla liste:** Her güncelleme aynı anda birden çok olay türü içerebilir.
* **Resource yönetimi:** resource'ları serbest bırakmak için işiniz bittiğinde stream’leri mutlaka iptal edin.

---

## 🔗 Kullanım örnekleri

### 1) Tüm işlem olaylarını izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Yeni pozisyonlar
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Kapanan pozisyonlar
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Güncellenen pozisyonlar
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # Yeni bekleyen emirler
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # Kaldırılan bekleyen emirler
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # Hesap bilgileri
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Bakiye: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("İşlem izleyicisi durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) İşlem olaylarını kaydetme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Yeni pozisyonları kaydet
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | İndeks: {pos.index}")

            # Kapanan pozisyonları kaydet
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | İndeks: {pos.index}")

            # Güncellenen pozisyonları kaydet
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | İndeks: {pos.index}")

            # Yeni bekleyen emirleri kaydet
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] YENİ_EMİR | İndeks: {order.index}")

            # Emir state’i değişikliklerini kaydet
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] EMİR_DURUMU_DEĞİŞİKLİĞİ | İndeks: {order.index}")

            # Yeni işlemleri kaydet
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | İndeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Kaydedilen toplam olay: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nGünlükleyici durduruluyor. Toplam olay: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Açılan ve kapanan pozisyonları takip etme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Yeni pozisyonları takip et
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Pozisyon #{pos.index}")
                print(f"   Etkin: {len(active_positions)}, "
                      f"Toplam açılan: {total_opened}")

            # Kapanan pozisyonları takip et
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Pozisyon #{pos.index}")
                print(f"   Etkin: {len(active_positions)}, "
                      f"Toplam kapanan: {total_closed}")

            # Mevcut durumu göster
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Mevcut durum:")
                print(f"   Aktif pozisyonlar: {len(active_positions)}")
                print(f"   Toplam açılan: {total_opened}")
                print(f"   Toplam kapanan: {total_closed}")
                print(f"   Kârlı işlem oranı: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nİzleyici durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Gerçek zamanlı işlem bildirimleri

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Yeni pozisyonlar için bildirim gönder
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} yeni pozisyon açıldı")

                if trade_data.account_info:
                    print(f"   Güncel bakiye: ${trade_data.account_info.balance:.2f}")
                    print(f"   Güncel özkaynak: ${trade_data.account_info.equity:.2f}")

            # Pozisyon kapandığında bildirim gönder
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} pozisyon kapandı")

                if trade_data.account_info:
                    print(f"   Güncel bakiye: ${trade_data.account_info.balance:.2f}")
                    print(f"   Toplam kâr: ${trade_data.account_info.profit:.2f}")

            # Bekleyen emirler için bildirim gönder
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} bekleyen emir oluşturuldu")

            # Emir gerçekleştiğinde bildirim gönder
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} bekleyen emir gerçekleşti/iptal edildi")

    except KeyboardInterrupt:
        print("\nBildirimler durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) İşlem istatistiklerini toplama

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Son istatistikleri yazdır
        print("\n" + "=" * 60)
        print("İŞLEM İSTATİSTİK RAPORU")
        print("=" * 60)
        print(f"Açılan pozisyonlar:     {stats['positions_opened']:>6,}")
        print(f"Kapanan pozisyonlar:     {stats['positions_closed']:>6,}")
        print(f"Değiştirilen pozisyonlar:   {stats['positions_modified']:>6,}")
        print(f"Oluşturulan emirler:       {stats['orders_created']:>6,}")
        print(f"Kaldırılan emirler:       {stats['orders_removed']:>6,}")
        print(f"Gerçekleşen işlemler:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Beş dakika boyunca istatistikleri topla
asyncio.run(collect_trade_statistics(300))
```

### 6) Gerçek zamanlı işlem eşitleyicisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Yerel durumu MT5 hesabıyla eşitle"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Pozisyonları eşitle
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Pozisyon eklendi #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Pozisyon kaldırıldı #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Pozisyon verilerini güncelle
                    print(f"[SYNC] Pozisyon güncellendi #{pos.index}")

            # Emirleri eşitle
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Emir eklendi #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Kaldırılan emir #{order.index}")

            # Mevcut durumu göster
            print(f"\n[STATE] Yerel state: {len(self.positions)} pozisyon, "
                  f"{len(self.orders)} orders\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nEşitleyici durduruluyor...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Ayrıca bakınız

* [OnTradeTransaction](./on_trade_transaction.md) - Daha ayrıntılı işlem hareketi olayları
* [OnPositionProfit](./on_position_profit.md) - Pozisyon kâr güncellemelerini akışla alın
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Güncel pozisyonların anlık görüntüsünü alın
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Geçmiş emirleri alın
