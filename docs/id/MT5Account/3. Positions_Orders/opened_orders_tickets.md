# Dapatkan ID Ticket Order dan Posisi yang Terbuka

> **Permintaan:** ID ticket dari semua order dan posisi yang sedang terbuka (alternatif ringan dari detail lengkap).

**Informasi API:**

* **API tingkat rendah:** `MT5Account.opened_orders_tickets(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi Proto:** `OpenedOrdersTickets` (didefinisikan di `mt5-term-api-account-helper.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Klien tingkat rendah (dihasilkan):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Yang penting saja

* **Apa itu.** Dapatkan hanya ID ticket dari order dan posisi terbuka tanpa detail lengkap.
* **Mengapa Anda membutuhkannya.** Pemeriksaan ringan untuk order/posisi apa yang ada. Lebih efisien daripada `opened_orders()`.
* **Kapan menggunakannya.** Gunakan ini saat Anda hanya butuh ID ticket. Gunakan `opened_orders()` untuk detail lengkap.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan hanya ID ticket:

* Periksa order/posisi mana yang sedang terbuka
* Lacak ID ticket untuk kueri nanti
* Pantau order baru/tertutup secara efisien
* Payload lebih ringan daripada `opened_orders()` lengkap
* Pemeriksaan keberadaan cepat sebelum mengambil detail lengkap

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [opened_orders_tickets - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Signature Metode

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Pesan permintaan:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Pesan balasan:**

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

## 🔽 Input

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (UTC datetime)           |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                   |

**Tidak ada parameter tambahan** - metode ini mengembalikan hanya ID ticket.

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone

# Dengan deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Tanpa deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Output - `OpenedOrdersTicketsData`

| Field                       | Type                | Python Type    | Description                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Daftar ID ticket order tertunda                  |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Daftar ID ticket posisi terbuka                  |

**Nilai yang dikembalikan:** Metode ini mengembalikan objek `OpenedOrdersTicketsData` dengan kedua daftar dapat diakses sebagai atribut.

---

## 🧱 Enum terkait (dari proto)

Tidak ada enum yang digunakan oleh metode ini.

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki proteksi bawaan terhadap error gRPC sementara.
* **Ringan:** Hanya ID ticket yang dikembalikan - payload jauh lebih kecil daripada `opened_orders()`.
* **Dua daftar terpisah:** Ticket order dan ticket posisi ada dalam daftar terpisah.
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` terlebih dahulu.
* **Keamanan thread:** Aman untuk dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instance terminal dibuat otomatis oleh server jika tidak disediakan. Untuk kontrol eksplisit (mis. dalam skenario streaming), berikan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan semua ID ticket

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

        print(f"Tiket order: {data.opened_orders_tickets}")
        print(f"Tiket posisi: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Periksa apakah ticket ada

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Periksa apakah ID ticket ada dalam order/posisi terbuka"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Tiket #{ticket} ditemukan")
    else:
        print(f"[INFO] Tiket #{ticket} tidak ditemukan")

    return exists

# Penggunaan:
if await ticket_exists(account, 123456):
    print("Order/posisi masih terbuka")
```

### 3) Pantau perubahan ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Pantau perubahan pada ID ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Tiket baru: #{ticket}")
                for ticket in closed:
                    print(f"[-] Tiket tertutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_tickets(account, interval=5.0)
```

### 4) Dapatkan semua ticket digabung

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Dapatkan semua ticket order dan posisi digabung"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total tiket: {len(all_tickets)}")
    return all_tickets

# Penggunaan:
tickets = await get_all_tickets(account)
print(f"Semua tiket: {tickets}")
```

### 5) Bandingkan dengan snapshot sebelumnya

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Bandingkan ticket saat ini dengan snapshot sebelumnya"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Order baru: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Order tertutup: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Posisi baru: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Posisi tertutup: {result['closed_positions']}")

    return result

# Penggunaan:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Pola Umum

### Pemeriksaan jumlah cepat

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Dapatkan jumlah order dan posisi"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operasi himpunan ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Dapatkan ID ticket sebagai himpunan untuk perbandingan mudah"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Lihat juga

* [opened_orders](./opened_orders.md) - Dapatkan detail lengkap order dan posisi
* [positions_total](./positions_total.md) - Dapatkan hanya jumlah (bahkan lebih ringan)
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup historis
