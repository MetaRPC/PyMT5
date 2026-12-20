# Dapatkan ID Ticket Order dan Posisi Terbuka

> **Permintaan:** ID ticket semua order dan posisi yang kini terbuka (alternatif ringan kepada butiran penuh).

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.opened_orders_tickets(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrif Proto:** `OpenedOrdersTickets` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)

### RPC

* **Perkhidmatan:** `mt5_term_api.AccountHelper`
* **Kaedah:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Klien peringkat rendah (dijana):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan hanya ID ticket order dan posisi terbuka tanpa butiran penuh.
* **Mengapa anda memerlukannya.** Semakan ringan untuk mengetahui order/posisi yang wujud. Lebih cekap daripada `opened_orders()`.
* **Bila hendak menggunakannya.** Gunakan ini apabila anda hanya perlukan ID ticket. Gunakan `opened_orders()` untuk butiran penuh.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan ID ticket sahaja:

* Semak order/posisi yang kini terbuka
* Jejaki ID ticket untuk pertanyaan kemudian
* Pantau order baharu/ditutup dengan cekap
* Muatan lebih ringan daripada `opened_orders()` penuh
* Semakan kewujudan pantas sebelum mengambil butiran penuh

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [opened_orders_tickets - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Tandatangan kaedah

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Mesej permintaan:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Keterangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (pilihan)    | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)    |
| `cancellation_event` | `asyncio.Event` (pilihan) | Peristiwa untuk membatalkan operasi              |

**Tiada parameter tambahan** - kaedah ini mengembalikan ID ticket sahaja.

**Pilihan deadline:**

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

| Medan                       | Jenis               | Jenis Python   | Keterangan                                       |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Senarai ID ticket pending order                  |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Senarai ID ticket posisi terbuka                 |

**Nilai pulangan:** Kaedah mengembalikan objek `OpenedOrdersTicketsData` dengan kedua-dua senarai boleh diakses sebagai atribut.

---

## 🧱 Enum berkaitan (daripada proto)

Tiada enum digunakan oleh kaedah ini.

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara.
* **Ringan:** Hanya ID ticket dikembalikan - muatan jauh lebih kecil daripada `opened_orders()`.
* **Dua senarai berasingan:** Ticket order dan ticket posisi berada dalam senarai berasingan.
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` dahulu.
* **Keselamatan thread:** Selamat dipanggil serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. Untuk kawalan eksplisit (cth., dalam senario streaming), hantar `id_=uuid4()` kepada konstruktor.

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

        print(f"Ticket order: {data.opened_orders_tickets}")
        print(f"Ticket posisi: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Semak sama ada ticket wujud

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Semak sama ada ID ticket wujud dalam order/posisi terbuka"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} dijumpai")
    else:
        print(f"[INFO] Ticket #{ticket} tidak dijumpai")

    return exists

# Penggunaan:
if await ticket_exists(account, 123456):
    print("Order/posisi masih terbuka")
```

### 3) Pantau perubahan ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Pantau perubahan dalam ID ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Ticket baharu: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket ditutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_tickets(account, interval=5.0)
```

### 4) Dapatkan semua ticket digabungkan

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Dapatkan semua ticket order dan posisi digabungkan"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Jumlah ticket: {len(all_tickets)}")
    return all_tickets

# Penggunaan:
tickets = await get_all_tickets(account)
print(f"Semua ticket: {tickets}")
```

### 5) Bandingkan dengan petikan sebelumnya

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Bandingkan ticket semasa dengan petikan sebelumnya"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Order baharu: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Order ditutup: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Posisi baharu: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Posisi ditutup: {result['closed_positions']}")

    return result

# Penggunaan:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Corak biasa

### Semakan bilangan pantas

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Dapatkan bilangan order dan posisi"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operasi set ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Dapatkan ID ticket sebagai set untuk perbandingan mudah"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Lihat juga

* [opened_orders](./opened_orders.md) - Dapatkan butiran penuh order dan posisi
* [positions_total](./positions_total.md) - Dapatkan bilangan sahaja (lebih ringan lagi)
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup sejarah
