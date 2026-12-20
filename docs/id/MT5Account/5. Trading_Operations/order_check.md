# Periksa Validitas Order

> **Permintaan:** Validasi apakah permintaan trading dapat dieksekusi dalam kondisi pasar saat ini.

**Informasi API:**

* **Python API:** `MT5Account.order_check(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradeFunctions`
* **Definisi Proto:** `OrderCheck` (didefinisikan di `mt5-term-api-trade-functions.proto`)
* **Enum di metode ini:** 4 enum dengan 23 konstanta (4 input)

### RPC

* **Layanan:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Klien tingkat rendah (dihasilkan):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Yang penting saja

* **Apa ini.** Memvalidasi permintaan trading sebelum eksekusi.
* **Mengapa Anda membutuhkannya.** Periksa apakah akun memiliki margin yang cukup dan validasi parameter order.
* **Gunakan sebelum mengirim.** Selalu periksa order sebelum dikirim untuk menghindari penolakan.

---

## 🎯 Tujuan

Gunakan untuk:

* Memverifikasi margin yang cukup sebelum membuka posisi
* Memvalidasi parameter order (price, volume, SL/TP)
* Memeriksa batasan broker
* Menghitung kebutuhan margin
* Memperkirakan perubahan balance/Equity
* Mencegah order ditolak


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Memeriksa apakah permintaan trading dapat berhasil dieksekusi.

        Mengembalikan:
            OrderCheckData: Hasil pemeriksaan permintaan trading.
        """
```

**Pesan permintaan:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Permintaan trading yang akan divalidasi       |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `OrderCheckData` dengan hasil validasi.

**Field OrderCheckData:**

| Field                    | Type                          | Description                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktur hasil validasi              |

**Field MrpcMqlTradeCheckResult:**

| Field                | Type      | Description                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Kode pengembalian (0 = berhasil)     |
| `balance_after_deal` | `double`  | Balance setelah eksekusi order       |
| `equity_after_deal`  | `double`  | Equity setelah eksekusi order        |
| `profit`             | `double`  | Perkiraan keuntungan/kerugian        |
| `margin`             | `double`  | Margin yang dibutuhkan               |
| `free_margin`        | `double`  | Free margin setelah order            |
| `margin_level`       | `double`  | Persentase margin level              |
| `comment`            | `string`  | Komentar atau deskripsi error        |

---

## 🧱 Enum terkait (dari proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Digunakan di `MrpcMqlTradeRequest` untuk menentukan jenis operasi trading.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Menempatkan order market             |
| `TRADE_ACTION_PENDING`  | 1     | Menempatkan order tertunda           |
| `TRADE_ACTION_SLTP`     | 2     | Memodifikasi SL/TP                   |
| `TRADE_ACTION_MODIFY`   | 3     | Memodifikasi order                   |
| `TRADE_ACTION_REMOVE`   | 4     | Menghapus order                      |
| `TRADE_ACTION_CLOSE_BY` | 5     | Menutup dengan posisi berlawanan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Digunakan di `MrpcMqlTradeRequest` untuk menentukan tipe order.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Order market Buy                     |
| `ORDER_TYPE_TF_SELL`           | 1     | Order market Sell                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Order tertunda Buy Limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Order tertunda Sell Limit            |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Order tertunda Buy Stop              |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Order tertunda Sell Stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Order tertunda Buy Stop Limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Order tertunda Sell Stop Limit       |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Menutup dengan posisi berlawanan     |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Digunakan di `MrpcMqlTradeRequest` untuk menentukan mode pengisian order.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Eksekusi volume yang tersedia, sisakan sisanya di sistem                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Digunakan di `MrpcMqlTradeRequest` untuk menentukan masa berlaku order.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Berlaku hingga dibatalkan            |
| `ORDER_TIME_DAY`           | 1     | Berlaku hingga akhir hari trading saat ini |
| `ORDER_TIME_SPECIFIED`     | 2     | Berlaku hingga tanggal dan waktu yang ditentukan             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Berlaku hingga hari yang ditentukan  |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Untuk penjelasan baris-demi-baris yang rinci dengan contoh, lihat:
**[OrderCheck - Cara kerjanya](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis melalui `execute_with_reconnect`.
* **Tanpa eksekusi:** Metode ini TIDAK mengeksekusi order, hanya memvalidasinya.
* **Struktur bersarang:** Permintaan menggunakan `OrderCheckRequest` yang berisi `MrpcMqlTradeRequest`.
* **Pemeriksaan margin:** Mengembalikan margin yang dibutuhkan dan free margin setelah order.
* **Kode pengembalian:** Periksa field `returned_code` (0 = berhasil).
* **Praktik terbaik:** Selalu periksa sebelum mengirim, terutama untuk volume besar.
* **Bukan jaminan eksekusi:** pemeriksaan yang berhasil tidak menjamin pengisian; kondisi pasar (price, Spread, margin) dapat berubah sebelum `order_send`.

---

## 🔗 Contoh penggunaan

### 1) Validasi order dasar

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Buat request pemeriksaan order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Periksa validitas order
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valid
            print(f"[VALID] Order dapat dieksekusi!")
            print(f"  Margin required: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Balance after: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Order tidak dapat dieksekusi!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  Comment: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Pola periksa dan kirim

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Buat request pemeriksaan order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # Pertama, periksa order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Order valid")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Sekarang kirim order sebagai market order.
            # OrderSendRequest bersifat flat (tanpa mql_trade_request) dan berada di trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Order dieksekusi!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Price: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Tidak dapat mengirim order")
            print(f"  Reason: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Periksa beberapa volume

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Memeriksa volume untuk EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Cari volume maksimum

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Pencarian biner untuk volume maksimum
        current = 0.01

        while current <= 10.0:  # Periksa maksimum hingga 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Volume maksimum: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Kalkulator penggunaan margin

> **Catatan:** margin yang dibutuhkan bukanlah kerugian maksimum dari trade. Ini mengukur **penggunaan margin**, bukan risiko; untuk risiko sesungguhnya (kerugian hingga SL) gunakan `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Ambil saldo saat ini
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Periksa order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Current balance: ${current_balance:,.2f}")
            print(f"  Margin required: ${margin_required:,.2f}")
            print(f"  Margin usage: {margin_use_percent:.2f}% dari balance")
            print(f"  Free margin after: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Validasi order sebelum trading otomatis

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validasi order sebelum eksekusi"""

        # Periksa order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Periksa ambang margin bebas (mis., minimum 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Eksekusi order. OrderSendRequest bersifat flat (tanpa mql_trade_request) dan berada
        # di trading_helper; petakan field yang telah divalidasi (tipe order TF dan TMT5
        # berbagi nilai numerik yang sama, sehingga order_type -> operation aman).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Buat request trading
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Price: {result['price']}")
        else:
            print(f"[FAILED] Stage: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [OrderSend](./order_send.md) - Mengirim order setelah validasi
* [OrderCalcMargin](./order_calc_margin.md) - Menghitung margin saja
* [OrderCalcProfit](./order_calc_profit.md) - Menghitung potensi keuntungan/kerugian
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Mendapatkan balance/margin akun
