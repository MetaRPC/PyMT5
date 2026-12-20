# MT5Account - Trading Operations - Panoramica

> Esegui, modifica e gestisci operazioni: invia ordini, chiudi posizioni, valida richieste, calcola il margine.

## 📁 Cosa si trova qui

### Esecuzione degli ordini

* **[order_send](./order_send.md)** - invia ordini a mercato o pendenti.
* **[order_close](./order_close.md)** - chiudi posizioni o elimina ordini pendenti.
* **[order_modify](./order_modify.md)** - modifica SL/TP, prezzo o scadenza.

### Validazione e calcolo degli ordini

* **[order_check](./order_check.md)** - valida gli ordini prima dell'esecuzione.
* **[order_calc_margin](./order_calc_margin.md)** - calcola il margine richiesto.
* **[order_calc_profit](./order_calc_profit.md)** - calcola il profitto/perdita potenziale.

---

## 📚 Tutorial passo passo

**Nota:** Tutte le operazioni di trading sono metodi async. Consulta le pagine dei singoli metodi per esempi dettagliati.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Esempi di esecuzione degli ordini
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Pattern per la chiusura delle posizioni
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Esempi di modifica SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Pattern di validazione degli ordini
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Esempi di calcolo del margine
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Esempi di calcolo di profitto/perdita

---

## 🧭 In parole semplici

* **order_send** -> **apri posizioni** o inserisci ordini pendenti (BUY, SELL, LIMIT, STOP).
* **order_close** -> **chiudi posizioni** completamente o parzialmente, o elimina ordini pendenti.
* **order_modify** -> **cambia SL/TP** o modifica i parametri degli ordini pendenti.
* **order_check** -> **valida gli ordini** prima dell'invio (controlla margine, parametri).
* **order_calc_margin** -> **calcola il margine** richiesto per le operazioni pianificate.
* **order_calc_profit** -> **calcola profitto/perdita** per le operazioni pianificate (analisi rischio/rendimento).

> Regola pratica: **apri** -> `order_send`; **chiudi** -> `order_close`; **modifica** -> `order_modify`; **valida** -> `order_check`; **pianifica il margine** -> `order_calc_margin`; **pianifica il profitto** -> `order_calc_profit`.

---

## Scelta rapida

| Se ti serve...                                   | Usa                 | Restituisce                | Input principali                    |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Aprire una posizione a mercato (BUY/SELL)        | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Inserire un ordine pendente (LIMIT/STOP)         | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Chiudere una posizione completamente             | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Chiudere una posizione parzialmente              | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Eliminare un ordine pendente                     | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Aggiungere/modificare Stop Loss o Take Profit    | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Cambiare il prezzo di un ordine pendente         | `order_modify`      | OrderModifyData            | ticket, price                       |
| Validare un ordine prima dell'invio              | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| Calcolare il margine per un'operazione pianificata | `order_calc_margin` | OrderCalcMarginData      | symbol, order_type, volume, open_price           |
| Calcolare profitto/perdita per un'operazione pianificata | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> Nota: ogni metodo riceve un oggetto `request`; i valori nell'ultima colonna sono **campi all'interno di quella richiesta**, non argomenti sciolti del metodo.

---

## ℹ️ Riferimenti incrociati e insidie

* **Codici di ritorno:** controlla sempre `returned_code == 10009` per il successo (order_send/close), `== 0` per i metodi di validazione.
* **Metodi async:** tutte le operazioni di trading sono async - usa `await`.
* **Riconnessione automatica:** tutti i metodi hanno la riconnessione integrata tramite `execute_with_reconnect`.
* **Volume = 0:** in `order_close`, volume=0 significa chiudere l'intera posizione.
* **Ticket:** `order_send` restituisce `deal` (ID dell'operazione) e `order` (ticket dell'ordine); **nessuno dei due è automaticamente il ticket di una posizione**. Per modificare o chiudere una posizione, ottieni il suo `ticket` da `opened_orders().position_infos`.
* **Slippage:** imposta uno slippage adeguato per gli ordini a mercato (ad es. 20 points).
* **SL/TP = 0:** in `order_modify`, usa 0 per rimuovere SL o TP.
* **Controlla prima dell'invio:** usa sempre `order_check` prima di `order_send` per ordini grandi.
* **Calcolo del margine:** `order_check` include il margine, `order_calc_margin` calcola solo il margine.
* **Calcolo del profitto:** `order_calc_profit` calcola il profitto/perdita potenziale per l'analisi rischio/rendimento.
* **Freeze level:** non è possibile modificare ordini troppo vicini al prezzo di mercato (impostazione del broker).
* **Distanza minima:** il broker impone una distanza minima dal prezzo attuale per SL/TP.

---

## 🟢 Snippet minimi

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Invia un ordine a mercato BUY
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
            print(f"[SUCCESS] Deal: #{result.deal}, Prezzo: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Chiudi la posizione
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
            volume=0,  # Chiudi tutto
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posizione chiusa")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modifica lo Stop Loss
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
            take_profit=0,  # 0 rimuove il TP; per conservarlo, passa il suo valore attuale
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL modificato a {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Controlla l'ordine prima dell'invio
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

        # Crea la richiesta di operazione
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Controlla prima
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margine: ${check_result.mql_trade_check_result.margin:.2f}")

            # Invia l'ordine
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
# Calcola il margine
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
            print(f"Margine richiesto: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Flusso di lavoro di trading completo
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

        # 1. Calcola il margine
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margine: ${margin_result.margin:.2f}")

        # 2. Controlla l'ordine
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
            print(f"[2] Controllo fallito: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ordine valido, margine libero dopo: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Invia l'ordine
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Invio fallito: {send_result.returned_code_description}")
            return

        print(f"[3] Ordine inviato! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modifica per aggiungere SL/TP
        await asyncio.sleep(1)  # Attendi un momento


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
        print(f"[4] SL/TP aggiunti: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Più tardi... chiudi la posizione
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Posizione chiusa")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Operazioni in batch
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
        # Apri più posizioni

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"Posizione {symbol}"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Attendi...
        await asyncio.sleep(10)

        # Chiudi tutte le posizioni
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

## 📚 Vedi anche

* **Posizioni:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ottieni le posizioni attuali
* **Storico:** [order_history](../3.%20Positions_Orders/order_history.md) - ottieni lo storico degli ordini
* **Account:** [account_summary](../1.%20Account_Information/account_summary.md) - ottieni lo stato del conto
* **Prezzi:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ottieni i prezzi attuali
