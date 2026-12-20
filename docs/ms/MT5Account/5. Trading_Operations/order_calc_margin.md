# Kira margin yang diperlukan

> **Permintaan:** Kira margin yang diperlukan untuk operasi trading yang dirancang.

**Maklumat API:**

- **API Python:** `MT5Account.order_calc_margin(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
- **Perkhidmatan gRPC:** `mt5_term_api.TradeFunctions`
- **Takrifan Proto:** `OrderCalcMargin` (ditakrifkan dalam `mt5-term-api-trade-functions.proto`)
- **Enum dalam kaedah ini:** 1 enum dengan 9 pemalar (1 input)

### RPC

- **Perkhidmatan:** `mt5_term_api.TradeFunctions`
- **Kaedah:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
- **Klien peringkat rendah (dijana):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Intipati sahaja

- **Apa itu.** Mengira margin yang diperlukan untuk dagangan tanpa melaksanakannya.
- **Mengapa anda memerlukannya.** Merancang saiz posisi dan pengurusan risiko.
- **Mata wang akaun.** Mengembalikan margin dalam mata wang akaun anda (USD, EUR, dll.).

---

## 🎯 Tujuan

Gunakannya untuk:

- Mengira keperluan margin sebelum berdagang.
- Menentukan saiz posisi maksimum berdasarkan margin yang tersedia.
- Merancang berbilang posisi.
- Melakukan pengiraan pengurusan risiko.
- Menganalisis margin portfolio.
- Membandingkan keperluan margin antara simbol yang berbeza.

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[OrderCalcMargin - Cara ia berfungsi](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Kira margin yang diperlukan untuk operasi trading yang dirancang.

        Returns:
            OrderCalcMarginData: Margin yang diperlukan dalam mata wang akaun.
        """
```

**Mesej permintaan:**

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

| Parameter | Jenis | Penerangan |
|---|---|---|
| `request` | `OrderCalcMarginRequest` | Permintaan pengiraan margin |
| `deadline` | `Optional[datetime]` | Had masa untuk operasi (pilihan) |
| `cancellation_event` | `Optional[asyncio.Event]` | Acara untuk membatalkan permintaan (pilihan) |

