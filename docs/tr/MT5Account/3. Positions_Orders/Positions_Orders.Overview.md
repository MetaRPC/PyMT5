# MT5Account - Pozisyonlar ve Emirler - Genel Bakış

> Açık pozisyonları, bekleyen emirleri ve işlem geçmişini yönetin. Tick değerlerini sorgulayın ve işlem performansını analiz edin.

## 📁 Bu bölümde neler var

* **[positions_total](./positions_total.md)** - açık pozisyonların yalnızca **sayısını** hafif bir yanıtla verir.
* **[opened_orders](./opened_orders.md)** - tüm bekleyen emirler ve açık pozisyonlar hakkında **ayrıntılı bilgi** verir.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - açık emir ve pozisyonların yalnızca **ticket numaralarını** daha küçük bir yanıtla verir.
* **[order_history](./order_history.md)** - belirli bir zaman aralığındaki **geçmiş emir ve işlemleri** sayfalama desteğiyle getirir.
* **[positions_history](./positions_history.md)** - açılış zamanına göre filtrelenmiş **kapanmış pozisyonları** getirir.
* **[tick_value_with_size](./tick_value_with_size.md)** - birden fazla sembol için **tick değerlerini ve sözleşme büyüklüklerini** getirir (P/L hesabında kullanılır).

---

## 📚 Adım adım kılavuzlar

Kodun satır satır açıklandığı ayrıntılı anlatımlar için şu kılavuzlara bakın:

* **[positions_total - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Nasıl çalışır](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Kısaca

* **positions_total** - açık pozisyonların sayısını ayrıntıları almadan hızlıca öğrenir.
* **opened_orders** - tüm bekleyen emir ve açık pozisyonların **eksiksiz anlık görüntüsünü** verir.
* **opened_orders_tickets** - yalnızca **ticket numaralarını** verir (tüm ayrıntılara göre daha verimlidir).
* **order_history** - belirtilen tarih aralığındaki **geçmiş emir ve işlemleri** getirir.
* **positions_history** - kâr/zarar bilgileriyle **kapanmış pozisyonları** getirir.
* **tick_value_with_size** - pip başına kârı hesaplamak için **tick değerlerini** getirir.

> Genel kural: yalnızca **sayı** gerekiyorsa `positions_total()`; **ticket numaraları** gerekiyorsa `opened_orders_tickets()`; **tüm ayrıntılar** gerekiyorsa `opened_orders()`; **geçmiş verileri** gerekiyorsa `order_history()` veya `positions_history()` kullanın.

---

## Hızlı seçim

| İhtiyacınız olan                                          | Kullanılacak metot              | Dönen değer                    | Temel parametreler                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Açık pozisyon sayısı                              | `positions_total`         | PositionsTotalData (sayı) | *(yok)*                            |
| Açık emir ve pozisyonların tüm ayrıntıları                | `opened_orders`           | OpenedOrdersData (listeler)   | Sıralama biçimi (isteğe bağlı)                |
| Açık emir ve pozisyonların yalnızca ticket numaraları                      | `opened_orders_tickets`   | Ticket numarası listeleri        | *(yok)*                            |
| Belirli zaman aralığındaki emir geçmişi                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sıralama biçimi, sayfa     |
| Kapanmış pozisyon geçmişi                          | `positions_history`       | PositionsHistoryData       | sort_type, açılış zaman aralığı, sayfa    |
| Tick değerleri ve sözleşme büyüklükleri                       | `tick_value_with_size`    | TickValueWithSizeData      | Sembol adlarının listesi                |

---

## ℹ️ İlgili bağlantılar ve dikkat edilmesi gerekenler

* **positions_total** - açık pozisyon olup olmadığını en hızlı şekilde yalnızca sayısını alarak kontrol eder.
* **opened_orders ve opened_orders_tickets** - yalnızca kimlik bilgilerine ihtiyacınız varsa daha küçük yanıt döndüren ticket sürümünü kullanın.
* **order_history ve positions_history** - order_history emirleri ve işlemleri, positions_history ise kapanmış pozisyonları getirir.
* **Sayfalama** - order_history ve positions_history büyük veri kümelerinde sayfalamayı destekler (sayfa ve öğe sayısı parametrelerini kullanın).
* **Zaman filtreleri** - order_history kapanış zamanını, positions_history ise açılış zamanını kullanır.
* **Tick değeri** - pip/tick başına P/L hesabı için gereklidir; pip hareketi ve lot büyüklüğüyle çarpın.
* **Sözleşme büyüklüğü** - majör forex çiftlerinde genellikle 100.000, metallerde 100’dür (sembole göre değişir).

---

## 🟢 Kısa örnekler

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Açık pozisyon sayısını al
data = await account.positions_total()
print(f"Açık pozisyonlar: {data.total_positions}")
```

```python
# Tüm açık emir ve pozisyonları al
data = await account.opened_orders()

print(f"Bekleyen emirler: {len(data.opened_orders)}")
print(f"Açık pozisyonlar: {len(data.position_infos)}")

# Pozisyonları göster
for pos in data.position_infos:
    print(f"Pozisyon #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Get just ticket numaraları (lightweight)
data = await account.opened_orders_tickets()

print(f"Emir ticket’ları: {data.opened_orders_tickets}")
print(f"Pozisyon ticket numarasıs: {data.opened_position_tickets}")
```

```python
# Son 7 günün emir geçmişini al
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Toplam emir: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"İşlem: ${item.history_deal.profit:.2f}")
```

```python
# Son 30 günde kapanan pozisyonları getir
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Kapanan pozisyonlar: {len(data.history_positions)}")
print(f"Toplam kâr: ${total_profit:+.2f}")
```

```python
# Tick değerini als for semboller
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"Contract Size={info.TradeContractSize:.0f}")
```

```python
# Yeni pozisyon açılıp açılamayacağını kontrol et (pozisyon sınırı)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Pozisyon sınırına ulaşıldı!")
else:
    print(f"[OK] Açılabilir: {max_positions - data.total_positions} pozisyon")
```

```python
# Toplam değişken P/L değerini hesapla
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Toplam gerçekleşmemiş P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Hesap düşüşte")
```

```python
# Yeni pozisyonları izle
async def monitor_positions(interval: float = 5.0):
    """Pozisyonlardaki değişiklikleri izleyin"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Yeni pozisyon: #{ticket}")
        for ticket in closed:
            print(f"[-] Closed position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# İşlem performansını analiz et
async def analyze_performance(days: int = 30):
    """Son N gündeki işlem performansını analiz edin"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nPerformance (last {days} days):")
    print(f"  Total işlem: {total}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Net kâr: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Pozisyon büyüklüğünü belirlemek için pip başına kârı hesapla
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Riske göre pozisyon büyüklüğünü hesaplayın"""
    # Tick değerini al
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Sembol {symbol} bulunamadı")

    info = data.symbol_tick_size_infos[0]

    # 1 lot varsayımıyla
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # Lot büyüklüğünü hesapla
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Position sizing for {symbol}:")
    print(f"  Risk: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot büyüklüğü: {lots:.2f}")

    return lots

# Kullanım:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Ayrıca Bakınız

* **Hesap bilgileri:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - Hesap bakiyesini, özkaynağını ve kaldıraç oranını alın
* **Sembol bilgileri:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - Sembol fiyatlarını ve parametrelerini alın
* **İşlem operasyonları:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - place ve manage trades
