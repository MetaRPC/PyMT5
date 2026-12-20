# MT5Account - Kaedah Penstriman - Gambaran Keseluruhan

> Strim masa nyata: tick, dagangan, kemaskini keuntungan, log transaksi. Gunakan halaman ini untuk memilih API yang betul bagi langganan masa nyata.

## 📁 Apa yang ada di sini

### Kemaskini Harga Masa Nyata

* **[on_symbol_tick](./on_symbol_tick.md)** - strim tick masa nyata untuk simbol.

### Peristiwa Trading

* **[on_trade](./on_trade.md)** - perubahan posisi/order (dibuka, ditutup, diubah suai).
* **[on_trade_transaction](./on_trade_transaction.md)** - log transaksi terperinci (jejak audit lengkap).

### Pemantauan Posisi

* **[on_position_profit](./on_position_profit.md)** - kemaskini keuntungan/kerugian berkala.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - senarai tiket berkala (ringan).

---

## 📚 Tutorial langkah demi langkah

**Nota:** Kaedah penstriman ialah API berasaskan penjana tak segerak. Semak halaman setiap kaedah untuk contoh terperinci corak asyncio dan pengendalian peristiwa.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Contoh penstriman tick terperinci
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Corak pemantauan peristiwa trading
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Contoh pengelogan transaksi
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Corak pemantauan P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Contoh penjejakan tiket

---

## 🧭 Bahasa mudah

* **on_symbol_tick** -> **strim harga langsung** untuk simbol (kemaskini bid, ask, volume).
* **on_trade** -> **pantau peristiwa trading** (posisi dibuka/ditutup/diubah suai).
* **on_trade_transaction** -> **log audit terperinci** bagi semua operasi trading.
* **on_position_profit** -> **kemaskini P/L berkala** untuk posisi terbuka.
* **on_positions_and_pending_orders_tickets** -> **senarai tiket berkala** (pemantauan ringan).

> Petua umum: perlukan **harga langsung** -> `on_symbol_tick`; perlukan **notifikasi trading** -> `on_trade`; perlukan **audit terperinci** -> `on_trade_transaction`; perlukan **pemantauan P/L** -> `on_position_profit`.

---

## Pilihan pantas

| Jika anda perlukan...                            | Guna                                        | Pulangan (strim tak segerak)       | Input utama                         |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Tick harga masa nyata                            | `on_symbol_tick`                            | OnSymbolTickData                   | Senarai nama simbol                 |
| Notifikasi peristiwa trading                     | `on_trade`                                  | OnTradeData                        | *(tiada)*                           |
| Log audit transaksi terperinci                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(tiada)*                           |
| Kemaskini keuntungan/kerugian masa nyata         | `on_position_profit`                        | OnPositionProfitData               | Selang (ms), bendera ignore_empty   |
| Perubahan senarai tiket masa nyata               | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Selang (ms)                     |

---

## ℹ️ Rujukan silang & perkara penting

* **Penstriman = penjana tak segerak** - Kaedah mengembalikan penjana tak segerak, gunakan `async for` untuk menggunakan data.
* **Pembatalan** - Gunakan `asyncio.Event` dan panggil `event.set()` untuk menghentikan strim dengan teratur.
* **Penjana tak segerak (bukan `await`)** - Kaedah penstriman mengembalikan penjana tak segerak dan digunakan dengan `async for`, bukan dipanggil dengan `await` biasa.
* **on_symbol_tick** - Frekuensi tinggi, boleh menjana banyak kemaskini sesaat.
* **on_trade** - Dicetuskan pada setiap peristiwa trading (buka, tutup, ubah suai, padam).
* **on_trade_transaction** - Paling terperinci, merangkumi semua jenis dan keadaan transaksi.
* **on_position_profit** - Kemaskini berkala pada selang yang ditentukan (cth., setiap 500ms).
* **Pengurusan sumber** - Sentiasa batalkan strim apabila selesai untuk menutup sambungan dan membebaskan sumber.
* **Pengendalian ralat** - Ralat dibangkitkan sebagai exception - balut dalam try/except untuk pengendalian ralat.
* **Penyambungan semula automatik** - Semua strim mempunyai penyambungan semula terbina dalam melalui `execute_stream_with_reconnect`.

---

## 🟢 Coretan minimum

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Strim tick langsung untuk EURUSD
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
# Pantau peristiwa trading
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
                print(f"Posisi baharu: {len(event.new_positions)}")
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
# Pantau tiket posisi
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
            print(f"Pending order: {len(update.pending_order_tickets)}")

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
                  f"Dagangan #{tx.deal_ticket}, Keadaan: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Pelbagai strim dengan pembatalan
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
            print("[TRADE] Peristiwa diterima")

    try:
        # Jalankan beberapa strim secara serentak
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Hentikan semua selepas 30 saat
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Menggunakan peristiwa pembatalan untuk penutupan yang teratur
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
        """Tunggu Ctrl+C dan cetuskan pembatalan"""
        try:
            await asyncio.Event().wait()  # Tunggu selama-lamanya
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Cipta task untuk mengendalikan gangguan papan kekunci
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Strim dengan sokongan pembatalan
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nMenghentikan strim dengan teratur...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Lihat juga

* **Maklumat akaun:** [account_summary](../1.%20Account_Information/account_summary.md) - dapatkan keadaan akaun semasa
* **Posisi:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - dapatkan syot kilat posisi semasa
* **Maklumat simbol:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - dapatkan syot kilat harga semasa
