# Guida alla sandbox del codice utente

## Che cos'è?

Questa è **la tua sandbox** per scrivere codice di trading MT5 personalizzato in Python. La configurazione della connessione è già fatta - devi solo aggiungere la tua logica di trading!

## 🏁 Quick Start

1. **Caso già attivo in main.py**
   - Apri `examples/main.py`
   - Il caso "17" per la sandbox del codice utente è pronto all'uso

2. **Apri `examples/5_usercode/17_usercode.py`**
   - Scrivi il tuo codice o togli il commento agli esempi

3. **Esegui:**
   ```bash
   cd examples
   python main.py usercode
   ```

Ecco fatto! Il tuo codice verrà eseguito con una connessione MT5 completa.

## Come usarla

### Opzione 1: togli il commento agli esempi

Il file contiene 5 esempi pronti all'uso:

```python
# Example 1: Get account balance (Sugar - easiest)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Basta rimuovere `#` per attivare!

### Opzione 2: scrivi il tuo codice

Aggiungi la tua logica tra i marcatori:

```python
# =================================================================
# YOUR CODE HERE
# =================================================================

# Your trading strategy here...

# TODO: Write your trading logic here
```

## Comandi disponibili

Esegui il tuo codice con:

```bash
# From examples directory
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Cosa è già configurato

+ **Connection** - terminale MT5 connesso via gRPC

+ **Configuration** - caricata da `examples/0_common/settings.json`

+ **account** - client gRPC di basso livello (MT5Account)

+ **service** - wrapper di livello intermedio (MT5Service)

+ **sugar** - API Sugar di alto livello (MT5Sugar)

+ **async/await** - tutti i metodi sono asincroni

## 🧩 Posso mescolare i livelli dell'API?

**Sì!** Puoi usare tutti e tre i livelli nello stesso file:

```python
# Low-level (direct gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Tutte e tre le variabili sono disponibili simultaneamente:

- `account` - per il controllo completo (gRPC protobuf)
- `service` - per metodi comodi (livello Service)
- `sugar` - per l'uso più semplice (API Sugar)

## Riferimento rapido

### Ottenere le informazioni dell'account

```python
# Sugar API (easiest)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (more details)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (full control)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Ottenere il prezzo corrente

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Aprire un ordine a mercato

```python
# Sugar API (easiest)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordine aperto: #{ticket}")
except Exception as e:
    print(f"Ordine fallito: {e}")

# With SL/TP in pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calculate position size based on risk (2% with 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Piazzare un ordine pendente

```python
# Buy Limit with absolute price and SL/TP in pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop with absolute price
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit with absolute price and SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Ottenere le posizioni aperte

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Posizioni aperte: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profitto: {pos.profit:.2f}")

# Service API with filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Chiudere le posizioni

```python
# Close specific position
await sugar.close_position(ticket)

# Close all positions for symbol
await sugar.close_all_positions("EURUSD")

# Close all positions (all symbols)
await sugar.close_all_positions()
```

### Modificare una posizione

```python
# Modify SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modify only Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modify only Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Calcolare la dimensione della posizione

```python
# Calculate position size based on risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume per rischio 2% con SL di 20 pip: {volume:.2f} lot")

# Then use calculated volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Code (RetCode)

**Controlla sempre returned_code dopo le operazioni di trading!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Build request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price will be filled by broker)
    # ... other fields
)

result = await service.place_order(request)

# Check RetCode
if result.returned_code == 10009:  # Success for market orders
    print(f"[OK] Ordine aperto: #{result.order}")
elif result.returned_code == 10008:  # Success for pending orders
    print(f"[OK] Ordine pendente piazzato: #{result.order}")
else:
    print(f"[X] Ordine fallito: {result.comment} (codice {result.returned_code})")
```

**RetCode comuni:**

- `10009` - Ordine a mercato eseguito con successo
- `10008` - Ordine pendente piazzato con successo
- `10019` - Denaro insufficiente (margine insufficiente)
- `10016` - Stop non validi (SL/TP troppo vicini al prezzo)
- `10018` - Mercato chiuso

Elenco completo: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Gestione degli error

PyMT5 usa le eccezioni Python per la gestione degli error:

### 1. Error di connessione/rete

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Errore di connessione o di rete: {e}")
    return
```

### 2. Error delle operazioni di trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Operazione rifiutata: {result.comment}")
```

**Controlla sempre ENTRAMBI!**

### Pattern consigliato:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Successo: Ordine #{result.order}")
    else:
        print(f"[X] Fallito: {result.comment} (codice: {result.returned_code})")

except Exception as e:
    print(f"[X] Errore: {e}")
```

## 📝 Documentazione

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Riferimento API completo (43 metodi)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Wrapper di livello intermedio (37 metodi)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - API Sugar di alto livello (62 metodi + 7 proprietà)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Tutti gli ENUM in un unico posto

## 🔑 Configurazione

La configurazione viene letta da `examples/0_common/settings.json` da `load_settings()` — è l'unica config che gli esempi usano (non c'è un livello `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Obbligatori: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` è opzionale — ricade sulla variabile d'ambiente `MRPC_API_KEY`, poi su `"TRIAL"`.

Vedi [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) per il loader.

## Suggerimenti

1. **Inizia semplice** - Togli il commento a un esempio alla volta

2. **Usa l'API Sugar** - Metodi come `buy_market_with_pips()` e 
`calculate_position_size()` sono più facili del basso livello

3. **Controlla returned_code** - Valida sempre le operazioni di trading (10009 = successo)

4. **Testa sulla demo** - Assicurati di usare prima un account demo!

5. **Leggi la documentazione** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) spiega tutti i codici di error

6. **Usa async/await** - Tutti i metodi sono asincroni

7. **Type hint** - Usa l'autocompletamento dell'IDE per una migliore esperienza di sviluppo

8. **Controlla gli esempi** - Vedi la cartella `examples/` per 15+ esempi funzionanti

## Errori comuni

[X] **Dimenticato di usare await**
```python
balance = sugar.get_balance()  # DON'T forget await!
```

[+] **Usa sempre await**
```python
balance = await sugar.get_balance()
```

[X] **Non controllare le eccezioni**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # No try/except!
```

[+] **Gestisci sempre le eccezioni**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ordine aperto: #{ticket}")
except Exception as e:
    print(f"Errore: {e}")
```

[X] **Non controllare returned_code**
```python
result = await service.place_order(request)
# Assuming it's success!
```

[+] **Controlla returned_code per le operazioni di trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Operazione fallita: {result.comment}")
    return
```

## Ottenere aiuto

- **Tipi protobuf**: controlla la cartella `package/MetaRpcMT5/` per tutte le definizioni protobuf
- **Codici di error**: vedi [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Esempi**: controlla la cartella `examples/` per codice funzionante
- **Documentazione API**: vedi la cartella docs per il riferimento completo

## Esempio: strategia di trading completa

Ecco un esempio completo che dimostra una corretta gestione degli error:

```python
async def run_user_code():
    """Your sandbox function - write your code here!"""

    try:
        # Load configuration
        config = load_settings()
    except Exception as e:
        print(f"Errore di configurazione: {e}")
        return

    try:
        # Connect to MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Errore di connessione: {e}")
        return

    # Create service and sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Get account information
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Errore di saldo: {e}")
        return

    # Calculate position size based on risk (1% with 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Errore di dimensionamento della posizione: {e}")
        return

    # Open position with calculated volume
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Posizione aperta: #{ticket} con {volume:.2f} lot")
    except Exception as e:
        print(f"Errore dell'ordine: {e}")
        return

    print("Esecuzione della strategia completata!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Buon trading!**
