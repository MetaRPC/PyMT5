# Tutup Posisi atau Order

> **Permintaan:** Tutup posisi market atau padam pending order.

**Maklumat API:**

- **API Python:** `MT5Account.order_close(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradingHelper`
- **Takrifan Proto:** `OrderClose` (ditakrifkan dalam `mt5-term-api-trading-helper.proto`)
- **Enum dalam kaedah ini:** 1 enum dengan 3 pemalar (1 output)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradingHelper`
- **Kaedah:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
- **Klien peringkat rendah (dijana):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Intipati sahaja

- **Apa itu:** Menutup posisi market atau memadam pending order.
- **Mengapa anda memerlukannya:** Keluar daripada posisi atau membatalkan pending order.
- **Tutup separa:** Tetapkan volume kurang daripada volume posisi untuk menutup sebahagian, atau 0 untuk menutup semua.

---

## 🎯 Tujuan

Gunakan kaedah ini untuk:

- Menutup posisi market sepenuhnya atau sebahagian.
- Memadam pending order.
- Keluar daripada posisi rugi dengan cepat.
- Mengambil keuntungan pada posisi menang.
- Membatalkan pending order yang belum dilaksanakan.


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
        Menutup order market atau pending order secara tak segerak.

        Returns:
            OrderCloseData: Hasil penutupan dan kod pulangan.
        """
```

**Mesej permintaan:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Input

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderCloseRequest` | Permintaan penutupan (lihat medan di atas) |
| `deadline` | `Optional[datetime]` | Had masa untuk operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

---

## ⬆️ Output

Mengembalikan objek `OrderCloseData`.

**Medan OrderCloseData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `returned_code` | `int32` | Kod pulangan (10009 = berjaya) |
| `returned_string_code` | `string` | Kod pulangan dalam format rentetan |
| `returned_code_description` | `string` | Penerangan kod pulangan |
| `close_mode` | `int32` | Mod penutupan yang digunakan |

---

## 🧱 Enum berkaitan (daripada proto)

### `MRPC_ORDER_CLOSE_MODE`

Digunakan dalam `OrderCloseData` untuk menunjukkan mod penutupan.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `MRPC_MARKET_ORDER_CLOSE` | 0 | Penutupan penuh posisi |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE` | 1 | Penutupan separa posisi |
| `MRPC_PENDING_ORDER_REMOVE` | 2 | Pembuangan pending order |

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

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OrderClose - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Nota dan petua

- **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina terhadap ralat gRPC sementara, dengan penyambungan semula automatik melalui `execute_with_reconnect`.
- **Kod pulangan:** Sentiasa semak `returned_code == 10009` untuk mengesahkan operasi berjaya dilaksanakan.
- **Tutup semua:** Tetapkan `volume = 0` untuk menutup keseluruhan posisi.
- **Tutup separa:** Tetapkan `volume` kepada amaun tertentu untuk menutup posisi sebahagian.
- **Slippage:** Tetapkan nilai slippage yang sesuai untuk posisi market, membenarkan pergerakan harga.
- **Pending order:** Slippage diabaikan apabila menutup pending order.
- **Nombor ticket:** Untuk menutup **posisi**, gunakan ticket posisi (`opened_orders().position_infos`); untuk memadam **pending order**, ticket order (`opened_orders().opened_orders`). Ia bukan `deal` daripada `order_send`.

---

## 🔗 Contoh penggunaan

### 1) Tutup keseluruhan posisi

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
            slippage=20  # Slippage maksimum 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posisi ditutup!")
            print(f"  Mod: {result.close_mode}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Penerangan: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Tutup semua posisi terbuka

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
        # Dapatkan semua posisi terbuka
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

### 3) Tutup separa posisi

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
        # Tutup separuh daripada posisi 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Tutup 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Tutup separa dilaksanakan!")
            print(f"  Volume ditutup: 0.05 lots")
            print(f"  Baki: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Padam pending order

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
        # Padam pending order
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage tidak digunakan untuk pending order
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pending order dipadam!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Tutup posisi mengikut simbol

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
        # Dapatkan semua posisi terbuka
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

### 6) Tutup dengan cuba semula dan pengendalian ralat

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
            print(f"[CUBAAN {attempt}/{max_retries}]")
            # Sebelum (semula) menghantar penutupan, sahkan posisi masih terbuka
            # (perlindungan terhadap ticket yang sudah ditutup atau lapuk).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Posisi #{ticket} tidak lagi terbuka; tiada apa untuk ditutup.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Benarkan slippage lebih tinggi untuk cuba semula
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Posisi ditutup pada cubaan {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Kod: {result.returned_code}")
                    print(f"  Penerangan: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Mencuba semula dalam 1 saat...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Gagal menutup posisi selepas {max_retries} cubaan")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Lihat juga

- [OrderSend](./order_send.md) - Buka posisi.
- [OrderModify](./order_modify.md) - Ubah suai posisi/order.
- [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Dapatkan posisi terbuka.
