# Inviare un ordine a mercato o pendente

> **Richiesta:** invia un ordine a mercato o pendente al server di trading.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_send(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradingHelper`
* **Definizione Proto:** `OrderSend` (definito in `mt5-term-api-trading-helper.proto`)
* **Enum in questo metodo:** 2 enum con 13 costanti (2 input)

### RPC

* **Servizio:** `mt5_term_api.TradingHelper`
* **Metodo:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Client di basso livello (generato):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Invia ordini a mercato o pendenti al server di trading MT5.
* **Perché ti serve.** Metodo principale per aprire posizioni e inserire ordini pendenti.
* **Codice di successo.** Il codice di ritorno 10009 indica il successo.

---

## 🎯 Scopo

Usalo per:

* Aprire posizioni a mercato (BUY o SELL)
* Inserire ordini pendenti (LIMIT, STOP, STOP_LIMIT)
* Impostare i livelli di Stop Loss e Take Profit
* Specificare la scadenza dell'ordine
* Aggiungere commenti e magic number agli ordini

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderSend - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Invia un ordine a mercato o pendente al server di trading in modo asincrono.

        Returns:
            OrderSendData: risposta con i dati di conferma dell'operazione/ordine.
        """
```

**Messaggio di richiesta:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Richiesta di ordine (vedi i campi sopra)      |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `OrderSendData`.

**Campi di OrderSendData:**

| Campo                         | Tipo      | Descrizione                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Codice di ritorno (10009 = successo) |
| `deal`                        | `uint32`  | Ticket dell'operazione (per gli ordini a mercato) |
| `order`                       | `uint32`  | Ticket dell'ordine (per gli ordini pendenti) |
| `volume`                      | `double`  | Volume eseguito                      |
| `price`                       | `double`  | Prezzo di esecuzione                 |
| `bid`                         | `double`  | Prezzo Bid attuale                   |
| `ask`                         | `double`  | Prezzo Ask attuale                   |
| `comment`                     | `string`  | Commento del broker                  |
| `request_id`                  | `uint32`  | ID della richiesta                   |
| `ret_code_external`           | `uint64`  | Codice di ritorno esterno            |
| `returned_string_code`        | `string`  | Codice di ritorno in formato stringa |
| `returned_code_description`   | `string`  | Descrizione del codice di ritorno    |

---

## 🧱 Enum correlati (da proto)

### `TMT5_ENUM_ORDER_TYPE`

Usato in `OrderSendRequest` per specificare il tipo di ordine.

| Nome della costante               | Valore | Descrizione                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Ordine Market Buy                    |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Ordine Market Sell                   |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Ordine pendente Buy Limit            |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Ordine pendente Sell Limit           |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Ordine pendente Buy Stop             |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Ordine pendente Sell Stop            |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Ordine pendente Buy Stop Limit       |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Ordine pendente Sell Stop Limit      |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accedi ai valori dell'enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Usato in `OrderSendRequest` per specificare la durata dell'ordine.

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

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Codice di ritorno:** controlla sempre `returned_code == 10009` per verificare il successo.
* **Mercato vs pendente:** usa operation 0 (BUY) o 1 (SELL) per gli ordini a mercato, gli altri codici per gli ordini pendenti.
* **Slippage:** imposta uno slippage adeguato per gli ordini a mercato per consentire i movimenti del prezzo.
* **Volume:** il volume è specificato in lots (ad es. 0.01 = 1 microlotto).
* **SL/TP:** possono essere impostati durante l'inserimento dell'ordine o modificati in seguito.
* **Magic number:** usa `expert_id` per identificare gli ordini del tuo EA.
* **Risultato (deal/order):** `order_send` restituisce `deal` (ID dell'operazione) e `order` (ticket dell'ordine pendente). Per modificare o chiudere la **posizione** risultante, non usare `deal` come ticket di posizione: ottieni il ticket da `opened_orders().position_infos`.
* **Validazione:** usa `order_check` prima dell'invio per validare l'ordine.

---

## 🔗 Esempi di utilizzo

### 1) Inviare un ordine a mercato BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # Crea una richiesta di ordine a mercato BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 microlotto)
            price=0,      # 0 per gli ordini a mercato
            slippage=20,  # Slippage massimo di 20 points
            stop_loss=0,  # Nessuno SL
            take_profit=0,  # Nessun TP
            comment="Market BUY",
            expert_id=12345
        )

        # Invia l'ordine
        result = await account.order_send(request)

        # Controlla il risultato
        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordine eseguito!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Prezzo: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Codice: {result.returned_code}")
            print(f"  Descrizione: {result.returned_code_description}")
            print(f"  Commento: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Inviare un ordine a mercato con SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Prima ottieni il prezzo attuale
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calcola i livelli di SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips sotto
        tp_price = current_ask + (50 * pip_size)  # 50 pips sopra

        # Crea un ordine BUY con SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordine con SL/TP eseguito!")
            print(f"  Entrata: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Inserire un ordine pendente BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # Colloca un BUY LIMIT 20 pips sotto il prezzo attuale
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Crea un ordine BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Non usato per gli ordini pendenti
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordine BUY LIMIT collocato!")
            print(f"  Ordine: #{result.order}")
            print(f"  Prezzo: {limit_price:.5f}")
            print(f"  Attuale: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Inserire un ordine BUY STOP con scadenza

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # Colloca un BUY STOP 20 pips sopra il prezzo attuale
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Imposta la scadenza a 1 ora da adesso
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Crea un ordine BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordine BUY STOP collocato!")
            print(f"  Ordine: #{result.order}")
            print(f"  Prezzo: {stop_price:.5f}")
            print(f"  Scade: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Più ordini con gestione degli errori

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Riuscite: {successful}, Fallite: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ordine con logica di tentativi ripetuti

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # secondi

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Ordine eseguito al tentativo {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Prezzo: {result.price}")
                break
            else:
                print(f"[FAILED] Codice: {result.returned_code}")
                print(f"  Descrizione: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Nuovo tentativo tra {retry_delay} secondi...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Numero massimo di tentativi raggiunto. Rinuncio.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Vedi anche

* [OrderCheck](./order_check.md) - Valida l'ordine prima dell'invio
* [OrderModify](./order_modify.md) - Modifica gli ordini esistenti
* [OrderClose](./order_close.md) - Chiudi posizioni
* [OrderCalcMargin](./order_calc_margin.md) - Calcola il margine richiesto
* [OrderCalcProfit](./order_calc_profit.md) - Calcola il profitto/perdita potenziale
