# Modificare un ordine o una posizione

> **Richiesta:** modifica Stop Loss, Take Profit, prezzo o scadenza di un ordine/posizione.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_modify(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradingHelper`
* **Definizione Proto:** `OrderModify` (definito in `mt5-term-api-trading-helper.proto`)
* **Enum in questo metodo:** 1 enum con 4 costanti (1 input)

### RPC

* **Servizio:** `mt5_term_api.TradingHelper`
* **Metodo:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Client di basso livello (generato):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Solo l'essenziale

* **Che cos'è.** Modifica SL/TP, prezzo o scadenza di ordini/posizioni esistenti.
* **Perché ti serve.** Regola i livelli di gestione del rischio o i parametri degli ordini pendenti.
* **Imposta a zero.** Usa 0 per rimuovere SL o TP.

---

## 🎯 Scopo

Usalo per:

* Aggiungere o modificare i livelli di Stop Loss
* Aggiungere o modificare i livelli di Take Profit
* Cambiare i prezzi degli ordini pendenti
* Aggiornare gli orari di scadenza degli ordini
* Regolare i trailing stop
* Rimuovere SL/TP (impostare a 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifica un ordine o una posizione esistente in modo asincrono.

        Returns:
            OrderModifyData: risposta contenente le informazioni aggiornate dell'ordine/operazione.
        """
```

**Messaggio di richiesta:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Richiesta di modifica (vedi i campi sopra)    |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `OrderModifyData`.

**Campi di OrderModifyData:**

| Campo                         | Tipo      | Descrizione                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Codice di ritorno (10009 = successo) |
| `returned_string_code`        | `string`  | Codice di ritorno in formato stringa |
| `returned_code_description`   | `string`  | Descrizione del codice di ritorno    |
| `deal`                        | `uint64`  | Ticket dell'operazione (se eseguita) |
| `order`                       | `uint64`  | Ticket dell'ordine                   |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Prezzo di esecuzione                 |
| `bid`                         | `double`  | Prezzo Bid attuale                   |
| `ask`                         | `double`  | Prezzo Ask attuale                   |
| `comment`                     | `string`  | Commento del broker                  |
| `request_id`                  | `uint64`  | ID della richiesta                   |
| `ret_code_external`           | `uint32`  | Codice di ritorno esterno            |

---

## 🧱 Enum correlati (da proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Usato in `OrderModifyRequest` per specificare il tipo di orario di scadenza.

| Nome della costante             | Valore | Descrizione                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accedi ai valori dell'enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderModify - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Zero per rimuovere:** imposta `stop_loss=0` o `take_profit=0` per rimuoverli.
* **Conserva un livello:** poiché 0 rimuove il livello, per cambiarne uno e conservare l'altro reinvia il valore attuale di quello che vuoi conservare (leggilo da `opened_orders().position_infos`).
* **Ticket:** per una posizione usa il ticket della posizione; per un ordine pendente, il ticket dell'ordine. Il `deal` di `order_send` non è, di per sé, il ticket di una posizione.
* **Ordini pendenti:** è possibile modificare prezzo e scadenza degli ordini pendenti.
* **Posizioni a mercato:** per le posizioni a mercato è possibile modificare solo SL/TP.
* **Distanza minima:** il broker impone una distanza minima dal prezzo attuale per SL/TP.
* **Freeze level:** non è possibile modificare ordini troppo vicini al prezzo di mercato (impostazione del broker).

---

## 🔗 Esempi di utilizzo

### 1) Aggiungere Stop Loss a una posizione

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # Ottieni il prezzo attuale
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Imposta lo SL 50 pips sotto il prezzo attuale
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modifica la posizione per aggiungere lo SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 rimuove il TP (per conservarlo, passa il suo valore attuale)
            price=0         # Non usato per le posizioni a mercato
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss aggiunto a {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modificare sia SL che TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # Ottieni il prezzo attuale
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL di 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP di 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP modificati!")
        print(f"  Nuovo SL: {new_sl:.5f}")
        print(f"  Nuovo TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Rimuovere lo Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Imposta lo SL a 0 per rimuoverlo
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Rimuovi SL
            take_profit=0,   # 0 rimuove il TP (per conservarlo, passa il suo valore attuale)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss rimosso!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modificare il prezzo di un ordine pendente

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # Ottieni il prezzo attuale
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nuovo prezzo BUY LIMIT (15 pips sotto l'attuale)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket dell'ordine pendente
            stop_loss=0,
            take_profit=0,
            price=new_price  # Nuovo prezzo di entrata
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Prezzo dell'ordine pendente aggiornato a {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementazione del trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Ottieni il prezzo attuale
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calcola il nuovo SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Aggiorna solo se il nuovo SL è più alto (per BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL aggiornato a {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Controlla ogni secondo

    except KeyboardInterrupt:
        print("\nTrailing stop interrotto")

    finally:
        await account.channel.close()

# Trailing stop 30 pips dietro il prezzo
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop loss al punto di pareggio (Break-even)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Ottieni i dettagli della posizione
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Posizione #{ticket} non trovata")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Il profitto in pips dipende dalla direzione della posizione
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Sposta lo SL al punto di pareggio
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Imposta lo SL al prezzo di entrata
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL spostato al prezzo di entrata {entry_price:.5f}")
            print(f"  Profitto attuale: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Profitto {profit_pips:.1f} pips < soglia {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Sposta al punto di pareggio quando il profitto raggiunge 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Vedi anche

* [OrderSend](./order_send.md) - Apri posizioni
* [OrderClose](./order_close.md) - Chiudi posizioni
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Ottieni i dettagli delle posizioni
