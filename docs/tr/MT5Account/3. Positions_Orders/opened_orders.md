# Açık emir ve pozisyonları görüntüleme

> **İstek:** açık emir ve pozisyonların tüm ayrıntılarını içeren eksiksiz bir anlık görüntüsü.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.opened_orders(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `OpenedOrders` (şu dosyada tanımlıdır: `mt5-term-api-account-helper.proto`)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Tüm bekleyen emirler ve açık pozisyonlar hakkında ayrıntılı bilgi sağlar.
* **Neden gerekli?** Mevcut işlem durumunun emir ve pozisyon ayrıntılarını içeren eksiksiz bir özetini sunar.
* **Ne zaman kullanılmalı?** Tüm ayrıntılara ihtiyacınız varsa bu metodu kullanın. Yalnızca pozisyon sayısı için `positions_total()`, ticket numaraları için `opened_orders_tickets()` metodunu kullanın.

---

## 🎯 Amaç

Mevcut emir ve pozisyonlar hakkında ayrıntılı bilgi almak için kullanın:

* Tüm bekleyen emirleri alın (Buy Limit, Sell Stop vb.).
* Tüm açık pozisyonları alın (Buy/Sell ve P/L bilgileriyle).
* Mevcut işlem durumunu izleyin
* Pozisyon yönetimi mantığını uygulayın
* Mevcut emir ve pozisyonları kullanıcı arayüzünde görüntüleyin
* Toplam riski hesaplayın

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [opened_orders - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Metot imzası

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**İstek mesajı:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply mesajı:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                              | Açıklama                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Emirlerin sıralama biçimi (zamana veya ticket numarasına göre) |
| `deadline`    | `datetime` (isteğe bağlı)             | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için event                    |

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# With sıralama biçimi ve deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Varsayılan sıralama (açılış zamanına göre artan)
data = await account.opened_orders()
```

---

## ⬆️ Çıktı - `OpenedOrdersData`

| Alan             | Tür                        | Python Tür               | Açıklama                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Bekleyen emirlerin listesi                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Açık pozisyonların listesi                   |

**Dönüş değeri:** Metot `OpenedOrdersData` nesnesini döndürür; her iki listeye de nesne alanlarından erişilebilir.

### `OpenedOrderInfo` (`opened_orders` öğesi) — bekleyen emir

| Alan                  | Tür                          | Açıklama                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Sonuç listesindeki sıfır tabanlı indeks                    |
| `ticket`               | `uint64`                      | Emrin ticket numarası (benzersiz kimlik)                               |
| `price_current`        | `double`                      | Güncel piyasa fiyatı                                   |
| `price_open`           | `double`                      | Emir için istenen/açılış fiyatı                      |
| `stop_limit`           | `double`                      | Tetikleme sonrası limit emrinin fiyatı                               |
| `stop_loss`            | `double`                      | Stop Loss fiyatı                                        |
| `take_profit`          | `double`                      | Take Profit fiyatı                                      |
| `volume_current`       | `double`                      | Remaining (unfilled) lot cinsinden hacim                    |
| `volume_initial`       | `double`                      | Başlangıç hacmi in lots                                 |
| `magic_number`         | `int64`                       | Expert Advisor magic number değeri değeri                            |
| `reason`               | `int32`                       | Emrin oluşturulma nedeni kodu                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Emir türü (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Emir durumu (gönderildi/dolduruldu/…)                          |
| `time_expiration`      | `Timestamp`                   | Son kullanma zamanı (sunucu saati)                          |
| `time_setup`           | `Timestamp`                   | Yerleştirme zamanı (sunucu saati)                           |
| `time_done`            | `Timestamp`                   | Gerçekleşme/iptal zamanı (sunucu saati)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Emrin gerçekleştirme politikası                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Emrin geçerlilik süresi politikası                                      |
| `position_id`          | `int64`                       | Emrin bağlı olduğu pozisyonun numarası                      |
| `position_by_id`       | `int64`                       | Karşıt pozisyonun numarası (close-by için)                    |
| `symbol`               | `string`                      | İşlem yapılan sembol                                         |
| `external_id`          | `string`                      | Aracı kurum tarafındaki harici ID                                |
| `comment`              | `string`                      | Emir yorumu                                          |
| `account_login`        | `int64`                       | Hesap giriş numarası (owner)                                  |
| `time_expiration_utc`  | `Timestamp`                   | Geçerlilik bitiş zamanı (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | Emrin gönderilme zamanı (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Gerçekleşme veya iptal zamanı (UTC)                      |

### `PositionInfo` (`position_infos` öğesi) — açık pozisyon

| Alan                   | Tür                        | Açıklama                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Sonuç listesindeki sıfır tabanlı indeks         |
| `ticket`                | `uint64`                    | Pozisyonun ticket numarası (benzersiz kimlik)                 |
| `open_time`             | `Timestamp`                 | Pozisyonun açılış zamanı (sunucu saati)            |
| `volume`                | `double`                    | Pozisyon hacmi (lot)                     |
| `price_open`            | `double`                    | Açılış fiyatı                                  |
| `stop_loss`             | `double`                    | Stop Loss fiyatı                             |
| `take_profit`           | `double`                    | Take Profit fiyatı                           |
| `price_current`         | `double`                    | Güncel piyasa fiyatı                        |
| `swap`                  | `double`                    | Birikmiş swap                            |
| `profit`                | `double`                    | Anlık gerçekleşmemiş kâr/zarar                |
| `last_update_time`      | `Timestamp`                 | Son güncelleme zamanı (sunucu saati)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Pozisyon türü (buy/sell)                    |
| `magic_number`          | `int64`                     | Expert Advisor magic number değeri değeri                 |
| `identifier`            | `int64`                     | Pozisyon tanımlayıcısı                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Pozisyonun açılma nedeni              |
| `symbol`                | `string`                    | İşlem yapılan sembol                              |
| `comment`               | `string`                    | Pozisyon yorumu                            |
| `external_id`           | `string`                    | Aracı kurum tarafındaki harici ID                     |
| `position_commission`   | `double`                    | Pozisyon komisyonu                 |
| `account_login`         | `int64`                     | Hesap giriş numarası (owner)                       |
| `open_time_utc`         | `Timestamp`                 | Pozisyonun açılış zamanı (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | Son güncelleme zamanı (UTC)                      |

---

## 🧱 İlgili enum değerleri (proto tanımından)

> **Not:** Python kodunda `account_helper_pb2` modülündeki enum’u kullanabilirsiniz. Bu metot toplam **40 sabit içeren 7 enum** kullanır.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Açılış zamanına göre sırala (önce en eski) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Açılış zamanına göre sırala (önce en yeni) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ticket numarasına göre sırala (artan) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ticket numarasına göre sırala (azalan) |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piyasadan BUY emri (long pozisyon) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piyasadan SELL emri (short pozisyon) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Bekleyen Buy Limit emri |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Bekleyen Sell Limit emri |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Bekleyen Buy Stop emri |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Bekleyen Sell Stop emri |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit emri |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit emri |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Karşıt pozisyonla kapatma emri |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Emir türünü kontrol et
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit emri: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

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

# Emir durumunu kontrol et
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Emir {order.ticket} etkin")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Tamamını gerçekleştir veya iptal et (Fill or Kill) - fill completely or cancel |
| `BMT5_ORDER_FILLING_IOC` | 1 | Hemen gerçekleştir veya iptal et (Immediate or Cancel) - fill kullanılabilir volume |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Kalan miktarı emir defterine geri gönder (Kalan miktarı emir defterine geri gönder (Return)) |
| `BMT5_ORDER_FILLING_BOC` | 3 | Emri emir defterine ekle veya iptal et (Book or Cancel) - emri emir defterine ekler |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Doldurma türünü kontrol et
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Emir {order.ticket} Fill-or-Kill kullanıyor")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | İptal edilene kadar geçerli |
| `BMT5_ORDER_TIME_DAY` | 1 | Gün sonuna kadar geçerli |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Belirtilen zamana kadar geçerli |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Belirtilen günün sonuna kadar geçerli |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Zaman türünü kontrol et
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Emir {order.ticket} GTC geçerlilik süresine sahip")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Alış pozisyonu (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Satış pozisyonu (short) |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Pozisyon türünü kontrol et
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long pozisyon: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` alanı için)

`mt5-term-api-account-helper.proto` dosyasında tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Müşteri tarafından manuel açılan pozisyon |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Mobil uygulama üzerinden açılan pozisyon |
| `BMT5_POSITION_REASON_WEB` | 2 | Web platformu üzerinden açılan pozisyon |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor tarafından açılan pozisyon |
| `ORDER_REASON_SL` | 4 | Stop Loss ile kapatılan pozisyon |
| `ORDER_REASON_TP` | 5 | Take Profit ile kapatılan pozisyon |
| `ORDER_REASON_SO` | 6 | Stop Out ile kapatılan pozisyon |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Pozisyon nedenini kontrol et
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} EA tarafından açıldı")
```

---

## 🧩 Notlar ve İpuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotları, geçici gRPC hatalarına karşı `execute_with_reconnect` üzerinden otomatik yeniden bağlanma koruması sağlar.
* **Varsayılan timeout:** `deadline` değeri `None` ise metot süresiz bekler (veya sunucu zaman aşımına uğrayana kadar).
* **İki ayrı liste:** Emirler ve pozisyonlar ayrı listeler olarak döndürülür; her iki listeyi de kontrol edin.
* **Bağlantı gereklidir:** Bu metodu kullanmadan önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Tüm ayrıntılar:** Bu metot emir ve pozisyon bilgilerinin tamamını döndürür; daha az veri için `opened_orders_tickets()` kullanın.
* **Eşzamanlı kullanım:** Tüm async metotlar birden fazla asyncio task’i tarafından eşzamanlı olarak güvenle çağrılabilir.
* **UUID yönetimi:** Belirtilmezse terminal örneğinin UUID değeri sunucu tarafından otomatik oluşturulur. Açıkça kontrol etmek için (ör. streaming senaryolarında) şu değeri iletin: `id_=uuid4()` yapıcıya.

---

## 🔗 Kullanım Örnekleri

### 1) Açık emir ve pozisyonların tümünü alma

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Bekleyen emirler: {len(data.opened_orders)}")
        print(f"Açık pozisyonlar: {len(data.position_infos)}")

        # Pozisyonları göster
        for pos in data.position_infos:
            print(f"Pozisyon #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Emirleri göster
        for order in data.opened_orders:
            print(f"Emir #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Emir ve pozisyon sayılarını ayrı ayrı alma

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Açık emir ve pozisyonların özetini al"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Bekleyen emirler: {summary['orders_count']}")
    print(f"[OK] Açık pozisyonlar: {summary['positions_count']}")
    print(f"[OK] Toplam: {summary['total_count']}")

    return summary

# Kullanım:
summary = await get_opened_summary(account)
```

