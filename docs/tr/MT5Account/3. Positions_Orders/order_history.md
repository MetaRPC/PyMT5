# Emir geçmişini alma

> **İstek:** belirtilen zaman aralığındaki geçmiş emir verileri; sayfalama desteğiyle.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.order_history(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `OrderHistory` (şu dosyada tanımlıdır: `mt5-term-api-account-helper.proto`)
* **Bu metottaki enum değerleri:** 8 enum, toplam 66 sabit (1 girdi, 7 çıktı)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Belirli bir zaman aralığındaki geçmiş emir ve işlemleri sıralama ve sayfalama seçenekleriyle getirir.
* **Neden gerekli?** İşlem geçmişini analiz etmek, istatistikleri hesaplamak ve emirleri denetlemek için kullanılır.
* **Ne zaman kullanılmalı?** Emir geçmişini sorgulamak için bu metodu, kapanmış pozisyonları sorgulamak için `positions_history()` metodunu kullanın.

---

## 🎯 Amaç

Geçmiş işlem verilerini almak için kullanın:

* Belirtilen tarih aralığındaki geçmiş emir ve işlemleri alın
* İşlem performansını analiz edin
* Kâr/zarar istatistiklerini hesaplayın
* İşlem etkinliğini denetleyin
* İşlem geçmişini dışa aktarın
* Büyük veri kümeleri için sayfalama desteği

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [order_history - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Metot imzası

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**İstek mesajı:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Reply mesajı:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Girdi

| Parametre       | Tür                                 | Açıklama                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (zorunlu)                | Geçmiş sorgusunun başlangıç zamanı (sunucu saati)           |
| `to_dt`         | `datetime` (zorunlu)                | Geçmiş sorgusunun bitiş zamanı (sunucu saati)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sıralama biçimi (zamana veya ticket numarasına göre)           |
| `page_number`   | `int` (isteğe bağlı)                     | Sayfalama için sayfa numarası (varsayılan: 0)               |
| `items_per_page`| `int` (isteğe bağlı)                     | Sayfa başına öğe sayısı (varsayılan 0 = tümü)                     |
| `deadline`      | `datetime` (isteğe bağlı)                | gRPC çağrısı için deadline (UTC tarih ve saati)            |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı)      | İşlemi iptal etmek için event                        |

**Kullanım:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Son 7 günün geçmişini alma
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Çıktı - `OrdersHistoryData`

| Alan           | Tür                    | Python Tür           | Açıklama                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Tüm sayfalardaki kayıtların toplam sayısı      |
| `pageNumber`    | `int32`                 | `int`                 | Geçerli sayfa numarası                      |
| `itemsPerPage`  | `int32`                 | `int`                 | Items per sayfa                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Geçmiş emir ve işlem kayıtlarının listesi    |
| `next_page_token` | `string`              | `str`                 | Sonraki sayfanın imleci (son sayfadaysa boş) |

**Her HistoryData şunları içerir:**

| Alan           | Tür               | Açıklama                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Sonuç kümesindeki indeks                              |
| `history_order` | `OrderHistoryData` | Emir ayrıntıları (varsa)                        |
| `history_deal`  | `DealHistoryData`  | İşlem ayrıntıları (varsa)                         |

**OrderHistoryData fields:**

- `ticket` (uint64) - Emrin ticket numarası
- `setup_time` (Timestamp) - Emrin oluşturulma zamanı
- `done_time` (Timestamp) - Emrin gerçekleşme zamanı
- `state` (BMT5_ENUM_ORDER_STATE) - Emir durumu
- `price_current` (double) - Güncel fiyat
- `price_open` (double) - Emrin açılış fiyatı
- `stop_limit` (double) - Stop limit fiyatı
- `stop_loss` (double) - Stop loss seviyesi
- `take_profit` (double) - Take profit seviyesi
- `volume_current` (double) - Güncel hacim
- `volume_initial` (double) - Başlangıç hacmi
- `magic_number` (int64) - Expert Advisor kimliği
- `type` (BMT5_ENUM_ORDER_TYPE) - Emir türü
- `time_expiration` (Timestamp) - Emrin vade sonu zamanı
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Doldurma türü
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Emrin geçerlilik süresi
- `position_id` (uint64) - Pozisyon ticket numarası
- `symbol` (string) - Sembol adı
- `external_id` (string) - Harici ID
- `comment` (string) - Emir yorumu
- `account_login` (int64) - Hesap giriş numarası
- `setup_time_utc` (Timestamp) - Emrin oluşturulma zamanı (UTC)
- `done_time_utc` (Timestamp) - Emrin gerçekleşme zamanı (UTC)
- `time_expiration_utc` (Timestamp) - Emrin vade sonu zamanı (UTC)

**DealHistoryData fields:**

- `ticket` (uint64) - İşlemin ticket numarası
- `profit` (double) - İşlem kârı
- `commission` (double) - Komisyon
- `fee` (double) - Ek ücret
- `price` (double) - İşlem fiyatı
- `stop_loss` (double) - Stop loss seviyesi at deal time
- `take_profit` (double) - Gerçekleşme anındaki Take Profit seviyesi
- `swap` (double) - Swap
- `volume` (double) - İşlem hacmi
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Giriş türü
- `time` (Timestamp) - İşlem zamanı
- `type` (BMT5_ENUM_DEAL_TYPE) - İşlem türü
- `reason` (BMT5_ENUM_DEAL_REASON) - İşlem nedeni
- `position_id` (uint64) - Pozisyon numarası
- `comment` (string) - İşlem açıklaması
- `symbol` (string) - Sembol adı
- `external_id` (string) - Harici ID
- `account_login` (int64) - Hesap giriş numarası
- `time_utc` (Timestamp) - İşlem zamanı (UTC)
- `order` (uint64) - İşlemi oluşturan emir ticket’ı
- `magic` (int64) - Expert Advisor magic number değeri değeri

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Açılış zamanına göre artan sıralama |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Açılış zamanına göre azalan sıralama |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Kapanış zamanına göre artan sırada |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Kapanış zamanına göre azalan sırada |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Ticket numarasına göre artan sıralama |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Ticket numarasına göre azalan sıralama |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `OrderHistoryData` içinde emir durumunu belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Emir kontrol edildi ancak aracı kurum tarafından henüz kabul edilmedi |
| `BMT5_ORDER_STATE_PLACED` | 1 | Emir kabul edildi |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Emir istemci tarafından iptal edildi |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Emir kısmen gerçekleştirildi |
| `BMT5_ORDER_STATE_FILLED` | 4 | Emir tamamen gerçekleştirildi |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Emir reddedildi |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Emrin süresi doldu |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Emir kaydediliyor (işlem sistemine gönderiliyor) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Emir değiştiriliyor (parametreleri güncelleniyor) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Emir siliniyor (işlem sisteminden kaldırılıyor) |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Emir durumunu kontrol et in history
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Emir {item.history_order.ticket} gerçekleşti")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `OrderHistoryData` içinde emir türünü belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piyasa alış emri |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piyasa satış emri |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Bekleyen Buy Limit emri |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Bekleyen Sell Limit emri |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Bekleyen Buy Stop emri |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Bekleyen Sell Stop emri |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Bekleyen Buy Stop Limit emri |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Bekleyen Sell Stop Limit emri |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Karşı pozisyonla kapatma |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy emirlerini filtrele
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy emri: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `OrderHistoryData` içinde emir doldurma türünü belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Tamamını gerçekleştir veya iptal et (Fill or Kill) |
| `BMT5_ORDER_FILLING_IOC` | 1 | Hemen gerçekleştir veya iptal et (Immediate or Cancel) |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Emri emir defterine ekle veya iptal et (Book or Cancel) |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Doldurma türünü kontrol et
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK emri: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `OrderHistoryData` içinde emrin geçerlilik süresini belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | İptal edilene kadar geçerli |
| `BMT5_ORDER_TIME_DAY` | 1 | İşlem gününün sonuna kadar geçerli |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Belirtilen tarihe kadar geçerli |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Belirtilen günün sonuna kadar geçerli |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Zaman türünü kontrol et
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC emri: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `DealHistoryData` içinde işlem giriş türünü belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Pozisyon açılışı |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Pozisyon kapanışı |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Tersine çevirme |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Karşı pozisyonla kapatma |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# İşlem giriş türünü kontrol et
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Pozisyon açılışı deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `DealHistoryData` içinde işlem türünü belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Ek masraf |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Düzeltme |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Ek komisyon |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Günlük komisyon |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Aylık komisyon |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Günlük aracı komisyonu |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Aylık aracı komisyonu |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Faiz |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | İptal edilen alış işlemi |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | İptal edilen satış işlemi |
| `BMT5_DEAL_DIVIDEND` | 15 | Temettü |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Vergisi ödenmiş temettü |
| `BMT5_DEAL_TAX` | 17 | Vergi |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY/SELL işlemlerini filtrele
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY işlemi: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Bakiye hareketi: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır. `DealHistoryData` içinde işlem nedenini belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Elle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Mobil uygulamadan gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_WEB` | 2 | Web platformundan gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Expert Advisor tarafından gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_TP` | 5 | Take Profit nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Rollover nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Değişken teminat nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Bölünme nedeniyle gerçekleştirilen işlem |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Kurumsal işlem nedeniyle gerçekleştirilen işlem |

**Kullanım:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# İşlem nedenini kontrol et
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss işlemi: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA işlemi: {item.history_deal.ticket}")
```

---

## 🧩 Notlar ve İpuçları

* **Sunucu saati:** `from_dt` ve `to_dt` parametreleri UTC’yi değil, sunucu saatini kullanır.
* **Sayfalama:** Büyük veri kümelerinde `page_number` ve `items_per_page` kullanın. Tüm sonuçları almak için `items_per_page=0` ayarlayın.
* **Toplam kayıt sayısı:** `arrayTotal` alanı tüm sayfalardaki kayıtların toplamını gösterir.
* **Otomatik yeniden bağlanma:** Built-in protection against transient gRPC errors.
* **Bağlantı gereklidir:** Önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Eşzamanlı kullanım:** Birden fazla asyncio task’i tarafından eşzamanlı olarak güvenle çağrılabilir.
* **UUID yönetimi:** Belirtilmezse terminal örneğinin UUID değeri sunucu tarafından otomatik oluşturulur. 
  Açıkça kontrol etmek için (ör. streaming senaryolarında) şu değeri iletin: `id_=uuid4()` yapıcıya.
  
---

## 🔗 Kullanım Örnekleri

### 1) Son 7 günün geçmişini alma

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Son 7 gün
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Toplam kayıt: {data.arrayTotal}")
        print(f"Returned: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Gerçekleşme #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sayfalama kullanarak geçmiş verileri alma

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Sayfalama kullanarak tüm geçmiş kayıtlarını alın"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Page {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # Tüm kayıtların alınıp alınmadığını kontrol et
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Alınan toplam kayıt: {len(all_records)}")
    return all_records

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Dönem içindeki toplam kârı hesaplama

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Belirtilen dönem için toplam kârı hesaplayın"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Tümünü getir
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Toplam kâr ({from_dt.date()}–{to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Kullanım:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Bugünkü işlem geçmişini alma

```python
async def get_today_history(account: MT5Account):
    """Bugünkü tüm işlemleri alın"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nBugünkü işlem etkinliği:")
    print(f"Toplam kayıt: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Kullanım:
await get_today_history(account)
```

### 5) Geçmişi CSV’ye aktarma

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Emir geçmişini CSV dosyasına aktarın"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Zaman', 'Sembol', 'Tür', 'İşlem hacmi',
            'Price', 'Kâr', 'Komisyon', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] {data.arrayTotal} kayıt {filename} dosyasına aktarıldı")

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Kârlı ve zararlı işlemleri alma

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Kârlı ve zararlı işlemleri analiz edin"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nTrading Statistics:")
    print(f"  Total işlem: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Kârlı işlemlerden elde edilen kâr: ${total_win_profit:.2f}")
    print(f"  Zararlı işlemler: ${total_loss_profit:.2f}")
    print(f"  Net kâr: ${result['net_profit']:+.2f}")

    return result

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Yaygın Kullanım Kalıpları

### Belirli bir sembolün geçmiş verilerini alma

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Geçmiş kayıtlarını sembole göre filtreleyin"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Günlük kârı hesaplama

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Günlük kârı hesaplayın"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Ayrıca Bakınız

* [positions_history](./positions_history.md) - Geçmişte kapanan pozisyonları getir
* [opened_orders](./opened_orders.md) - Şu anda açık olan emirleri alın
* [positions_total](./positions_total.md) - Açık pozisyon sayısını al
