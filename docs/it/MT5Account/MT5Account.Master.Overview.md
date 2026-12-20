# MT5Account - Panoramica generale

> Un'unica pagina per **orientarsi rapidamente**: cosa si trova dove, come scegliere l'API giusta e collegamenti diretti a ogni **panoramica** e **specifica di metodo** di questa documentazione.

---

## 🚦 Inizia qui - Panoramiche delle sezioni

* **[1. Account Information - Panoramica](./1.%20Account_Information/Account_Information.Overview.md)**
  Saldo/equity/margine/leva del conto, istantanea completa o singole proprietà.

* **[2. Symbol Information - Panoramica](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Quotazioni, proprietà dei simboli, regole di trading, gestione di Market Watch.

* **[3. Positions & Orders - Panoramica](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Posizioni aperte, ordini pendenti, operazioni storiche, cronologia degli ordini.

* **[4. Market Depth (DOM) - Panoramica](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Quotazioni di livello II, dati del book degli ordini, sottoscrizione alla profondità di mercato.

* **[5. Trading Operations - Panoramica](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Esecuzione degli ordini, gestione delle posizioni, calcoli di margine, validazione delle operazioni.

* **[6. Streaming Methods - Panoramica](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Stream in tempo reale: tick, operazioni, aggiornamenti di profitto, registro delle transazioni.

---

## 🧭 Come scegliere un'API

| Se ti serve...                   | Vai a...                      | Metodi tipici                                                               |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Istantanea del conto             | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Quotazioni e proprietà dei simboli | Symbol Information          | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Posizioni e ordini correnti      | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Operazioni storiche              | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Valori di tick per il calcolo del P&L | Positions & Orders       | `tick_value_with_size()`                                                     |
| Livello II / Book degli ordini   | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Operazioni di trading            | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Calcoli pre-operazione           | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Aggiornamenti in tempo reale     | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Pattern di utilizzo (Python async/await)

Ogni metodo segue il pattern asincrono con gRPC sotto il cofano:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Crea un'istanza MT5Account usando create() - CONSIGLIATO
    account = MT5Account.create(
        user=591129415,
        password="YOUR_PASSWORD",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Connettiti al terminale MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Chiama un metodo asincrono - usando account_summary() (CONSIGLIATO)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Chiudi sempre la connessione
        await account.channel.close()

asyncio.run(main())
```

---

Ogni metodo segue la stessa struttura:

* **Async/Await:** I metodi di richiesta-risposta sono `async` - chiamali con `await`. I metodi di streaming restituiscono generatori asincroni e si consumano con `async for` (non con `await`)
* **Riconnessione automatica:** Le normali chiamate RPC usano il wrapper `execute_with_reconnect`; i metodi di streaming usano `execute_stream_with_reconnect`
* **Messaggi Protobuf:** Richiesta/Risposta usano strutture protobuf sotto il cofano
* **Codici di ritorno:** Le operazioni di trading restituiscono codici di stato (10009 = successo)
* **Metodi di streaming:** Usa `async for` per consumare flussi di dati in tempo reale

**Marche temporali:** Marche temporali Unix (secondi dall'epoch) oppure oggetti `datetime`.

**Metodi di streaming:** Restituiscono generatori asincroni - usa un ciclo `async for` per ricevere gli aggiornamenti.

---

# 📚 Indice completo - Tutte le specifiche dei metodi

---

## 📄 1. Account Information

* **Panoramica:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Istantanea completa

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Tutte le informazioni del conto in una volta (saldo, equity, margine, ecc.)

### Proprietà individuali

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Singolo valore double (saldo, equity, margine, profitto, ecc.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Singolo valore intero (login, leva, limite ordini, ecc.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Singolo valore stringa (nome, server, valuta, società)

---

## 📊 2. Symbol Information

* **Panoramica:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Gestione dei simboli

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Conteggio dei simboli disponibili
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Verifica se un simbolo esiste sulla piattaforma
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Ottiene il nome del simbolo in base alla posizione nell'indice
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Aggiunge/rimuove un simbolo da Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Verifica se i dati del simbolo sono sincronizzati

### Proprietà dei simboli

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Singola proprietà double (BID, ASK, POINT, ecc.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Singola proprietà intera (DIGITS, SPREAD, ecc.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Singola proprietà stringa (DESCRIPTION, CURRENCY_BASE, ecc.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Dati del tick corrente (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Tutti i parametri del simbolo in una volta (CONSIGLIATO)

### Condizioni di trading

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Tassi di margine per simbolo e tipo di ordine
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Orari delle sessioni di quotazione per giorno della settimana
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Orari delle sessioni di trading per giorno della settimana

---

## 📦 3. Positions & Orders

* **Panoramica:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Posizioni e ordini correnti

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Conteggio delle posizioni aperte (leggero)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Dettagli completi di tutti gli ordini/posizioni aperti
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Solo gli ID dei ticket (payload più leggero)

### Dati storici

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Ordini/operazioni storici entro un intervallo di tempo
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Posizioni chiuse storiche

### Calcoli

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Valori di tick e dimensioni dei contratti per il calcolo del P&L

---

## 📈 4. Market Depth (DOM)

* **Panoramica:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Quotazioni di livello II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Sottoscrive la profondità di mercato per un simbolo
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Ottiene i dati correnti del book degli ordini
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Annulla la sottoscrizione alla profondità di mercato

---

## 🛠 5. Trading Operations

* **Panoramica:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Esecuzione e gestione degli ordini

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Invia ordini a mercato o pendenti
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Modifica SL/TP o i parametri dell'ordine
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Chiude posizioni (totale o parziale)

### Calcoli pre-operazione

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Calcola il margine richiesto per l'operazione
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Valida la richiesta di operazione prima dell'esecuzione

---

## 📡 6. Streaming Methods

* **Panoramica:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Aggiornamenti dei prezzi in tempo reale

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Stream di tick in tempo reale per i simboli

### Eventi di trading

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Variazioni di posizioni/ordini (apertura, chiusura, modifica)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Registro dettagliato delle transazioni (audit trail completo)

### Monitoraggio delle posizioni

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Aggiornamenti periodici di profitto/perdita
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Liste periodiche di ticket (leggero)

---

## 🎯 Navigazione rapida per caso d'uso

| Voglio...                             | Usa questo metodo                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| Ottenere un'istantanea completa del conto | [account_summary](./1.%20Account_Information/account_summary.md)         |
| Ottenere il saldo del conto           | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Ottenere l'equity del conto           | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Ottenere la leva del conto            | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Ottenere la valuta del conto          | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| Ottenere il conteggio delle posizioni aperte | [positions_total](./3.%20Positions_Orders/positions_total.md)         |
| Ottenere tutti gli ordini/posizioni aperti | [opened_orders](./3.%20Positions_Orders/opened_orders.md)               |
| Ottenere solo gli ID dei ticket       | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Ottenere la cronologia degli ordini   | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Ottenere la cronologia delle posizioni chiuse | [positions_history](./3.%20Positions_Orders/positions_history.md)       |
| Ottenere i valori di tick per il calcolo del P&L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **MARKET DEPTH**                      |                                                                              |
| Sottoscrivere le quotazioni di livello II | [market_book_add](./4.%20Market_Depth/market_book_add.md)                |
| Ottenere i dati del book degli ordini | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Annullare la sottoscrizione al livello II | [market_book_release](./4.%20Market_Depth/market_book_release.md)         |
| **TRADING OPERATIONS**                |                                                                              |
| Aprire una posizione BUY a mercato    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Aprire una posizione SELL a mercato   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Piazzare un ordine BUY LIMIT          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Piazzare un ordine SELL LIMIT         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Piazzare un ordine BUY STOP           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Piazzare un ordine SELL STOP          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Modificare SL/TP di una posizione     | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Chiudere una posizione                | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Calcolare il margine prima di operare | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validare un'operazione prima dell'esecuzione | [order_check](./5.%20Trading_Operations/order_check.md)               |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| Trasmettere i prezzi in tempo reale   | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Monitorare gli eventi di trading      | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Seguire le variazioni di profitto     | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Monitorare le variazioni dei ticket   | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Registro dettagliato delle transazioni | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Concetti chiave

### Codici di ritorno (operazioni di trading)

* **10009** = Successo / DONE
* **10004** = Requote
* **10006** = Richiesta rifiutata
* **10013** = Richiesta non valida
* **10014** = Volume non valido
* **10015** = Prezzo non valido
* **10016** = Stops non validi
* **10018** = Mercato chiuso
* **10019** = Fondi insufficienti
* **10031** = Nessuna connessione con il server di trading

Controlla sempre il campo `returned_code` nei risultati delle operazioni di trading.

---

## Note importanti

* **Controlla i codici di ritorno:** Ogni operazione di trading restituisce un codice di stato (10009 = successo)
* **Valida i parametri:** Usa `order_check()` prima di `order_send()`
* **Gestisci le eccezioni:** Possono verificarsi errori di rete/protocollo
* **Contesto asincrono:** Tutti i metodi devono essere chiamati all'interno di un contesto asincrono
* **Pulizia degli stream:** Annulla correttamente gli stream usando `cancellation_event`
* **Marche temporali:** Non tutti gli orari sono in UTC. I campi `*_utc` (ad es. `time_utc`, `time_msc_utc`) sono in UTC; `time`/`time_msc` usano il fuso orario del server del broker, e gli orari delle sessioni di trading sono per sessione. Controlla il tipo di ciascun campo.
* **Limitazioni del broker:** Non tutti i broker supportano tutte le funzionalità (DOM, hedging, ecc.)
* **Riconnessione automatica:** Tutti i metodi hanno una logica di riconnessione integrata

---

"Opera in sicurezza, scrivi codice pulito e che i tuoi stream asincroni scorrano sempre senza intoppi."
