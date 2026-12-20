# Streaming Ticket Posisi dan Order Tertunda

> **Permintaan:** berlangganan pembaruan periodik ID ticket posisi dan order tertunda.

**Informasi API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.SubscriptionService`
* **Definisi proto:** `OnPositionsAndPendingOrdersTickets` (didefinisikan di `mt5-term-api-subscriptions.proto`)

### RPC

* **Layanan:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Klien level rendah (dihasilkan):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Hanya hal yang penting

* **Apa ini.** Stream periodik ID ticket untuk posisi terbuka dan order tertunda.
* **Mengapa Anda membutuhkannya.** Pemantauan ringan posisi/order, mendeteksi perubahan tanpa data lengkap.
* **Pembaruan periodik.** Snapshot dikirim pada interval yang ditentukan (mis., setiap 1000ms).

---

## 🎯 Tujuan

Gunakan untuk:

* Memantau perubahan jumlah posisi dan order
* Mendeteksi kapan posisi baru dibuka (ticket baru muncul)
* Mendeteksi kapan posisi ditutup (ticket menghilang)
* Alternatif ringan dari `on_trade` ketika Anda hanya butuh ID ticket
* Melacak siklus hidup ticket tanpa mengambil data posisi lengkap
* Membangun sistem deteksi perubahan yang efisien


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
        Berlangganan pembaruan ID ticket posisi dan order tertunda.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot dari ticket.
        """
```

**Pesan permintaan:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Input

| Parameter            | Tipe                           | Deskripsi                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval polling dalam milidetik              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan streaming (opsional)  |

---

## ⬆️ Output - Async Generator

Mengembalikan async generator yang menghasilkan (yield) objek `OnPositionsAndPendingOrdersTicketsData`.

**Field OnPositionsAndPendingOrdersTicketsData:**

| Field                         | Tipe                          | Deskripsi                            |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Daftar ID ticket posisi terbuka      |
| `pending_order_tickets`       | `repeated uint64`             | Daftar ID ticket order tertunda      |
| `server_time`                 | `google.protobuf.Timestamp`   | Timestamp server                     |
| `terminal_instance_guid_id`   | `str`                         | Identifier instance terminal         |


---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode streaming `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_stream_with_reconnect`.
* **Async generator:** Metode ini mengembalikan async generator - gunakan `async for` untuk mengonsumsi data.
* **Snapshot periodik:** Setiap pembaruan adalah snapshot lengkap (bukan perubahan inkremental).
* **Ringan:** Hanya mengembalikan ID ticket - gunakan ini ketika Anda tidak butuh data posisi/order lengkap.
* **Deteksi perubahan:** Bandingkan daftar ticket antar pembaruan untuk mendeteksi posisi baru/tertutup.
* **Interval polling:** Pilih interval sesuai kebutuhan Anda - lebih pendek = pembaruan lebih sering.
* **Hemat resource:** Jauh lebih ringan daripada `on_trade` atau `on_position_profit`.

---

## 🔗 Contoh Penggunaan

### 1) Memantau perubahan ticket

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
        # Poll setiap detik
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Deteksi posisi baru
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Posisi: {new_positions}")

            # Deteksi posisi tertutup
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Posisi: {closed_positions}")

            # Deteksi order tertunda baru
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Order: {new_orders}")

            # Deteksi order tertunda yang dihapus
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Order: {removed_orders}")

            # Tampilkan state saat ini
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

### 2) Alert pada perubahan jumlah posisi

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

            # Alert saat ada perubahan
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} posisi DIBUKA")
                print(f"   Total posisi: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} posisi DITUTUP")
                print(f"   Posisi tersisa: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nMenghentikan alert...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Melacak statistik posisi/order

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

            # Perbarui jumlah maksimum
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Hitung yang dibuka/ditutup
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Cetak statistik
        print("\n" + "=" * 60)
        print("LAPORAN STATISTIK TICKET")
        print("=" * 60)
        print(f"Durasi:            {duration_seconds} detik")
        print(f"Pembaruan diterima: {stats['updates']}")
        print(f"Posisi maks:       {stats['max_positions']}")
        print(f"Order maks:        {stats['max_orders']}")
        print(f"Total dibuka:      {stats['total_opened']}")
        print(f"Total ditutup:     {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Lacak selama 5 menit
asyncio.run(track_ticket_statistics(300))
```

### 4) Pembatas jumlah posisi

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
                print(f"\n[WARNING] Batas posisi tercapai!")
                print(f"   Posisi saat ini: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Posisi baru harus diblokir\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posisi: {position_count}/{max_positions} "
                      f"({available} slot tersedia)")

    except KeyboardInterrupt:
        print("\nMenghentikan pembatas...")

    finally:
        await account.channel.close()

# Alert ketika 5 atau lebih posisi terbuka
asyncio.run(position_count_limiter(5))
```

### 5) Pencatat perubahan ticket ke file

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

                # Catat posisi baru
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisi dibuka: {ticket}")

                # Catat posisi tertutup
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisi ditutup: {ticket}")

                # Catat order baru
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order dibuat: {ticket}")

                # Catat order yang dihapus
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order dihapus: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nMenghentikan pencatat...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Dashboard monitor posisi ringan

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
            # Bersihkan layar
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD MONITOR POSISI")
            print("=" * 70)
            print(f"Waktu jalan: {runtime}")
            print(f"Waktu server: {server_time}")
            print(f"Pembaruan terakhir: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPosisi Terbuka: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (tidak ada)")

            print(f"\nOrder Tertunda: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (tidak ada)")

            print("\n" + "=" * 70)
            print("Tekan Ctrl+C untuk berhenti")

    except KeyboardInterrupt:
        print("\n\nMenghentikan dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Lihat juga

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Mendapatkan snapshot ticket (sekali ambil)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Mendapatkan data posisi lengkap (sekali ambil)
* [OnTrade](./on_trade.md) - Streaming event trade terperinci
* [OnPositionProfit](./on_position_profit.md) - Streaming pembaruan keuntungan posisi