### 3) Toplam gerçekleşmemiş P/L değerini hesaplama

```python
async def get_total_profit(account: MT5Account) -> float:
    """Tüm pozisyonların toplam değişken kâr/zararını hesapla"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Toplam gerçekleşmemiş P/L: ${total_profit:+.2f}")
    return total_profit

# Kullanım:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Hesap zararda: ${profit:.2f}")
```

### 4) Sembole göre pozisyon bulma

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Belirli bir semboldeki tüm açık pozisyonları alın"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {symbol} için {len(positions)} pozisyon bulundu")
    return positions

# Kullanım:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lot, P/L: ${pos.profit:.2f}")
```

### 5) Pozisyonları ayrıntılarıyla görüntüleme

```python
async def display_positions(account: MT5Account):
    """Tüm pozisyonları biçimlendirilmiş şekilde görüntüleyin"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Açık pozisyon yok")
        return

    print(f"\n{'='*80}")
    print(f"AÇIK POZİSYONLAR ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Sembol':<10} {'İşlem hacmi':<8} {'Fiyat':<10} {'Güncel':<10} {'Kâr':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOPLAM:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Kullanım:
await display_positions(account)
```

### 6) Yeni emir ve pozisyonları izleme

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Emir ve pozisyonlardaki değişiklikleri izle"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Mevcut tüm ticket numaralarını topla
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Yeni öğeleri tespit et
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Yeni {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Kapatıldı {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_opened(account, interval=5.0)
```

### 7) Pozisyonları kâra göre sıralama

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """En kötü performansa sahip pozisyonları al"""
    data = await account.opened_orders()

    # Kâra göre sırala (en düşük kârlıdan başlayarak)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nEn kötü performansa sahip {limit} pozisyon:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Kullanım:
worst = await get_worst_positions(account, limit=5)
```

### 8) Sembolde açık pozisyon olup olmadığını kontrol etme

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Sembolde açık pozisyon olup olmadığını kontrol et"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol} için pozisyon bulundu")
    else:
        print(f"[INFO] {symbol} için pozisyon yok")

    return has_pos

# Kullanım:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Daha açılabilir pozisyon sayısı: new EURUSD position")
```

---

## Yaygın Kullanım Kalıpları

### Hızlı pozisyon sorgulama

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Ticket numarasına göre belirli bir pozisyonu bulun"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Sembole göre riski hesaplama

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Her sembol için toplam işlem hacmini hesaplayın"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Ayrıca Bakınız

* [positions_total](./positions_total.md) - Yalnızca sayıyı getir (daha hızlı)
* [opened_orders_tickets](./opened_orders_tickets.md) - Yalnızca ticket numaralarını al
* [positions_history](./positions_history.md) - Geçmişte kapanan pozisyonları getir
* [order_history](./order_history.md) - Geçmiş emirleri getir
