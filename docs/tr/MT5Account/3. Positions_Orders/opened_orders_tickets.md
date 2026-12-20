# Açık emir ve pozisyonların ticket numaralarını alma

> **İstek:** açık emir ve pozisyonların ticket numaraları (tüm ayrıntıları almaya göre daha hafif bir seçenek).

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.opened_orders_tickets(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `OpenedOrdersTickets` (şu dosyada tanımlıdır: `mt5-term-api-account-helper.proto`)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Açık emir ve pozisyonların tüm ayrıntılarını almadan yalnızca ticket numaralarını getirir.
* **Neden gerekli?** Hangi emir ve pozisyonların mevcut olduğunu hızlıca kontrol etmeyi sağlar. `opened_orders()` metoduna göre daha verimlidir.
* **Ne zaman kullanılmalı?** Yalnızca ticket numaralarına ihtiyacınız varsa bu metodu; tüm ayrıntılara ihtiyacınız varsa `opened_orders()` metodunu kullanın.

---

## 🎯 Amaç

Yalnızca ticket numaralarını almak için kullanın:

* Hangi emir ve pozisyonların açık olduğunu kontrol edin
* Daha sonraki sorgular için ticket numaralarını izleyin
* Yeni ve kapanan emirleri verimli biçimde izleyin
* Tam `opened_orders()` çağrısına göre daha küçük veri yükü
* Tüm ayrıntıları almadan önce hızlı bir varlık kontrolü yapın

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [opened_orders_tickets - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metot imzası

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**İstek mesajı:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Reply mesajı:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Girdi

| Parametre     | Tür                    | Açıklama                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (isteğe bağlı)   | gRPC çağrısı için deadline (UTC tarih ve saati)              |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı) | İşlemi iptal etmek için event                    |

**Ek parametre yok** - bu metot yalnızca ticket numaralarını döndürür.

**Deadline seçenekleri:**

```python
from datetime import datetime, timedelta, timezone

# Deadline ile
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Deadline olmadan
data = await account.opened_orders_tickets()
```

---

## ⬆️ Çıktı - `OpenedOrdersTicketsData`

| Alan                       | Tür                | Python Tür    | Açıklama                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Bekleyen emir ticket numaralarının listesi                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Açık pozisyon ticket numaralarının listesi                 |

**Dönüş değeri:** Metot `OpenedOrdersTicketsData` nesnesini döndürür; her iki listeye de nesne alanlarından erişilebilir.

---

## 🧱 İlgili enum değerleri (proto tanımından)

Bu metot enum kullanmaz.

---

## 🧩 Notlar ve İpuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` metotları geçici gRPC hatalarına karşı yerleşik korumaya sahiptir.
* **Hafif veri:** Yalnızca ticket numaraları döndürülür; veri yükü `opened_orders()` çağrısına göre çok daha küçüktür.
* **İki ayrı liste:** Emir ticket’ları ve pozisyon ticket’ları ayrı listelerde döndürülür.
* **Bağlantı gereklidir:** Önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Eşzamanlı kullanım:** Birden fazla asyncio task’i tarafından eşzamanlı olarak güvenle çağrılabilir.
* **UUID yönetimi:** Belirtilmezse terminal örneğinin UUID değeri sunucu tarafından otomatik oluşturulur. Açıkça kontrol etmek için (ör. streaming senaryolarında) şu değeri iletin: `id_=uuid4()` yapıcıya.

---

## 🔗 Kullanım Örnekleri

### 1) Tüm ticket numaralarını alma

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Emir ticket’ları: {data.opened_orders_tickets}")
        print(f"Pozisyon ticket numarasıs: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ticket’ın var olup olmadığını kontrol etme

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Ticket numarası’nin açık emir veya pozisyonlarda bulunup bulunmadığını kontrol et"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} bulundu")
    else:
        print(f"[INFO] Ticket #{ticket} bulunamadı")

    return exists

# Kullanım:
if await ticket_exists(account, 123456):
    print("Emir/pozisyon hâlâ açık")
```

### 3) Ticket değişikliklerini izleme

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in ticket numaraları"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Yeni ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Kapatılan ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Kullanım:
# await monitor_tickets(account, interval=5.0)
```

### 4) Tüm ticket’ları bir arada alma

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Tüm emir ve pozisyon ticket numaralarını birlikte alın"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Toplam ticket sayısı: {len(all_tickets)}")
    return all_tickets

# Kullanım:
tickets = await get_all_tickets(account)
print(f"Tüm ticket numaraları: {tickets}")
```

### 5) Önceki anlık görüntüyle karşılaştırma

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Mevcut ticket numaralarını önceki anlık görüntüyle karşılaştırın"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Yeni emirler: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Kapatılan emirler: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Yeni pozisyonlar: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Kapanan pozisyonlar: {result['closed_positions']}")

    return result

# Kullanım:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Yaygın Kullanım Kalıpları

### Hızlı adet kontrolü

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Emir ve pozisyon sayısını alın"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Ticket kümeleriyle işlemler

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Kolay karşılaştırma için ticket numaralarını kümeler hâlinde al"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Ayrıca Bakınız

* [opened_orders](./opened_orders.md) - Emir ve pozisyonların tüm ayrıntılarını al
* [positions_total](./positions_total.md) - Yalnızca sayıyı alın (daha da hafiftir)
* [positions_history](./positions_history.md) - Geçmişte kapanan pozisyonları getir
