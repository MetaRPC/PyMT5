# Kapanmış pozisyon geçmişini alma

> **İstek:** belirtilen zaman aralığındaki kapanmış pozisyonlar; sıralama ve sayfalama desteğiyle.

**API bilgileri:**

* **Düşük seviyeli API:** `MT5Account.positions_history(...)` (şu dosyada tanımlıdır: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC servisi:** `mt5_term_api.AccountHelper`
* **Proto tanımı:** `PositionsHistory` (şu dosyada tanımlıdır: `mt5-term-api-account-helper.proto`)
* **Bu metottaki enum değerleri:** 2 enum; toplam 13 sabit (1 girdi, 1 çıktı)

### RPC

* **Servis:** `mt5_term_api.AccountHelper`
* **Metot:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Düşük seviyeli istemci (oluşturulan):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Kısaca

* **Nedir?** Açılış zamanına göre filtrelenmiş kapanmış pozisyon geçmişini getirir.
* **Neden gerekli?** Kapanan pozisyonların işlem performansını analiz et ve istatistiklerini hesapla.
* **Ne zaman kullanılmalı?** Kapanmış pozisyonları sorgulamak için bu metodu, emir ve işlem geçmişi için `order_history()` metodunu kullanın.

---

## 🎯 Amaç

Kapanmış pozisyon geçmişini almak için kullanın:

* Belirtilen tarih aralığındaki kapanmış pozisyonları alın
* Pozisyon performansını analiz edin
* Pozisyon bazında kâr/zararı hesaplayın
* Kapanmış işlemleri inceleyin
* Açılış zamanına göre filtreleyin
* Büyük veri kümeleri için sayfalama desteği

---

## 📚 Kılavuz

Satır satır açıklama ve örnekler için şu kılavuza bakın:
**-> [positions_history - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metot imzası

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**İstek mesajı:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Reply mesajı:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Girdi

| Parametre       | Tür                                        | Açıklama                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, zorunlu) | Pozisyonların sıralama biçimi                 |
| `open_from`     | `datetime` (isteğe bağlı)                       | Açılış zamanı filtresinin başlangıcı (UTC)                      |
| `open_to`       | `datetime` (isteğe bağlı)                       | Açılış zamanı filtresinin bitişi (UTC)                        |
| `page`          | `int` (isteğe bağlı)                            | Sayfalama için sayfa numarası (varsayılan: 0)               |
| `size`          | `int` (isteğe bağlı)                            | Sayfa başına öğe sayısı (varsayılan 0 = tümü)                     |
| `deadline`      | `datetime` (isteğe bağlı)                       | gRPC çağrısı için deadline (UTC tarih ve saati)            |
| `cancellation_event` | `asyncio.Event` (isteğe bağlı)             | İşlemi iptal etmek için event                        |

**Kullanım:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Son 7 günde açılan pozisyonları alma
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Çıktı - `PositionsHistoryData`

| Alan               | Tür                           | Python Tür                  | Açıklama                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Geçmiş pozisyon kayıtlarının listesi      |
| `total_count`       | `int32`                        | `int`                        | Tüm sayfalarda eşleşen pozisyonların toplamı |
| `next_page_token`   | `string`                       | `str`                        | Sonraki sayfanın imleci (son sayfadaysa boş) |

**Her PositionHistoryInfo şunları içerir:**

| Alan              | Tür               | Açıklama                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Sonuç kümesindeki indeks                              |
| `position_ticket`  | `uint64`           | Pozisyonun ticket numarası                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Emir türü (BUY, SELL, etc.)          |
| `open_time`        | `Timestamp`        | Pozisyonun açılış zamanı (sunucu saati)                     |
| `open_time_utc`    | `Timestamp`        | Pozisyonun açılış zamanı (UTC)                             |
| `close_time`       | `Timestamp`        | Pozisyonun kapanış zamanı (sunucu saati)                    |
| `close_time_utc`   | `Timestamp`        | Pozisyonun kapanış zamanı (UTC)                            |
| `volume`           | `double`           | Pozisyon hacmi (lot)                              |
| `open_price`       | `double`           | Açılış fiyatı                                           |
| `close_price`      | `double`           | Kapanış fiyatı                                          |
| `stop_loss`        | `double`           | Stop loss seviyesi                                      |
| `take_profit`      | `double`           | Take profit seviyesi                                    |
| `market_value`     | `double`           | Piyasa değeri                                         |
| `commission`       | `double`           | Komisyon charged                                   |
| `fee`              | `double`           | Ek ücrets                                      |
| `profit`           | `double`           | Pozisyonun kâr/zararı                                 |
| `swap`             | `double`           | Swap (gecelik taşıma)                                      |
| `comment`          | `string`           | Açıklama                                              |
| `symbol`           | `string`           | Sembol adı                                          |
| `magic`            | `int64`            | Magic number (EA tanımlayıcısı)                         |

---

## 🧱 İlgili enum değerleri (proto tanımından)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` içinde tanımlanmıştır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Açılış zamanına göre artan sıralama |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Açılış zamanına göre azalan sıralama |
| `AH_POSITION_TICKET_ASC` | 2 | Ticket numarasına göre artan sıralama |
| `AH_POSITION_TICKET_DESC` | 3 | Ticket numarasına göre azalan sıralama |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto` içinde tanımlanmıştır. `PositionHistoryInfo` içinde emir türünü belirtmek için kullanılır.

| Sabit | Değer | Açıklama |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Piyasa alış emri |
| `AH_ORDER_TYPE_SELL` | 1 | Piyasa satış emri |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Bekleyen Buy Limit emri |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Bekleyen Sell Limit emri |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Bekleyen Buy Stop emri |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Bekleyen Sell Stop emri |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Bekleyen Buy Stop Limit emri |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Bekleyen Sell Stop Limit emri |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Karşı pozisyonla kapatma |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy pozisyonlarını filtrele
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy pozisyonu: {pos.position_ticket}")
```

---

## 🧩 Notlar ve İpuçları

* **Açılış zamanına göre filtreleyin:** `open_from` ve `open_to`, pozisyonları kapanış zamanına göre değil açılış zamanına göre filtreler.
* **Sayfalama:** Büyük veri kümelerinde `page` ve `size` kullanın. Tüm sonuçları almak için `size=0` ayarlayın.
* **Otomatik yeniden bağlanma:** Built-in protection against transient gRPC errors.
* **Bağlantı gereklidir:** Önce `connect_by_host_port()` veya `connect_by_server_name()` çağrılmalıdır.
* **Eşzamanlı kullanım:** Birden fazla asyncio task’i tarafından eşzamanlı olarak güvenle çağrılabilir.
* **UUID yönetimi:** Belirtilmezse terminal örneğinin UUID değeri sunucu tarafından otomatik oluşturulur. Açıkça kontrol etmek için (ör. streaming senaryolarında) şu değeri iletin: `id_=uuid4()` yapıcıya.

---

## 🔗 Kullanım Örnekleri

### 1) Son 30 günde kapanan pozisyonları getirme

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
        # Son 30 gün
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Kapanan pozisyonlar: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kapanan pozisyonlardan elde edilen toplam kârı hesaplama

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Kapanan pozisyonlardan elde edilen toplam kârı hesapla"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Tümünü getir
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Kapanan pozisyon istatistikleri:")
    print(f"  Toplam pozisyon: {len(data.history_positions)}")
    print(f"  Brüt kâr: ${total_profit:+.2f}")
    print(f"  Komisyon: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Net kâr: ${net_profit:+.2f}")

    return net_profit

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Kazanma oranını analiz etme

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze kapanmış pozisyonlar performance"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nPosition Analysis:")
    print(f"  Toplam: {total}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Avg Win: ${avg_win:.2f}")
    print(f"  Ortalama zarar: ${avg_loss:.2f}")
    print(f"  Kâr faktörü: {result['profit_factor']:.2f}")

    return result

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) En iyi ve en kötü performans gösteren pozisyonları alma

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """En iyi ve en kötü performans gösteren pozisyonları alın"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Kâra göre sırala
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBest {limit} positions:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nEn kötü performansa sahip {limit} pozisyon:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Sembole göre pozisyonları getirme

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Get kapanmış pozisyonlar for specific symbol"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} kapanmış pozisyonlar: {len(symbol_positions)}")
    print(f"Toplam kâr: ${total_profit:+.2f}")

    return symbol_positions

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV'ye aktarma

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Kapanan pozisyonları CSV’ye aktar"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Sembol', 'Open Zaman', 'Close Zaman',
            'İşlem hacmi', 'Open Price', 'Close Price',
            'Kâr', 'Komisyon', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} pozisyon {filename} dosyasına aktarıldı")

# Kullanım:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Yaygın Kullanım Kalıpları

### Günlük kârı hesaplama

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Kapanan pozisyonların günlük kârını hesapla"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Sayfalama kullanarak pozisyonları alma

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Sayfalama kullanarak tüm pozisyonları alın"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Ayrıca Bakınız

* [order_history](./order_history.md) - Geçmiş emirleri ve işlemleri alın
* [opened_orders](./opened_orders.md) - Şu anda açık olan pozisyonları alın
* [positions_total](./positions_total.md) - Açık pozisyon sayısını al
