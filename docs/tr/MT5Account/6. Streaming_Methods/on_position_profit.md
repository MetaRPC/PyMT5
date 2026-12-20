# Pozisyonların kâr/zarar bilgilerini gerçek zamanlı akışla alma

> **Request:** Açık pozisyonların kâr/zarar güncellemelerine gerçek zamanlı olarak abone olun.

**API bilgileri:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py` dosyasında tanımlıdır)
* **gRPC servisi:** `mt5_term_api.SubscriptionService`
* **Proto tanımı:** `OnPositionProfit` (`mt5-term-api-subscriptions.proto` dosyasında tanımlıdır)

### RPC

* **Servis:** `mt5_term_api.SubscriptionService`
* **Metot:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Düşük seviyeli istemci (oluşturulan):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Kısa özet

* **Nedir?** Pozisyonların kâr/zarar bilgilerini düzenli olarak ileten bir akıştır.
* **Ne işe yarar?** P/L değerlerini izlemenizi, stop-loss mantığı uygulamanızı ve hesap performansını takip etmenizi sağlar.
* **Düzenli güncellemeler.** Güncellemeler belirlenen aralıklarla (ör. her 500 ms’de bir) gönderilir.

---

## 🎯 Amaç

Şu amaçlarla kullanabilirsiniz:

* Açık pozisyonların kâr/zararını gerçek zamanlı izleyin
* Dinamik stop-loss ve take-profit mantığı uygulayın
* Hesap performansını gerçek zamanlı takip edin
* Kâr/zarar uyarıları ayarlayın
* Gerçek zamanlı P/L panoları oluşturun
* Pozisyon değişikliklerini anında tespit edin

---

## 📚 Kılavuz

Satır satır açıklamalar ve örnekler için şu sayfaya bakın:
**[OnPositionProfit - nasıl çalışır](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Açık pozisyonların kâr güncellemelerine gerçek zamanlı olarak abone olur.

        Üretilen veri:
            OnPositionProfitData: Kâr güncelleme verisi.
        """
```

**Request message:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Milisaniye cinsinden polling aralığı
  bool ignore_empty_data = 2;           // Değişiklik içermeyen mesaj’leri atla (varsayılan: true)
}
```

---

## 🔽 Girdi

| Parametre            | Tür                           | Açıklama                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Sunucuyu sorgulama aralığı (milisaniye)         |
| `ignore_empty`       | `bool`                         | Değişiklik olmayan iletileri atla (varsayılan: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Akışı iptal etmek için kullanılacak olay (isteğe bağlı)          |

---

## ⬆️ Çıktı - Async Generator

`OnPositionProfitData` nesneleri üreten bir async generator döndürür.

**OnPositionProfitData alanları:**

| Alan                         | Tür                                   | Açıklama                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Güncelleme türü                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Yeni açılan pozisyonlar               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Kârı değişen pozisyonlar        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Kapatılmış pozisyonlar                     |
| `account_info`                | `OnEventAccountInfo`                   | Güncel hesap bilgileri          |
| `terminal_instance_guid_id`   | `str`                                  | Terminal örneğinin tanımlayıcısı         |

**OnPositionProfitPositionInfo alanları:**

| Alan             | Tür     | Açıklama                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Listedeki pozisyon indeksi               |
| `ticket`          | `uint64` | Pozisyon ticket numarası                   |
| `profit`          | `double` | Güncel kâr/zarar                      |
| `position_symbol` | `string` | İşlem sembolü                           |

**OnEventAccountInfo alanları:**

| Alan             | Tür     | Açıklama                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Hesap bakiyesi                          |
| `equity`          | `double` | Hesap özkaynağı                           |
| `profit`          | `double` | Toplam kâr                             |
| `margin`          | `double` | Kullanılan teminat                              |
| `margin_free`     | `double` | Serbest teminat                              |

**Pozisyon türü enum’u (SUB_ENUM_POSITION_TYPE):**

| Ad                      | Değer | Açıklama                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Alış pozisyonu (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Satış pozisyonu (short)                |

**Kullanım:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Enum değerlerine eriş
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Notlar ve ipuçları

* **Otomatik yeniden bağlanma:** Tüm `MT5Account` streaming metotları, geçici gRPC hatalarına karşı korumalıdır ve `execute_stream_with_reconnect` aracılığıyla otomatik olarak yeniden bağlanır.
* **Async generator:** Metot bir async generator döndürür; verileri almak için `async for` kullanın.
* **Sorgulama aralığı:** Aralığı ihtiyacınıza göre seçin. Kısa aralıklar daha sık güncelleme sağlar ancak yükü artırır.
* **Boş güncellemeleri atlama:** Hiçbir şey değişmediğinde güncellemeleri atlamak için `ignore_empty=True` ayarlayın (önerilir).
* **Üç liste:** Her güncelleme `new_positions`, `updated_positions` ve `deleted_positions` listelerini içerir.
* **Hesap bilgileri:** Her güncelleme mevcut hesap bakiyesi, özkaynağı ve marjin bilgilerini içerir.
* **Resource yönetimi:** resource'ları serbest bırakmak için işiniz bittiğinde stream’leri mutlaka iptal edin.

---

## 🔗 Kullanım örnekleri

### 1) Tüm pozisyonların P/L değerlerini izleme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Her 500 ms’de sorgula; boş güncellemeleri atla
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Yeni pozisyonlar
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Pozisyon #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # Kârı değişen pozisyonları güncelle
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Pozisyon #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # Kapanan pozisyonlar
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Pozisyon #{pos.ticket} ({pos.position_symbol}): "
                          f"Son P/L={pos.profit:.2f}")

            # Hesap özeti
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Bakiye={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Akış durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Gerçek zamanlı toplam P/L panosu

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Tüm pozisyonları takip et
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Yeni pozisyonları ekle
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Mevcut pozisyonları güncelle
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Kapanan pozisyonları kaldır
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Toplam P/L değerini hesapla
            total_profit = sum(profit for _, profit in positions.values())

            # Kontrol panelini göster
            print("\033[2J\033[H")  # Ekranı temizle
            print("=" * 60)
            print(f"GERÇEK ZAMANLI P/L PANOSU")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Bakiye:  ${acc.balance:,.2f}")
                print(f"Özkaynak:   ${acc.equity:,.2f}")
                print(f"Teminat:   ${acc.margin:,.2f}")
                print(f"Serbest:     ${acc.free_margin:,.2f}")
                print(f"Kâr:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nAçık pozisyonlar: {len(positions)}")
            print(f"Toplam P/L: ${total_profit:,.2f}\n")

            # Pozisyonları tek tek göster
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nPano durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Kâr hedefine ulaşınca otomatik stop-loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Güncellenen pozisyonlarda kâr hedefine ulaşılıp ulaşılmadığını kontrol et
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Kâr hedefine ulaşıldı: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Pozisyonu kapat
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Tümünü kapat
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCESS] Pozisyon #{pos.ticket} kapandı")
                    else:
                        print(f"[FAILED] Kapatılamadı: #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nOtomatik TP durduruluyor...")

    finally:
        await account.channel.close()

# Kârı 100 $’a ulaşan pozisyonları kapat
asyncio.run(auto_take_profit(100.0))
```

