# Chiudere una posizione o un ordine

> **Richiesta:** chiudi una posizione a mercato o elimina un ordine pendente.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_close(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradingHelper`
* **Definizione Proto:** `OrderClose` (definito in `mt5-term-api-trading-helper.proto`)
* **Enum in questo metodo:** 1 enum con 3 costanti (1 output)

### RPC

* **Servizio:** `mt5_term_api.TradingHelper`
* **Metodo:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Client di basso livello (generato):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Solo l'essenziale

* **Che cos'è.** Chiude posizioni a mercato o elimina ordini pendenti.
* **Perché ti serve.** Esci dalle posizioni o annulla ordini pendenti.
* **Chiusura parziale.** Imposta volume < volume della posizione per chiudere parzialmente, o 0 per chiudere tutto.

---

## 🎯 Scopo

Usalo per:

* Chiudere posizioni a mercato completamente o parzialmente
* Eliminare ordini pendenti
* Uscire rapidamente dalle posizioni in perdita
* Prendere profitto sulle posizioni vincenti
* Annullare ordini pendenti non eseguiti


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
        Chiude un ordine a mercato o pendente in modo asincrono.

        Returns:
            OrderCloseData: il risultato della chiusura e i codici di ritorno.
        """
```

**Messaggio di richiesta:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Richiesta di chiusura (vedi i campi sopra)    |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `OrderCloseData`.

**Campi di OrderCloseData:**

| Campo                         | Tipo      | Descrizione                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Codice di ritorno (10009 = successo) |
| `returned_string_code`        | `string`  | Codice di ritorno in formato stringa |
| `returned_code_description`   | `string`  | Descrizione del codice di ritorno    |
| `close_mode`                  | `int32`   | Modalità di chiusura usata           |

---

## 🧱 Enum correlati (da proto)

### `MRPC_ORDER_CLOSE_MODE`

Usato in `OrderCloseData` per indicare la modalità di chiusura.

| Nome della costante                | Valore | Descrizione                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Chiusura completa della posizione    |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Chiusura parziale della posizione    |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Rimozione di un ordine pendente      |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Accedi ai valori dell'enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderClose - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Codice di ritorno:** controlla sempre `returned_code == 10009` per verificare il successo.
* **Chiudi tutto:** imposta `volume = 0` per chiudere l'intera posizione.
* **Chiusura parziale:** imposta `volume` su un valore specifico per chiudere parzialmente.
* **Slippage:** imposta uno slippage adeguato per le posizioni a mercato per consentire i movimenti del prezzo.
* **Ordini pendenti:** lo slippage viene ignorato quando si chiudono ordini pendenti.
* **Numero di ticket:** per chiudere una **posizione**, usa il ticket della posizione (`opened_orders().position_infos`); per eliminare un **ordine pendente**, il ticket dell'ordine (`opened_orders().opened_orders`). Non è il `deal` di `order_send`.
  
---

## 🔗 Esempi di utilizzo

### 1) Chiudere l'intera posizione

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
        # Chiudi la posizione con il ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = chiudi tutto
            slippage=20  # Slippage massimo di 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posizione chiusa!")
            print(f"  Modalità: {result.close_mode}")
        else:
            print(f"[FAILED] Codice: {result.returned_code}")
            print(f"  Descrizione: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Chiudere tutte le posizioni aperte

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
        # Ottieni tutte le posizioni aperte
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Chiudi ogni posizione
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Chiudi tutto
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Posizione #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Posizione #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Chiuse: {closed_count}, Fallite: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Chiusura parziale di una posizione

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
        # Chiudi la metà di una posizione da 0.10 lots
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Chiudi 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Chiusura parziale eseguita!")
            print(f"  Volume chiuso: 0.05 lots")
            print(f"  Rimanente: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Eliminare un ordine pendente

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
        # Elimina l'ordine pendente
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Lo slippage non è usato per gli ordini pendenti
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ordine pendente eliminato!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Chiudere le posizioni per simbolo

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
        # Ottieni tutte le posizioni aperte
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Chiudi le posizioni per un simbolo specifico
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
                    print(f"[CLOSED] Posizione {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Chiuse: {len(closed)}, Fallite: {len(failed)}")

    finally:
        await account.channel.close()

# Chiudi tutte le posizioni EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Chiudere con tentativi ripetuti e gestione degli errori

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
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Prima di (ri)inviare la chiusura, conferma che la posizione sia ancora aperta
            # (protezione contro un ticket già chiuso o obsoleto).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] La posizione #{ticket} non è più aperta; niente da chiudere.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Consenti uno slippage maggiore per i tentativi ripetuti
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Posizione chiusa al tentativo {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Codice: {result.returned_code}")
                    print(f"  Descrizione: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Nuovo tentativo tra 1 secondo...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Impossibile chiudere la posizione dopo {max_retries} tentativi")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Vedi anche

* [OrderSend](./order_send.md) - Apri posizioni
* [OrderModify](./order_modify.md) - Modifica posizioni/ordini
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Ottieni le posizioni aperte
