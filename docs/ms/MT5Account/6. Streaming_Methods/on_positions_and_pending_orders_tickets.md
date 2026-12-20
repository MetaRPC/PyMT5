# Strim Tiket Posisi dan Pending Order

> **Permintaan:** langgan kemaskini berkala ID tiket posisi dan pending order.

**Maklumat API:**

* **API Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.SubscriptionService`
* **Takrif Proto:** `OnPositionsAndPendingOrdersTickets` (ditakrifkan dalam `mt5-term-api-subscriptions.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.SubscriptionService`
* **Kaedah:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Klien peringkat rendah (dijana):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Intipati

* **Apa itu.** Strim berkala ID tiket untuk posisi terbuka dan pending order.
* **Mengapa anda memerlukannya.** Pemantauan ringan posisi/order, kesan perubahan tanpa data penuh.
* **Kemaskini berkala.** Syot kilat dihantar pada selang yang ditentukan (cth., setiap 1000ms).

---

## 🎯 Tujuan

Gunakannya untuk:

* Pantau perubahan kiraan posisi dan order
* Kesan apabila posisi baharu dibuka (tiket baharu muncul)
* Kesan apabila posisi ditutup (tiket hilang)
* Alternatif ringan kepada `on_trade` apabila anda hanya perlukan ID tiket
* Jejaki kitaran hayat tiket tanpa mengambil data posisi penuh
* Bina sistem pengesanan perubahan yang cekap


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Melanggan kemaskini ID tiket posisi dan pending order.

        Menghasilkan:
            OnPositionsAndPendingOrdersTicketsData: Syot kilat tiket.
        """
```

**Mesej permintaan:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Selang tinjauan dalam milisaat                |
| `cancellation_event` | `Optional[asyncio.Event]`      | Peristiwa untuk membatalkan penstriman (pilihan)          |

---

## ⬆️ Output - Penjana Tak Segerak

Mengembalikan penjana tak segerak yang menghasilkan objek `OnPositionsAndPendingOrdersTicketsData`.

**Medan OnPositionsAndPendingOrdersTicketsData:**

| Field                         | Type                          | Description                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Senarai ID tiket posisi terbuka      |
| `pending_order_tickets`       | `repeated uint64`             | Senarai ID tiket pending order       |
| `server_time`                 | `google.protobuf.Timestamp`   | Cap masa pelayan                     |
| `terminal_instance_guid_id`   | `str`                         | Pengecam instance terminal           |


---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OnPositionsAndPendingOrdersTickets - Cara ia berfungsi](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah penstriman `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_stream_with_reconnect`.
* **Penjana tak segerak:** Kaedah mengembalikan penjana tak segerak - gunakan `async for` untuk menggunakan data.
* **Syot kilat berkala:** Setiap kemaskini ialah syot kilat lengkap (bukan perubahan tokokan).
* **Ringan:** Hanya mengembalikan ID tiket - gunakan ini apabila anda tidak perlukan data posisi/order penuh.
* **Pengesanan perubahan:** Bandingkan senarai tiket antara kemaskini untuk mengesan posisi baharu/ditutup.
* **Selang tinjauan:** Pilih selang berdasarkan keperluan anda - lebih pendek = kemaskini lebih kerap.
* **Cekap sumber:** Jauh lebih ringan daripada `on_trade` atau `on_position_profit`.

---

## 🔗 Contoh Penggunaan

### 1) Pantau perubahan tiket

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    prev_positions = set()
    prev_orders = set()

    try:
        # Tinjau setiap saat
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Kesan posisi baharu
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Posisi: {new_positions}")

            # Kesan posisi ditutup
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Posisi: {closed_positions}")

            # Kesan pending order baharu
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Order: {new_orders}")

            # Kesan pending order yang dialih keluar
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Order: {removed_orders}")

            # Tunjukkan keadaan semasa
            print(f"[STATUS] Posisi: {len(current_positions)}, "
                  f"Order: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Menghentikan monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Amaran apabila kiraan posisi berubah

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Amaran apabila berlaku perubahan
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} posisi DIBUKA")
                print(f"   Jumlah posisi: {current_count}")
                print(f"   Tiket: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} posisi DITUTUP")
                print(f"   Posisi berbaki: {current_count}")
                print(f"   Tiket: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nMenghentikan amaran...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Jejaki statistik posisi/order

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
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
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Kemas kini kiraan maksimum
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Kira dibuka/ditutup
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 60)
        print("LAPORAN STATISTIK TIKET")
        print("=" * 60)
        print(f"Tempoh:            {duration_seconds} saat")
        print(f"Kemaskini diterima: {stats['updates']}")
        print(f"Posisi maksimum:   {stats['max_positions']}")
        print(f"Order maksimum:    {stats['max_orders']}")
        print(f"Jumlah dibuka:     {stats['total_opened']}")
        print(f"Jumlah ditutup:    {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Jejaki selama 5 minit
asyncio.run(track_ticket_statistics(300))
```

### 4) Pengehad kiraan posisi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Had posisi dicapai!")
                print(f"   Posisi semasa: {position_count}/{max_positions}")
                print(f"   Tiket: {list(update.position_tickets)}")
                print(f"   [BLOCK] Posisi baharu patut disekat\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posisi: {position_count}/{max_positions} "
                      f"({available} slot tersedia)")

    except KeyboardInterrupt:
        print("\nMenghentikan pengehad...")

    finally:
        await account.channel.close()

# Amaran apabila 5 atau lebih posisi terbuka
asyncio.run(position_count_limiter(5))
```

### 5) Pengelog perubahan tiket ke fail

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Log posisi baharu
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisi dibuka: {ticket}")

                # Log posisi ditutup
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisi ditutup: {ticket}")

                # Log order baharu
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order dicipta: {ticket}")

                # Log order yang dialih keluar
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order dialih keluar: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nMenghentikan pengelog...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Papan pemuka pemantauan posisi ringan

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Kosongkan skrin
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"PAPAN PEMUKA PEMANTAUAN POSISI")
            print("=" * 70)
            print(f"Masa larian: {runtime}")
            print(f"Masa pelayan: {server_time}")
            print(f"Kemaskini terakhir: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPosisi Terbuka: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Tiket #{ticket}")
            else:
                print("  (tiada)")

            print(f"\nPending Order: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Tiket #{ticket}")
            else:
                print("  (tiada)")

            print("\n" + "=" * 70)
            print("Tekan Ctrl+C untuk berhenti")

    except KeyboardInterrupt:
        print("\n\nMenghentikan papan pemuka...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Lihat juga

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Dapatkan syot kilat tiket (sekali sahaja)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan data posisi penuh (sekali sahaja)
* [OnTrade](./on_trade.md) - Strim peristiwa trading terperinci
* [OnPositionProfit](./on_position_profit.md) - Strim kemaskini keuntungan posisi
