# Υπολογισμός του απαιτούμενου περιθωρίου

> **Αίτημα:** Υπολογισμός του περιθωρίου που απαιτείται για μια σχεδιαζόμενη λειτουργία συναλλαγής.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradeFunctions`
* **Ορισμός Proto:** `OrderCalcMargin` (ορίζεται στο `mt5-term-api-trade-functions.proto`)
* **Enums σε αυτή τη μέθοδο:** 1 enum με 9 σταθερές (1 είσοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradeFunctions`
* **Μέθοδος:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Client χαμηλού επιπέδου (generated):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Υπολογίζει το απαιτούμενο περιθώριο για μια συναλλαγή χωρίς να την εκτελεί.
* **Γιατί το χρειάζεστε.** Σχεδιάστε το μέγεθος των θέσεων και τη διαχείριση κινδύνου.
* **Νόμισμα λογαριασμού.** Επιστρέφει το περιθώριο στο νόμισμα του λογαριασμού σας (USD, EUR, κ.λπ.).

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Υπολογίσετε τις απαιτήσεις περιθωρίου πριν από τη συναλλαγή
* Προσδιορίσετε το μέγιστο μέγεθος θέσης για το διαθέσιμο περιθώριο
* Σχεδιάσετε πολλαπλές θέσεις
* Κάνετε υπολογισμούς διαχείρισης κινδύνου
* Αναλύσετε το περιθώριο του χαρτοφυλακίου
* Συγκρίνετε τις απαιτήσεις περιθωρίου μεταξύ συμβόλων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderCalcMargin - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Υπολογίζει το περιθώριο που απαιτείται για μια σχεδιαζόμενη λειτουργία συναλλαγής.

        Returns:
            OrderCalcMarginData: Το απαιτούμενο περιθώριο στο νόμισμα του λογαριασμού.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Αίτημα υπολογισμού περιθωρίου                  |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

**Πεδία OrderCalcMarginRequest:**

