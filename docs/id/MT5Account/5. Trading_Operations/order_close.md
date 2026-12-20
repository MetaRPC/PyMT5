# Tutup Posisi atau Order

> **Permintaan:** Tutup posisi market atau hapus order tertunda.

**Informasi API:**

* **Python API:** `MT5Account.order_close(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradingHelper`
* **Definisi Proto:** `OrderClose` (didefinisikan di `mt5-term-api-trading-helper.proto`)
* **Enum di metode ini:** 1 enum dengan 3 konstanta (1 output)

### RPC

* **Layanan:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Klien tingkat rendah (dihasilkan):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Yang penting saja

* **Apa ini.** Menutup posisi market atau menghapus order tertunda.
* **Mengapa Anda membutuhkannya.** Keluar dari posisi atau membatalkan order tertunda.
* **Penutupan parsial.** Atur volume < volume posisi untuk menutup sebagian, atau 0 untuk menutup semua.

---

## 🎯 Tujuan

Gunakan untuk:

* Menutup posisi market sepenuhnya atau sebagian
* Menghapus order tertunda
* Keluar dari posisi merugi dengan cepat
* Mengambil keuntungan pada posisi menguntungkan
* Membatalkan order tertunda yang belum terisi


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Menutup order market atau tertunda secara asinkron.

        Mengembalikan:
            OrderCloseData: Hasil penutupan dan kode pengembalian.
        """
```

**Pesan permintaan:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Permintaan penutupan (lihat field di atas)    |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `OrderCloseData`.

**Field OrderCloseData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Kode pengembalian (10009 = berhasil) |
| `returned_string_code`        | `string`  | Kode pengembalian dalam string       |
| `returned_code_description`   | `string`  | Deskripsi kode pengembalian          |
| `close_mode`                  | `int32`   | Mode penutupan yang digunakan        |

---

## 🧱 Enum terkait (dari proto)

### `MRPC_ORDER_CLOSE_MODE`

Digunakan di `OrderCloseData` untuk menunjukkan mode penutupan.

| Constant Name                      | Value | Description                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Penutupan posisi penuh               |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Penutupan posisi parsial             |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Penghapusan order tertunda           |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Akses nilai enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OrderClose - Cara kerjanya](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_with_reconnect`.
* **Kode pengembalian:** Selalu periksa `returned_code == 10009` untuk memverifikasi keberhasilan.
* **Tutup semua:** Atur `volume = 0` untuk menutup seluruh posisi.
* **Penutupan parsial:** Atur `volume` ke jumlah tertentu untuk menutup sebagian.
* **Slippage:** Atur slippage yang sesuai untuk posisi market agar memungkinkan pergerakan price.
* **Order tertunda:** Slippage diabaikan saat menutup order tertunda.
* **Nomor ticket:** Untuk menutup sebuah **posisi**, gunakan ticket posisi (`opened_orders().position_infos`); untuk menghapus sebuah **order tertunda**, ticket order (`opened_orders().opened_orders`). Ini bukan `deal` dari `order_send`.
  
---

## 🔗 Contoh penggunaan

### 1) Tutup seluruh posisi

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Tutup posisi dengan ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = tutup semua
            slippage=20  # slippage maksimum 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posisi ditutup!")
            print(f"  Mode: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Tutup semua posisi yang terbuka

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Ambil semua posisi terbuka
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Tutup setiap posisi
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Tutup semua
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Posisi #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Posisi #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Ditutup: {closed_count}, Gagal: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Penutupan posisi parsial

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Tutup setengah dari posisi 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Tutup 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Penutupan parsial dieksekusi!")
            print(f"  Closed volume: 0.05 lots")
            print(f"  Remaining: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Hapus order tertunda

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Hapus order tertunda
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage tidak digunakan untuk order tertunda
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Order tertunda dihapus!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Tutup posisi berdasarkan simbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Ambil semua posisi terbuka
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Tutup posisi untuk simbol tertentu
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] Posisi {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Ditutup: {len(closed)}, Gagal: {len(failed)}")

    finally:
        await account.channel.close()

# Tutup semua posisi EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Tutup dengan percobaan ulang dan penanganan error

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Sebelum (mengirim ulang) penutupan, pastikan posisi masih terbuka
            # (melindungi dari ticket yang sudah ditutup atau basi).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Posisi #{ticket} tidak lagi terbuka; tidak ada yang perlu ditutup.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Izinkan slippage lebih tinggi untuk percobaan ulang
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Posisi ditutup pada percobaan {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  Description: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Mencoba ulang dalam 1 detik...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Gagal menutup posisi setelah {max_retries} percobaan")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Lihat juga

* [OrderSend](./order_send.md) - Membuka posisi
* [OrderModify](./order_modify.md) - Memodifikasi posisi/order
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Mendapatkan posisi terbuka
