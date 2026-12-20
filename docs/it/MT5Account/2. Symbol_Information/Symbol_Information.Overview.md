# MT5Account - Symbol Information - Panoramica

> Prezzi, proprietà, parametri e condizioni di trading dei simboli. Interroga singole proprietà oppure ottieni tutti i dati del simbolo.

## 📁 Cosa trovi qui

* **[symbols_total](./symbols_total.md)** - **conteggio** dei simboli disponibili.
* **[symbol_exist](./symbol_exist.md)** - **verifica se un simbolo esiste** sulla piattaforma.
* **[symbol_name](./symbol_name.md)** - **ottiene il nome del simbolo** in base alla posizione nell'indice.
* **[symbol_select](./symbol_select.md)** - **aggiunge/rimuove un simbolo** da Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **verifica se i dati del simbolo** sono sincronizzati.
* **[symbol_info_double](./symbol_info_double.md)** - **singola proprietà double** (BID, ASK, POINT, ecc.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **singola proprietà integer** (DIGITS, SPREAD, ecc.).
* **[symbol_info_string](./symbol_info_string.md)** - **singola proprietà string** (DESCRIPTION, CURRENCY_BASE, ecc.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **dati del tick corrente** (BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **tassi di margine** per simbolo e tipo di ordine.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **orari delle sessioni di quotazione** per giorno della settimana.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **orari delle sessioni di trading** per giorno della settimana.
* **[symbol_params_many](./symbol_params_many.md)** - **tutti i parametri del simbolo in una volta** (CONSIGLIATO per più proprietà).

---

## 📚 Tutorial passo passo

Vuoi spiegazioni dettagliate con analisi del codice riga per riga? Consulta queste guide:

* **[symbols_total - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 In parole semplici

* **symbols_total** - quanti simboli sono disponibili (tutti o solo quelli di Market Watch).
* **symbol_exist** - verifica se il nome di un simbolo è valido.
* **symbol_name** - ottiene il nome del simbolo in base al numero di posizione.
* **symbol_select** - mostra/nasconde un simbolo in Market Watch.
* **symbol_is_synchronized** - verifica che i dati del simbolo siano aggiornati.
* **symbol_info_double** - ottiene un valore numerico (prezzo, spread, ecc.).
* **symbol_info_integer** - ottiene un valore intero (digits, spread points, ecc.).
* **symbol_info_string** - ottiene un valore testuale (descrizione, valuta, ecc.).
* **symbol_info_tick** - ottiene un'istantanea del prezzo corrente.
* **symbol_info_margin_rate** - ottiene i requisiti di margine.
* **symbol_info_session_quote/trade** - ottiene gli orari di trading.
* **symbol_params_many** - ottiene TUTTE le proprietà in una sola chiamata (la più efficiente).

> Regola pratica: ti servono **tutte le proprietà** - `symbol_params_many()` (CONSIGLIATO); ti serve **una proprietà** - `symbol_info_*`; ti serve il **prezzo corrente** - `symbol_info_tick()`.

---

## Scelta rapida

| Se ti serve                                          | Usa                           | Restituisce                | Input principali                    |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Conteggio dei simboli                               | `symbols_total`               | SymbolsTotalData (conteggio) | selected_only (bool)              |
| Verificare se un simbolo esiste                     | `symbol_exist`                | SymbolExistData (bool)     | nome del simbolo                    |
| Nome del simbolo per posizione                      | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Aggiungere/rimuovere da Market Watch                | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Verificare la sincronizzazione dei dati             | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | nome del simbolo                    |
| Singolo valore double                               | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Singolo valore integer                              | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Singolo valore string                               | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Tick corrente (BID/ASK/volume)                      | `symbol_info_tick`            | MrpcMqlTick                | nome del simbolo                    |
| Tassi di margine                                    | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Orari delle sessioni di quotazione                  | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Orari delle sessioni di trading                     | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| TUTTI i parametri del simbolo (CONSIGLIATO)         | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (opzionale), paginazione |

---

## ℹ️ Riferimenti incrociati e note importanti

* **symbol_params_many** - CONSIGLIATO per ottenere più proprietà (una sola chiamata invece di molte).
* **BID vs ASK** - BID è il prezzo di vendita, ASK è il prezzo di acquisto. Spread = ASK - BID.
* **DIGITS** - numero di posizioni decimali del simbolo (ad es. 5 per EURUSD = 1.12345).
* **SPREAD** - spread corrente in points, non in pips (per 5 cifre: 1 pip = 10 points).
* **Market Watch** - i simboli devono essere in Market Watch per ottenere i prezzi.
* **Sincronizzazione** - controlla `symbol_is_synchronized()` prima di operare.
* **Orari delle sessioni** - restituiti in secondi dalla mezzanotte (converti in ore:minuti).
* **Dati del tick** - usa `symbol_info_tick()` per un'istantanea del prezzo in tempo reale.

---

## 🟢 Snippet minimi

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni tutti i parametri del simbolo (CONSIGLIATO)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Cifre: {info.digits}")
    print(f"Dimensione del contratto: {info.trade_contract_size}")
```

```python
# Ottieni il tick corrente
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Ottieni proprietà specifiche
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Verifica se il simbolo esiste
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD esiste ({'personalizzato' if data.is_custom else 'standard'})")
```

```python
# Ottieni tutti i simboli di Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Simboli in Market Watch: {symbols}")
```

```python
# Aggiungi un simbolo a Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Simbolo aggiunto a Market Watch")
```

```python
# Calcola lo spread in pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Ottieni tutti i simboli con i parametri
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Simboli totali: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Ottieni i tassi di margine
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margine iniziale: {rates.initial_margin_rate}")
print(f"Margine di mantenimento: {rates.maintenance_margin_rate}")
```

```python
# Controlla gli orari di trading
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Trading del lunedì: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Vedi anche

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - ottieni saldo, equity e leva del conto
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gestisci posizioni aperte e ordini
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - esegui e gestisci operazioni
