# Semak Kesahan Order

> **Permintaan:** Sahkan sama ada permintaan trading boleh dilaksanakan dalam keadaan market semasa.

**Maklumat API:**

- **API Python:** `MT5Account.order_check(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradeFunctions`
- **Takrifan Proto:** `OrderCheck` (ditakrifkan dalam `mt5-term-api-trade-functions.proto`)
- **Enum dalam kaedah ini:** 4 enum dengan 23 pemalar (4 parameter input)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradeFunctions`
- **Kaedah:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
- **Klien peringkat rendah (dijana):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Intipati sahaja

- **Apa itu.** Mengesahkan permintaan trading sebelum pelaksanaan.
- **Mengapa anda memerlukannya.** Semak sama ada akaun mempunyai margin yang mencukupi dan sahkan parameter order.
- **Guna sebelum menghantar.** Sentiasa semak order sebelum menghantar untuk mengelakkan penolakan.

---

## 🎯 Tujuan

Gunakannya untuk:

- Mengesahkan terdapat margin yang mencukupi sebelum membuka posisi.
- Mengesahkan parameter order (harga, volume, SL/TP).
- Menyemak sekatan broker.
- Mengira keperluan margin.
- Menganggarkan perubahan pada baki dan Equity.
- Mengelakkan order daripada ditolak.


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
        Menyemak sama ada permintaan trading boleh dilaksanakan dengan jayanya.

        Returns:
            OrderCheckData: Hasil semakan permintaan trading.
        """
```

**Mesej permintaan:**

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

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderCheckRequest` | Permintaan trading yang akan disahkan |
| `deadline` | `Optional[datetime]` | Had masa operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

---

## ⬆️ Output

Mengembalikan objek `OrderCheckData` dengan hasil pengesahan.

**Medan OrderCheckData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult` | Struktur yang mengandungi hasil pengesahan |

**Medan MrpcMqlTradeCheckResult:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `returned_code` | `uint32` | Kod pulangan (0 = berjaya) |
| `balance_after_deal` | `double` | Baki selepas pelaksanaan order |
| `equity_after_deal` | `double` | Equity selepas pelaksanaan order |
| `profit` | `double` | Keuntungan atau kerugian anggaran |
| `margin` | `double` | Margin yang diperlukan |
| `free_margin` | `double` | Margin bebas selepas order |
| `margin_level` | `double` | Tahap margin dalam peratusan |
| `comment` | `string` | Komen atau penerangan ralat |

---

