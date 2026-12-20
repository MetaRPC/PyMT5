# MT5Account - Λειτουργίες συναλλαγών - Επισκόπηση

> Εκτελέστε, τροποποιήστε και διαχειριστείτε συναλλαγές: στείλτε εντολές, κλείστε θέσεις, επικυρώστε αιτήματα, υπολογίστε περιθώριο.

## 📁 Τι βρίσκεται εδώ

### Εκτέλεση εντολών

* **[order_send](./order_send.md)** - αποστολή εντολών αγοράς ή εκκρεμών εντολών.
* **[order_close](./order_close.md)** - κλείσιμο θέσεων ή διαγραφή εκκρεμών εντολών.
* **[order_modify](./order_modify.md)** - τροποποίηση SL/TP, τιμής ή λήξης.

### Επικύρωση & υπολογισμός εντολών

* **[order_check](./order_check.md)** - επικύρωση εντολών πριν από την εκτέλεση.
* **[order_calc_margin](./order_calc_margin.md)** - υπολογισμός του απαιτούμενου περιθωρίου.
* **[order_calc_profit](./order_calc_profit.md)** - υπολογισμός του δυνητικού κέρδους/ζημίας.

---

## 📚 Βήμα προς βήμα οδηγοί

**Σημείωση:** Όλες οι λειτουργίες συναλλαγών είναι async μέθοδοι. Δείτε τις σελίδες των επιμέρους μεθόδων για λεπτομερή παραδείγματα.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Παραδείγματα εκτέλεσης εντολών
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Μοτίβα κλεισίματος θέσεων
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Παραδείγματα τροποποίησης SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Μοτίβα επικύρωσης εντολών
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Παραδείγματα υπολογισμού περιθωρίου
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Παραδείγματα υπολογισμού κέρδους/ζημίας

---

## 🧭 Με απλά λόγια

* **order_send** -> **ανοίξτε θέσεις** ή τοποθετήστε εκκρεμείς εντολές (BUY, SELL, LIMIT, STOP).
* **order_close** -> **κλείστε θέσεις** πλήρως ή μερικώς, ή διαγράψτε εκκρεμείς εντολές.
* **order_modify** -> **αλλάξτε SL/TP** ή τροποποιήστε τις παραμέτρους εκκρεμών εντολών.
* **order_check** -> **επικυρώστε εντολές** πριν από την αποστολή (έλεγχος περιθωρίου, παραμέτρων).
* **order_calc_margin** -> **υπολογίστε το περιθώριο** που απαιτείται για σχεδιαζόμενες συναλλαγές.
* **order_calc_profit** -> **υπολογίστε κέρδος/ζημία** για σχεδιαζόμενες συναλλαγές (ανάλυση κινδύνου/απόδοσης).

> Πρακτικός κανόνας: **άνοιγμα** -> `order_send`; **κλείσιμο** -> `order_close`; **προσαρμογή** -> `order_modify`; **επικύρωση** -> `order_check`; **σχεδιασμός περιθωρίου** -> `order_calc_margin`; **σχεδιασμός κέρδους** -> `order_calc_profit`.

---

## Γρήγορη επιλογή

| Αν χρειάζεστε...                                  | Χρησιμοποιήστε       | Επιστρέφει                 | Βασικά δεδομένα εισόδου              |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Άνοιγμα θέσης αγοράς (BUY/SELL)                   | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Τοποθέτηση εκκρεμούς εντολής (LIMIT/STOP)         | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Πλήρες κλείσιμο θέσης                             | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Μερικό κλείσιμο θέσης                             | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Διαγραφή εκκρεμούς εντολής                        | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Προσθήκη/τροποποίηση Stop Loss ή Take Profit      | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Αλλαγή τιμής εκκρεμούς εντολής                    | `order_modify`      | OrderModifyData            | ticket, price                       |
| Επικύρωση εντολής πριν από την αποστολή           | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (σε OrderCheckRequest)                    |
| Υπολογισμός περιθωρίου για σχεδιαζόμενη συναλλαγή | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Υπολογισμός κέρδους/ζημίας για σχεδιαζόμενη συναλλαγή | `order_calc_profit` | OrderCalcProfitData     | order_type, symbol, volume, open_price, close_price |

> Σημείωση: κάθε μέθοδος λαμβάνει ένα αντικείμενο `request`· οι τιμές στην τελευταία στήλη είναι **πεδία μέσα σε αυτό το request**, όχι μεμονωμένα ορίσματα της μεθόδου.

