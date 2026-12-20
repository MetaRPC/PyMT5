# MT5Account - Streaming Methods - Ikhtisar

> Stream real-time: tick, operasi trading, pembaruan keuntungan, log transaksi. Gunakan halaman ini untuk memilih API yang tepat untuk langganan real-time.

## 📁 Yang ada di sini

### Pembaruan Harga Real-Time

* **[on_symbol_tick](./on_symbol_tick.md)** - stream tick real-time untuk simbol.

### Event Trading

* **[on_trade](./on_trade.md)** - perubahan posisi/order (dibuka, ditutup, dimodifikasi).
* **[on_trade_transaction](./on_trade_transaction.md)** - log transaksi terperinci (jejak audit lengkap).

### Pemantauan Posisi

* **[on_position_profit](./on_position_profit.md)** - pembaruan keuntungan/kerugian berkala.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - daftar ticket berkala (ringan).

---

## 📚 Tutorial langkah demi langkah

**Catatan:** Streaming Methods adalah API berbasis generator async. Periksa halaman masing-masing metode untuk contoh terperinci tentang pola asyncio dan penanganan event.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Contoh streaming tick terperinci
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Pola pemantauan event trading
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Contoh pencatatan transaksi
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Pola pemantauan P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Contoh pelacakan ticket

---

## 🧭 Penjelasan sederhana

* **on_symbol_tick** -> **stream harga langsung** untuk simbol (pembaruan bid, ask, volume).
* **on_trade** -> **pantau event trading** (posisi dibuka/ditutup/dimodifikasi).
* **on_trade_transaction** -> **log audit terperinci** dari semua operasi trading.
* **on_position_profit** -> **pembaruan P/L berkala** untuk posisi terbuka.
* **on_positions_and_pending_orders_tickets** -> **daftar ticket berkala** (pemantauan ringan).

> Aturan praktis: butuh **harga langsung** -> `on_symbol_tick`; butuh **notifikasi trading** -> `on_trade`; butuh **audit terperinci** -> `on_trade_transaction`; butuh **pemantauan P/L** -> `on_position_profit`.

---

## Pemilihan cepat

| Jika Anda membutuhkan...                         | Gunakan                                     | Mengembalikan (stream async)       | Input utama                         |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Tick harga real-time                             | `on_symbol_tick`                            | OnSymbolTickData                   | Daftar nama simbol                  |
| Notifikasi event trading                         | `on_trade`                                  | OnTradeData                        | *(tidak ada)*                       |
| Log audit transaksi terperinci                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(tidak ada)*                       |
| Pembaruan keuntungan/kerugian real-time          | `on_position_profit`                        | OnPositionProfitData               | Interval (ms), flag ignore_empty    |
| Perubahan daftar ticket real-time                | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interval (ms)                   |

---

## ℹ️ Referensi silang & hal penting

* **Streaming = generator async** - Metode mengembalikan generator async, gunakan `async for` untuk mengonsumsi data.
* **Pembatalan** - Gunakan `asyncio.Event` dan panggil `event.set()` untuk menghentikan stream dengan baik.
* **Generator async (bukan `await`)** - Streaming Methods mengembalikan generator async dan dikonsumsi dengan `async for`, bukan dipanggil dengan `await` biasa.
* **on_symbol_tick** - Frekuensi tinggi, dapat menghasilkan banyak pembaruan per detik.
* **on_trade** - Dipicu pada setiap event trading (buka, tutup, modifikasi, hapus).
* **on_trade_transaction** - Paling terperinci, mencakup semua tipe dan status transaksi.
* **on_position_profit** - Pembaruan berkala pada interval yang ditentukan (mis., setiap 500ms).
* **Manajemen resource** - Selalu batalkan stream saat selesai untuk menutup koneksi dan membebaskan resource.
* **Penanganan error** - Error dimunculkan sebagai exception - bungkus dalam try/except untuk penanganan error.
* **Reconnection otomatis** - Semua stream memiliki reconnection bawaan melalui `execute_stream_with_reconnect`.

---

## 🟢 Cuplikan minimal

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream tick langsung untuk EURUSD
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
        print("Menghentikan...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Pantau event trading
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
                print(f"Posisi baru: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Posisi ditutup: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Pantau keuntungan/kerugian posisi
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
# Pantau ticket posisi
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
            print(f"Posisi terbuka: {len(update.position_tickets)}")
            print(f"Order tertunda: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Log transaksi terperinci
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
            print(f"Transaksi: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Status: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Beberapa stream dengan pembatalan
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
            print(f"[TRADE] Event diterima")

    try:
        # Jalankan beberapa stream secara bersamaan
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Hentikan semua setelah 30 detik
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Menggunakan event pembatalan untuk penghentian yang baik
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
        """Menunggu Ctrl+C dan memicu pembatalan"""
        try:
            await asyncio.Event().wait()  # Menunggu selamanya
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Buat task untuk menangani interupsi keyboard
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream dengan dukungan pembatalan
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nMenghentikan stream dengan baik...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Lihat juga

* **Info akun:** [account_summary](../1.%20Account_Information/account_summary.md) - dapatkan status akun saat ini
* **Posisi:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - dapatkan snapshot posisi saat ini
* **Info simbol:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - dapatkan snapshot harga saat ini