## 🧱 Enum berkaitan (daripada proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Digunakan dalam `MrpcMqlTradeRequest` untuk menentukan jenis operasi trading.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `TRADE_ACTION_DEAL` | 0 | Letak order market |
| `TRADE_ACTION_PENDING` | 1 | Letak pending order |
| `TRADE_ACTION_SLTP` | 2 | Ubah suai SL/TP |
| `TRADE_ACTION_MODIFY` | 3 | Ubah suai order |
| `TRADE_ACTION_REMOVE` | 4 | Padam order |
| `TRADE_ACTION_CLOSE_BY` | 5 | Tutup melalui posisi bertentangan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Digunakan dalam `MrpcMqlTradeRequest` untuk menentukan jenis order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `ORDER_TYPE_TF_BUY` | 0 | Order beli market |
| `ORDER_TYPE_TF_SELL` | 1 | Order jual market |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | Pending order Buy Limit |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | Pending order Sell Limit |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | Pending order Buy Stop |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | Pending order Sell Stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | Pending order Buy Stop Limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Pending order Sell Stop Limit |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | Tutup melalui posisi bertentangan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Digunakan dalam `MrpcMqlTradeRequest` untuk menentukan mod pelaksanaan order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `ORDER_FILLING_FOK` | 0 | Laksanakan sepenuhnya atau batal (Fill or Kill) |
| `ORDER_FILLING_IOC` | 1 | Laksanakan serta-merta atau batal (Immediate or Cancel) |
| `ORDER_FILLING_RETURN` | 2 | Laksanakan volume yang ada dan tinggalkan baki dalam sistem (Return) |
| `ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_FILLING_FOK  # = 0
trade_pb2.ORDER_FILLING_IOC  # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Digunakan dalam `MrpcMqlTradeRequest` untuk menentukan tempoh order.

| Nama pemalar | Nilai | Penerangan |
|---|---:|---|
| `ORDER_TIME_GTC` | 0 | Sah sehingga dibatalkan (Good till cancelled) |
| `ORDER_TIME_DAY` | 1 | Sah sehingga akhir hari trading semasa |
| `ORDER_TIME_SPECIFIED` | 2 | Sah sehingga tarikh dan masa yang ditetapkan |
| `ORDER_TIME_SPECIFIED_DAY` | 3 | Sah sehingga hari yang ditetapkan |

**Penggunaan:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TIME_GTC  # = 0
trade_pb2.ORDER_TIME_DAY  # = 1
```

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris, dengan contoh, lihat:
**[OrderCheck - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Nota dan petua

- **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terhadap ralat gRPC sementara melalui penyambungan semula automatik menerusi `execute_with_reconnect`.
- **Tidak melaksanakan order:** Kaedah ini TIDAK melaksanakan order; ia hanya mengesahkannya.
- **Struktur bersarang:** Permintaan menggunakan `OrderCheckRequest`, yang mengandungi `MrpcMqlTradeRequest`.
- **Semakan margin:** Mengembalikan margin yang diperlukan dan margin bebas selepas order.
- **Kod pulangan:** Semak medan `returned_code` (0 = berjaya).
- **Amalan terbaik:** Sentiasa semak order sebelum menghantar, terutamanya untuk volume yang besar.
- **Bukan jaminan pelaksanaan:** semakan yang berjaya tidak menjamin pengisian; keadaan market (harga, spread, margin) boleh berubah sebelum `order_send`.

---

## 🔗 Contoh penggunaan

### 1) Pengesahan asas order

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
        # Cipta permintaan semakan order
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

        # Semak kesahan order
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = sah
            print(f"[VALID] Order boleh dilaksanakan!")
            print(f"  Margin diperlukan: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Margin bebas selepas: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Baki selepas: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Order tidak boleh dilaksanakan!")
            print(f"  Kod: {result.mql_trade_check_result.returned_code}")
            print(f"  Komen: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Corak semak dan hantar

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
        # Cipta permintaan semakan order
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

        # Pertama, semak order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Order adalah sah")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Sekarang hantar order sebagai order market.
            # OrderSendRequest adalah rata (tiada mql_trade_request) dan berada dalam trading_helper.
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
                print(f"[SUCCESS] Order dilaksanakan!")
                print(f"  Dagangan: #{send_result.deal}")
                print(f"  Harga: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Tidak dapat menghantar order")
            print(f"  Sebab: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Semak beberapa volume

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
        print("Menyemak volume untuk EURUSD BUY:")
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
                      f"Bebas: ${result.mql_trade_check_result.free_margin:>10,.2f}")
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

        # Carian binari untuk volume maksimum
        current = 0.01

        while current <= 10.0:  # Semak sehingga maksimum 10 lots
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

> **Nota:** margin yang diperlukan bukan kerugian maksimum dagangan. Ini mengukur **penggunaan margin**, bukan risiko; untuk risiko sebenar (kerugian sehingga SL) guna `order_calc_profit`.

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
        # Dapatkan baki semasa
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Semak order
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
            print(f"  Baki semasa: ${current_balance:,.2f}")
            print(f"  Margin diperlukan: ${margin_required:,.2f}")
            print(f"  Penggunaan margin: {margin_use_percent:.2f}% daripada baki")
            print(f"  Margin bebas selepas: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Sahkan order sebelum trading automatik

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Sahkan order sebelum melaksanakannya"""

        # Semak order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Semak ambang margin bebas (cth., minimum 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # Laksanakan order. OrderSendRequest adalah rata (tiada mql_trade_request) dan berada
        # dalam trading_helper; petakan medan yang telah disahkan (jenis order TF dan TMT5 berkongsi
        # nilai numerik yang sama, jadi order_type -> operation adalah selamat).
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
        # Cipta permintaan trading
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
            print(f"[SUCCESS] Dagangan: #{result['deal']}, Harga: {result['price']}")
        else:
            print(f"[FAILED] Peringkat: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

- [OrderSend](./order_send.md) - Hantar order selepas pengesahan.
- [OrderCalcMargin](./order_calc_margin.md) - Kira margin sahaja.
- [OrderCalcProfit](./order_calc_profit.md) - Kira keuntungan atau kerugian berpotensi.
- [AccountSummary](../1.%20Account_Information/account_summary.md) - Dapatkan baki dan margin akaun.