### 4) Zarar sınırı koruması

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Aşırı zararları kontrol et
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Zarar sınırı aşıldı: #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Acil durumda pozisyonu kapat
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Acil durumlarda daha yüksek kaymaya izin ver
                        comment="Acil durum stopu"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Pozisyon #{pos.ticket} kapandı")
                    else:
                        print(f"[FAILED] Kapatılamadı: {result.error.description}")

    except KeyboardInterrupt:
        print("\nZarar koruması durduruluyor...")

    finally:
        await account.channel.close()

# Zararı 50 $’ı aşan pozisyonları kapat
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P/L istatistiklerini izleme

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Yeni pozisyonları ekle
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # İstatistikleri güncelle
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Silinen pozisyonları işaretle
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # İstatistikleri yazdır
        print("\n" + "=" * 70)
        print("P/L İSTATİSTİK RAPORU")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPozisyon #{ticket} ({s['symbol']}) - {status}")
            print(f"  Maksimum kâr:    ${s['max_profit']:>10,.2f}")
            print(f"  Maksimum zarar:      ${s['max_loss']:>10,.2f}")
            print(f"  Güncelleme sayısı:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Son P/L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Güncel P/L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# İstatistikleri 5 dakika boyunca takip et
asyncio.run(track_pnl_stats(300))
```

### 6) Toplam hesap kârı uyarısı

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Hedefe ulaşılıp ulaşılmadığını kontrol et
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Toplam hesap kârı: ${total_profit:.2f}")
                    print(f"Bakiye: ${update.account_info.balance:.2f}")
                    print(f"Özkaynak: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # İlerlemeyi göster
                progress = (total_profit / target) * 100
                print(f"\rKâr: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nUyarı durduruluyor...")

    finally:
        await account.channel.close()

# Toplam kâr 500 $’a ulaştığında uyarı ver
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Ayrıca bakınız

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pozisyon ayrıntılarının tamamını alın (anlık görüntü)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Pozisyonu kapats
* [OnSymbolTick](./on_symbol_tick.md) - Fiyat güncellemelerini akışla alın
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hesap bilgilerini alın (anlık görüntü)
