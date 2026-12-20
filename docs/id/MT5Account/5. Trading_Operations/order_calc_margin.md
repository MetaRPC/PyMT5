# Hitung Margin yang Dibutuhkan

> **Permintaan:** Hitung margin yang dibutuhkan untuk operasi trade yang direncanakan.

**Informasi API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradeFunctions`
* **Definisi Proto:** `OrderCalcMargin` (didefinisikan di `mt5-term-api-trade-functions.proto`)
* **Enum di metode ini:** 1 enum dengan 9 konstanta (1 input)

### RPC

* **Layanan:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Klien tingkat rendah (dihasilkan):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Yang penting saja

* **Apa itu.** Menghitung margin yang dibutuhkan untuk sebuah trade tanpa mengeksekusinya.
* **Mengapa Anda membutuhkannya.** Merencanakan ukuran posisi dan manajemen risiko.
* **Mata uang akun.** Mengembalikan margin dalam mata uang akun Anda (USD, EUR, dll.).

---

## 🎯 Tujuan

Gunakan untuk:

* Menghitung kebutuhan margin sebelum trading
* Menentukan ukuran posisi maksimum untuk margin yang tersedia
* Merencanakan beberapa posisi
* Kalkulasi manajemen risiko
* Analisis margin portofolio
* Membandingkan kebutuhan margin antar simbol

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**[OrderCalcMargin - Cara kerjanya](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Menghitung margin yang dibutuhkan untuk operasi trade yang direncanakan.

        Returns:
            OrderCalcMarginData: Margin yang dibutuhkan dalam mata uang akun.
        """
```

**Pesan permintaan:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Permintaan kalkulasi margin                   |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

**Field OrderCalcMarginRequest:**

| Field        | Type                    | Description                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Nama simbol (mis., "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Tipe order (enum)                    |
| `volume`     | `double`                | Volume trade dalam lots             |
| `open_price` | `double`                | Harga buka order                     |

---

## ⬆️ Output

Mengembalikan objek `OrderCalcMarginData` dengan kalkulasi margin.

**Field OrderCalcMarginData:**

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Margin yang dibutuhkan dalam mata uang akun  |

---

## 🧱 Enum terkait (dari proto)

### `ENUM_ORDER_TYPE_TF`

Digunakan di `OrderCalcMarginRequest` untuk menentukan tipe order untuk kalkulasi margin.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Order market buy                     |
| `ORDER_TYPE_TF_SELL`          | 1     | Order market sell                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Order tertunda buy limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Order tertunda sell limit            |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Order tertunda buy stop              |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Order tertunda sell stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Order tertunda buy stop limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Order tertunda sell stop limit       |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Tutup dengan posisi berlawanan       |

**Penggunaan:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Tanpa eksekusi:** Metode ini hanya menghitung margin, TIDAK mengeksekusi order.
* **Request sama:** Menggunakan struktur request yang identik dengan `order_send`.
* **Dampak leverage:** Hasil tergantung pada leverage simbol dan pengaturan akun.
* **Kalkulasi real-time:** Menggunakan harga market saat ini untuk kalkulasi.
* **Berbeda dari order_check:** Ini hanya mengembalikan margin, `order_check` memvalidasi order penuh.

---

## 🔗 Contoh penggunaan

### 1) Hitung margin untuk satu trade

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # Hitung margin untuk 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Kalkulasi margin:")
        print(f"  Simbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Margin yang dibutuhkan: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Bandingkan margin antar simbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Kebutuhan margin untuk {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin tergantung pada harga riil dan spesifikasi simbol:
            # gunakan kuotasi saat ini, bukan harga tetap.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Hitung ukuran posisi maksimum

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Hitung ukuran posisi maks menggunakan X% dari free margin"""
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
        # Dapatkan margin yang tersedia
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Menghitung posisi maks untuk {symbol}:")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}")
        print(f"  Menggunakan {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin tergantung pada harga riil simbol; gunakan kuotasi saat ini.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binary search untuk volume maks
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Ukuran posisi maksimum: {best_volume:.2f} lots")

        # Verifikasi kalkulasi akhir
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Margin yang dibutuhkan: ${final_result.margin:,.2f}")
        print(f"  Penggunaan margin: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Kalkulasi margin portofolio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Portofolio yang direncanakan
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Dapatkan state akun saat ini
        summary = await account.account_summary()

        print(f"Analisis Margin Portofolio\n")
        print(f"State saat ini:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Trade yang direncanakan:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Periksa apakah portofolio muat
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portofolio muat!")
            print(f"  Penggunaan margin: {usage_percent:.1f}%")
            print(f"  Sisa free margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Margin tidak cukup!")
            print(f"  Dibutuhkan: ${total_margin:,.2f}")
            print(f"  Tersedia: ${summary.account_margin_free:,.2f}")
            print(f"  Kekurangan: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Penentuan ukuran posisi berdasarkan penggunaan margin

> **Catatan:** margin yang dibutuhkan **bukan** kerugian maksimum dari trade. Contoh ini membatasi **penggunaan margin** sebagai persentase dari saldo; untuk menentukan ukuran berdasarkan risiko riil (potensi kerugian ke Stop Loss) gunakan `order_calc_profit` dengan harga SL Anda.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Tentukan ukuran posisi dengan membatasi penggunaan margin pada X% dari saldo"""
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
        # Dapatkan saldo akun
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin tergantung pada harga riil simbol; gunakan kuotasi saat ini.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Penentuan ukuran posisi berbasis penggunaan margin untuk {symbol}:")
        print(f"  Saldo akun: ${summary.account_balance:,.2f}")
        print(f"  Penggunaan margin maks: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Uji berbagai volume
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Kelas helper kalkulator margin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache kalkulasi

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Dapatkan margin dengan caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin tergantung pada harga riil simbol; gunakan kuotasi saat ini.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Hitung leverage efektif untuk simbol.

        contract_size adalah contract size simbol (100000 hanya untuk pasangan
        FX standar); untuk instrumen lain berikan contract size riil simbol tersebut.
        """
        # Harga saat ini (symbol_info_tick mengembalikan tick secara langsung)
        tick = await self.account.symbol_info_tick(symbol)

        # Hitung margin untuk volume yang diberikan
        margin = await self.get_margin(symbol, volume)

        # Nilai kontrak = price * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # Hitung margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin untuk 0.10 lots EURUSD: ${margin:,.2f}")

        # Hitung leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Leverage efektif: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [OrderCheck](./order_check.md) - Validasi order penuh (termasuk margin)
* [OrderCalcProfit](./order_calc_profit.md) - Hitung potensi keuntungan/kerugian
* [OrderSend](./order_send.md) - Eksekusi order
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Dapatkan info margin akun