| Field        | Type                    | Description                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Όνομα συμβόλου (π.χ. "EURUSD")        |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Τύπος εντολής (enum)                  |
| `volume`     | `double`                | Όγκος συναλλαγής σε lots              |
| `open_price` | `double`                | Τιμή ανοίγματος εντολής              |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderCalcMarginData` με τον υπολογισμό του περιθωρίου.

**Πεδία OrderCalcMarginData:**

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Απαιτούμενο περιθώριο στο νόμισμα του λογαριασμού  |

---

## 🧱 Σχετικά enums (από το proto)

### `ENUM_ORDER_TYPE_TF`

Χρησιμοποιείται στο `OrderCalcMarginRequest` για τον καθορισμό του τύπου εντολής για τον υπολογισμό του περιθωρίου.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Εντολή αγοράς market                 |
| `ORDER_TYPE_TF_SELL`          | 1     | Εντολή πώλησης market                |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Εκκρεμής εντολή Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Εκκρεμής εντολή Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Εκκρεμής εντολή Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Εκκρεμής εντολή Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Εκκρεμής εντολή Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Εκκρεμής εντολή Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Κλείσιμο μέσω αντίθετης θέσης         |

**Χρήση:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Χωρίς εκτέλεση:** αυτή η μέθοδος υπολογίζει μόνο το περιθώριο, ΔΕΝ εκτελεί εντολές.
* **Ίδιο request:** χρησιμοποιεί την ίδια δομή request με το `order_send`.
* **Επίδραση της μόχλευσης:** το αποτέλεσμα εξαρτάται από τη μόχλευση του συμβόλου και τις ρυθμίσεις του λογαριασμού.
* **Υπολογισμός σε πραγματικό χρόνο:** χρησιμοποιεί τις τρέχουσες τιμές αγοράς για τον υπολογισμό.
* **Διαφορά από το order_check:** αυτό επιστρέφει μόνο το περιθώριο, το `order_check` επικυρώνει ολόκληρη την εντολή.

---

## 🔗 Παραδείγματα χρήσης

### 1) Υπολογισμός περιθωρίου για μία συναλλαγή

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
        # Υπολογισμός του περιθωρίου για 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Υπολογισμός περιθωρίου:")
        print(f"  Σύμβολο: EURUSD")
        print(f"  Όγκος: 0.10 lots")
        print(f"  Απαιτούμενο περιθώριο: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Σύγκριση περιθωρίου μεταξύ συμβόλων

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
        print(f"Απαιτήσεις περιθωρίου για {volume} lots:\n")
        print(f"{'Σύμβολο':<10} {'Περιθώριο':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Το περιθώριο εξαρτάται από την πραγματική τιμή και την προδιαγραφή του
            # συμβόλου: χρησιμοποιήστε την τρέχουσα τιμή, όχι μια σταθερή τιμή.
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

### 3) Υπολογισμός του μέγιστου μεγέθους θέσης

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Υπολογισμός του μέγιστου μεγέθους θέσης χρησιμοποιώντας το X% του ελεύθερου περιθωρίου"""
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
        # Λήψη του διαθέσιμου περιθωρίου
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Υπολογισμός της μέγιστης θέσης για {symbol}:")
        print(f"  Ελεύθερο περιθώριο: ${summary.account_margin_free:,.2f}")
        print(f"  Χρησιμοποιώντας {margin_percent}% = ${available_margin:,.2f}\n")

        # Το περιθώριο εξαρτάται από την πραγματική τιμή του συμβόλου· χρησιμοποιήστε την τρέχουσα τιμή.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Δυαδική αναζήτηση για τον μέγιστο όγκο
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

        print(f"[RESULT] Μέγιστο μέγεθος θέσης: {best_volume:.2f} lots")

        # Επαλήθευση του τελικού υπολογισμού
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Απαιτούμενο περιθώριο: ${final_result.margin:,.2f}")
        print(f"  Χρήση περιθωρίου: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Υπολογισμός του περιθωρίου χαρτοφυλακίου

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

    # Σχεδιαζόμενο χαρτοφυλάκιο
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Λήψη της τρέχουσας κατάστασης του λογαριασμού
        summary = await account.account_summary()

        print(f"Ανάλυση περιθωρίου χαρτοφυλακίου\n")
        print(f"Τρέχουσα κατάσταση:")
        print(f"  Υπόλοιπο: ${summary.account_balance:,.2f}")
        print(f"  Ελεύθερο περιθώριο: ${summary.account_margin_free:,.2f}\n")

        print(f"Σχεδιαζόμενες συναλλαγές:")
        print(f"{'Σύμβολο':<10} {'Όγκος':<10} {'Περιθώριο':<15}")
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

        # Έλεγχος αν χωράει το χαρτοφυλάκιο
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Το χαρτοφυλάκιο χωράει!")
            print(f"  Χρήση περιθωρίου: {usage_percent:.1f}%")
            print(f"  Εναπομείναν ελεύθερο περιθώριο: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Ανεπαρκές περιθώριο!")
            print(f"  Απαιτούμενο: ${total_margin:,.2f}")
            print(f"  Διαθέσιμο: ${summary.account_margin_free:,.2f}")
            print(f"  Έλλειμμα: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Καθορισμός μεγέθους θέσης με βάση τη χρήση περιθωρίου

> **Σημείωση:** το απαιτούμενο περιθώριο **δεν είναι** η μέγιστη ζημία της συναλλαγής. Αυτό το παράδειγμα περιορίζει τη **χρήση περιθωρίου** ως ποσοστό του υπολοίπου· για να καθορίσετε το μέγεθος με βάση τον πραγματικό κίνδυνο (δυνητική ζημία έως το Stop Loss) χρησιμοποιήστε το `order_calc_profit` με την τιμή SL σας.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Καθορισμός του μεγέθους της θέσης περιορίζοντας τη χρήση περιθωρίου στο X% του υπολοίπου"""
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
        # Λήψη του υπολοίπου του λογαριασμού
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Το περιθώριο εξαρτάται από την πραγματική τιμή του συμβόλου· χρησιμοποιήστε την τρέχουσα τιμή.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Καθορισμός μεγέθους θέσης με βάση τη χρήση περιθωρίου για {symbol}:")
        print(f"  Υπόλοιπο λογαριασμού: ${summary.account_balance:,.2f}")
        print(f"  Μέγιστη χρήση περιθωρίου: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Δοκιμή διαφορετικών όγκων
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Όγκος':<10} {'Περιθώριο':<15} {'% του υπολοίπου':<15}")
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

### 6) Βοηθητική κλάση υπολογισμού περιθωρίου

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache calculations

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Λήψη του περιθωρίου με caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Το περιθώριο εξαρτάται από την πραγματική τιμή του συμβόλου· χρησιμοποιήστε την τρέχουσα τιμή.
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
        """Υπολογισμός της πραγματικής μόχλευσης για το σύμβολο.

        Το contract_size είναι το μέγεθος συμβολαίου του συμβόλου (100000 μόνο για τα
        τυπικά ζεύγη FX)· για άλλα instruments περάστε το πραγματικό μέγεθος συμβολαίου του συμβόλου.
        """
        # Current price (symbol_info_tick returns the tick directly)
        tick = await self.account.symbol_info_tick(symbol)

        # Υπολογισμός του περιθωρίου για τον δεδομένο όγκο
        margin = await self.get_margin(symbol, volume)

        # Contract value = price * contract_size * volume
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
        # Υπολογισμός περιθωρίου
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Περιθώριο για 0.10 lots EURUSD: ${margin:,.2f}")

        # Υπολογισμός μόχλευσης
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Πραγματική μόχλευση: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Δείτε επίσης

* [OrderCheck](./order_check.md) - Πλήρης επικύρωση εντολής (περιλαμβάνει το περιθώριο)
* [OrderCalcProfit](./order_calc_profit.md) - Υπολογισμός δυνητικού κέρδους/ζημίας
* [OrderSend](./order_send.md) - Εκτέλεση εντολών
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Λήψη πληροφοριών περιθωρίου λογαριασμού