**Medan OrderCalcMarginRequest:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `symbol` | `string` | Nama simbol (cth., "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF` | Jenis order (enum) |
| `volume` | `double` | Volume dagangan dalam lots |
| `open_price` | `double` | Harga buka order |

---

## ⬆️ Output

Mengembalikan objek `OrderCalcMarginData` dengan hasil pengiraan margin.

**Medan OrderCalcMarginData:**

| Medan | Jenis | Penerangan |
|---|---|---|
| `margin` | `double` | Margin yang diperlukan dalam mata wang akaun |

---

## 🧱 Enum berkaitan (daripada proto)

### `ENUM_ORDER_TYPE_TF`

Digunakan dalam `OrderCalcMarginRequest` untuk menentukan jenis order bagi pengiraan margin.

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
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Akses nilai enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Nota dan petua

- **Penyambungan semula automatik:** semua kaedah `MT5Account` mempunyai perlindungan terbina terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
- **Tiada pelaksanaan:** kaedah ini hanya mengira margin, TIDAK melaksanakan order.
- **Permintaan sama:** menggunakan struktur permintaan yang sama seperti `order_send`.
- **Kesan leveraj:** hasilnya bergantung pada leveraj simbol dan tetapan akaun.
- **Pengiraan masa nyata:** menggunakan harga market semasa untuk pengiraan.
- **Berbeza daripada order_check:** kaedah ini hanya mengembalikan margin; `order_check` mengesahkan order yang lengkap.

---

## 🔗 Contoh penggunaan

### 1) Kira margin untuk satu dagangan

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
        # Kira margin untuk 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Pengiraan margin:")
        print(f"  Simbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Margin diperlukan: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Bandingkan margin antara simbol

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
        print(f"Keperluan margin untuk {volume} lots:\n")
        print(f"{'Simbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin bergantung pada harga sebenar dan spesifikasi simbol:
            # guna sebut harga semasa, bukan harga tetap.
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

### 3) Kira saiz posisi maksimum

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Kira saiz posisi maksimum menggunakan X% margin bebas"""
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

        print(f"Mengira posisi maksimum untuk {symbol}:")
        print(f"  Margin bebas: ${summary.account_margin_free:,.2f}")
        print(f"  Menggunakan {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin bergantung pada harga sebenar simbol; guna sebut harga semasa.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Carian binari untuk volume maksimum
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

        print(f"[RESULT] Saiz posisi maksimum: {best_volume:.2f} lots")

        # Sahkan pengiraan akhir
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Margin diperlukan: ${final_result.margin:,.2f}")
        print(f"  Penggunaan margin: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Pengiraan margin portfolio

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

    # Portfolio yang dirancang
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Dapatkan keadaan akaun semasa
        summary = await account.account_summary()

        print(f"Analisis Margin Portfolio\n")
        print(f"Keadaan semasa:")
        print(f"  Baki: ${summary.account_balance:,.2f}")
        print(f"  Margin bebas: ${summary.account_margin_free:,.2f}\n")

        print(f"Dagangan yang dirancang:")
        print(f"{'Simbol':<10} {'Volume':<10} {'Margin':<15}")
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

        # Semak jika portfolio muat
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portfolio muat!")
            print(f"  Penggunaan margin: {usage_percent:.1f}%")
            print(f"  Margin bebas berbaki: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Margin tidak mencukupi!")
            print(f"  Diperlukan: ${total_margin:,.2f}")
            print(f"  Tersedia: ${summary.account_margin_free:,.2f}")
            print(f"  Kekurangan: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Penentuan saiz posisi mengikut penggunaan margin

> **Nota:** margin yang diperlukan **bukan** kerugian maksimum dagangan. Contoh ini mengehadkan **penggunaan margin** sebagai peratusan baki; untuk menentukan saiz mengikut risiko sebenar (kerugian berpotensi sehingga Stop Loss) guna `order_calc_profit` dengan harga SL anda.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Tentukan saiz posisi dengan mengehadkan penggunaan margin pada X% baki"""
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
        # Dapatkan baki akaun
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin bergantung pada harga sebenar simbol; guna sebut harga semasa.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Penentuan saiz posisi mengikut penggunaan margin untuk {symbol}:")
        print(f"  Baki akaun: ${summary.account_balance:,.2f}")
        print(f"  Penggunaan margin maksimum: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Uji volume yang berbeza
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% Baki':<15}")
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

### 6) Kelas pembantu kalkulator margin

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache pengiraan

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Dapatkan margin dengan caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin bergantung pada harga sebenar simbol; guna sebut harga semasa.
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
        """Kira leveraj berkesan untuk simbol.

        contract_size ialah saiz kontrak simbol (100000 hanya untuk pasangan
        FX standard); untuk instrumen lain hantar saiz kontrak sebenar simbol.
        """
        # Harga semasa (symbol_info_tick mengembalikan tick secara langsung)
        tick = await self.account.symbol_info_tick(symbol)

        # Kira margin untuk volume yang diberikan
        margin = await self.get_margin(symbol, volume)

        # Nilai kontrak = harga * saiz kontrak * volume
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
        # Kira margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin untuk 0.10 lots EURUSD: ${margin:,.2f}")

        # Kira leveraj
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Leveraj berkesan: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

- [OrderCheck](./order_check.md) - pengesahan order lengkap (termasuk margin).
- [OrderCalcProfit](./order_calc_profit.md) - kira keuntungan atau kerugian berpotensi.
- [OrderSend](./order_send.md) - laksanakan order.
- [AccountSummary](../1.%20Account_Information/account_summary.md) - dapatkan maklumat margin akaun.