---

## ℹ️ Διασταυρούμενες αναφορές & παγίδες

* **Κωδικοί επιστροφής:** Ελέγχετε πάντα `returned_code == 10009` για επιτυχία (order_send/close), `== 0` για τις μεθόδους επικύρωσης.
* **Async μέθοδοι:** Όλες οι λειτουργίες συναλλαγών είναι async - χρησιμοποιήστε `await`.
* **Αυτόματη επανασύνδεση:** Όλες οι μέθοδοι διαθέτουν ενσωματωμένη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Volume = 0:** Στο `order_close`, volume=0 σημαίνει κλείσιμο ολόκληρης της θέσης.
* **Tickets:** το `order_send` επιστρέφει `deal` (ID συναλλαγής) και `order` (ticket εντολής)· **κανένα δεν είναι αυτόματα ticket θέσης**. Για να τροποποιήσετε ή να κλείσετε μια θέση, λάβετε το `ticket` της από το `opened_orders().position_infos`.
* **Slippage:** Ορίστε κατάλληλο slippage για τις εντολές αγοράς (π.χ. 20 points).
* **SL/TP = 0:** Στο `order_modify`, χρησιμοποιήστε 0 για να αφαιρέσετε το SL ή το TP.
* **Έλεγχος πριν από την αποστολή:** Χρησιμοποιείτε πάντα `order_check` πριν από το `order_send` για μεγάλες εντολές.
* **Υπολογισμός περιθωρίου:** το `order_check` περιλαμβάνει το περιθώριο, το `order_calc_margin` υπολογίζει μόνο το περιθώριο.
* **Υπολογισμός κέρδους:** το `order_calc_profit` υπολογίζει το δυνητικό κέρδος/ζημία για ανάλυση κινδύνου/απόδοσης.
* **Freeze level:** Δεν μπορείτε να τροποποιήσετε εντολές πολύ κοντά στην τιμή αγοράς (ρύθμιση του broker).
* **Ελάχιστη απόσταση:** Ο broker επιβάλλει ελάχιστη απόσταση από την τρέχουσα τιμή για SL/TP.

---

## 🟢 Ελάχιστα αποσπάσματα

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Αποστολή εντολής αγοράς BUY
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Deal: #{result.deal}, Τιμή: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Κλείσιμο θέσης
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Κλείσιμο όλων
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η θέση έκλεισε")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Τροποποίηση Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # Το 0 αφαιρεί το TP· για να το διατηρήσετε, περάστε την τρέχουσα τιμή του
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Το SL τροποποιήθηκε σε {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Έλεγχος εντολής πριν από την αποστολή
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Δημιουργία αιτήματος συναλλαγής
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Έλεγχος πρώτα
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Περιθώριο: ${check_result.mql_trade_check_result.margin:.2f}")

            # Αποστολή εντολής
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Υπολογισμός περιθωρίου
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Απαιτούμενο περιθώριο: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Πλήρης ροή εργασίας συναλλαγών
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Υπολογισμός περιθωρίου
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Περιθώριο: ${margin_result.margin:.2f}")

        # 2. Έλεγχος εντολής
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Ο έλεγχος απέτυχε: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Η εντολή είναι έγκυρη, ελεύθερο περιθώριο μετά: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Αποστολή εντολής
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Η αποστολή απέτυχε: {send_result.returned_code_description}")
            return

        print(f"[3] Η εντολή στάλθηκε! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Τροποποίηση για προσθήκη SL/TP
        await asyncio.sleep(1)  # Περιμένετε μια στιγμή


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] Προστέθηκαν SL/TP: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Αργότερα... κλείσιμο της θέσης
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Η θέση έκλεισε")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Μαζικές λειτουργίες
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Άνοιγμα πολλαπλών θέσεων

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Αναμονή...
        await asyncio.sleep(10)

        # Κλείσιμο όλων των θέσεων
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Δείτε επίσης

* **Θέσεις:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - λήψη των τρεχουσών θέσεων
* **Ιστορικό:** [order_history](../3.%20Positions_Orders/order_history.md) - λήψη του ιστορικού εντολών
* **Λογαριασμός:** [account_summary](../1.%20Account_Information/account_summary.md) - λήψη της κατάστασης του λογαριασμού
* **Τιμές:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - λήψη των τρεχουσών τιμών
