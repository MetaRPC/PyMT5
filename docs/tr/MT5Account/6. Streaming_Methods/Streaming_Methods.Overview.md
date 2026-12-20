# MT5Account - Streaming metotları - Genel bakış

> Gerçek zamanlı akışlar: tick verileri, işlemler, kâr güncellemeleri ve işlem hareketi günlüğü. Gerçek zamanlı abonelikler için uygun API’yi bu sayfadan seçin.

## 📁 Bu bölümde neler var

### Gerçek zamanlı fiyat güncellemeleri

* **[on_symbol_tick](./on_symbol_tick.md)** - semboller için gerçek zamanlı tick akışı.

### İşlem olayları

* **[on_trade](./on_trade.md)** - pozisyon ve emir değişiklikleri (açılma, kapanma, değiştirilme).
* **[on_trade_transaction](./on_trade_transaction.md)** - ayrıntılı işlem hareketi günlüğü (eksiksiz denetim kaydı).

### Pozisyon izleme

* **[on_position_profit](./on_position_profit.md)** - düzenli kâr/zarar güncellemeleri.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - düzenli ticket listeleri (hafif veri).

---

## 📚 Adım adım kılavuzlar

**Not:** Streaming metotları async generator tabanlı API’lerdir. asyncio kullanım örüntüleri ve olay yönetimi örnekleri için ilgili metot sayfalarına bakın.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Ayrıntılı tick akışı örnekleri
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - İşlem olaylarını izleme örüntüleri
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - İşlem hareketlerini kaydetme örnekleri
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L izleme örüntüleri
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Ticket izleme örnekleri

---

## 🧭 Kısaca

* **on_symbol_tick** -> sembollerin canlı fiyatlarını (Bid, Ask ve hacim güncellemelerini) **aktarır**.
* **on_trade** -> işlem olaylarını (pozisyon açılması, kapanması veya değiştirilmesi) **izler**.
* **on_trade_transaction** -> tüm işlem operasyonlarının **ayrıntılı denetim kaydını** tutar.
* **on_position_profit** -> açık pozisyonların **düzenli P/L güncellemelerini** iletir.
* **on_positions_and_pending_orders_tickets** -> **düzenli ticket listelerini** (hafif izleme) sağlar.

> Genel kural: **canlı fiyatlar** için `on_symbol_tick`; **işlem bildirimleri** için `on_trade`; **ayrıntılı denetim kaydı** için `on_trade_transaction`; **P/L izleme** için `on_position_profit` kullanın.

---

## Hızlı seçim

| İhtiyacınız olan...                              | Kullanılacak API                           | Dönen veri (async stream)           | Temel girdiler                       |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Gerçek zamanlı fiyat tick’leri                   | `on_symbol_tick`                            | OnSymbolTickData                   | Sembol adlarının listesi             |
| İşlem olayı bildirimleri                         | `on_trade`                                  | OnTradeData                        | *(yok)*                              |
| Ayrıntılı işlem hareketi denetim günlüğü          | `on_trade_transaction`                      | OnTradeTransactionData             | *(yok)*                              |
| Gerçek zamanlı kâr/zarar güncellemeleri           | `on_position_profit`                        | OnPositionProfitData               | Aralık (ms), ignore_empty bayrağı   |
| Ticket listelerindeki gerçek zamanlı değişiklikler| `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Aralık (ms)                   |

---

## ℹ️ İlgili bağlantılar ve önemli noktalar

* **Streaming = async generator’lar** - Metotlar async generator döndürür; verileri almak için `async for` kullanın.
* **İptal** - Akışları kontrollü biçimde durdurmak için `asyncio.Event` kullanıp `event.set()` çağrısını yapın.
* **Async generator’lar (`await` değil)** - Streaming metotları async generator döndürür; doğrudan `await` ile çağrılmaz, `async for` ile tüketilir.
* **on_symbol_tick** - Yüksek sıklıklıdır ve saniyede çok sayıda güncelleme üretebilir.
* **on_trade** - Her işlem olayında (açma, kapama, değiştirme, silme) tetiklenir.
* **on_trade_transaction** - En ayrıntılı akıştır; tüm hareket türlerini ve state bilgilerini içerir.
* **on_position_profit** - Belirlenen aralıklarla düzenli güncellemeler gönderir (ör. her 500 ms’de bir).
* **Resource yönetimi** - Bağlantıları kapatıp resource'ları serbest bırakmak için işiniz bittiğinde akışları mutlaka iptal edin.
* **Error-handling** - Error’lar exception olarak yükseltilir; bunları ele almak için try/except kullanın.
* **Otomatik yeniden bağlanma** - Tüm akışlar `execute_stream_with_reconnect` aracılığıyla otomatik yeniden bağlanmayı destekler.

---

## 🟢 Kısa kod örnekleri

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD tick verilerini canlı akışla al
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Durduruluyor...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# İşlem olaylarını izle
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

            if event.new_positions:
                print(f"Yeni pozisyonlar: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Kapanan pozisyonlar: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Pozisyon kâr/zararını izle
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Pozisyon ticket bilgilerini izle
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Açık pozisyonlar: {len(update.position_tickets)}")
            print(f"Bekleyen emirler: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Ayrıntılı işlem hareketi günlüğü
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"İşlem hareketi: Emir #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# İptal desteğiyle birden fazla akış kullanımı
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Olay alındı")

    try:
        # Birden fazla veri akışını eşzamanlı çalıştır
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # 30 saniye sonra tümünü durdur
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Kontrollü kapatma için iptal olayı kullanımı
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Ctrl+C sinyalini bekleyip iptali başlat"""
        try:
            await asyncio.Event().wait()  # Süresiz bekle
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Klavye kesmesini işlemek için task oluştur
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # İptal desteğiyle akışı başlat
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nAkış kontrollü biçimde durduruluyor...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Ayrıca bakınız

* **Hesap bilgileri:** [account_summary](../1.%20Account_Information/account_summary.md) - güncel hesap durumunu alın
* **Pozisyonlar:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - güncel pozisyonların anlık görüntüsünü alın
* **Symbol bilgileri:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - güncel fiyatın anlık görüntüsünü alın
