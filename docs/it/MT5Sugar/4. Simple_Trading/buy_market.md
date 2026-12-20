# Aprire una posizione BUY a mercato (`buy_market`)

> **Metodo Sugar:** apre una posizione BUY al prezzo di mercato corrente in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Restituisce:** il numero di ticket della posizione (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Simbolo di trading (usa quello predefinito se non specificato) |
| `volume` | `float` | No | `0.01` | Volume della posizione in lots |
| `comment` | `str` | No | `""` | Commento dell'ordine (visibile nel terminale) |
| `magic` | `int` | No | `0` | Magic number per l'identificazione dell'ordine |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di ticket della posizione (identificatore univoco) |

**Solleva:**

- `ValueError` se il simbolo non è specificato e non ne è impostato uno predefinito
- `RuntimeError` se l'esecuzione dell'ordine fallisce (returned_code != 10009)

---

## 🏛️ Essenziale

**Cosa fa:**

- Recupera il prezzo ASK corrente dal terminale
- Crea una richiesta di ordine BUY a mercato
- Esegue l'ordine con una tolleranza di slippage di 10 points
- Restituisce il numero di ticket in caso di successo

**Comportamenti chiave:**

- BUY = profitto quando il prezzo SALE
- Usa il prezzo ASK (prezzo più alto)
- Slippage predefinito: 10 points
- Solleva un'eccezione se l'ordine fallisce
- La posizione si apre immediatamente a mercato

---

## ⚡ Sotto il cofano

```
MT5Sugar.buy_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar recupera il tick corrente tramite il livello Service
2. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_BUY
3. Sugar chiama Service.place_order() con la richiesta
4. Il Service inoltra ad Account.order_send()
5. L'Account invia la richiesta gRPC al terminale
6. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
7. Restituisce il numero di ticket da result.order

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `buy_market()` quando:**

- Ti aspetti che il prezzo SALGA
- Hai bisogno di un'esecuzione immediata della posizione
- Non ti servono Stop Loss o Take Profit (ingresso semplice)
- Costruisci strategie di trading di base

**Non usarlo quando:**

- Ti servono SL/TP all'ingresso (usa `buy_market_with_sltp()`)
- Vuoi entrare a un prezzo specifico (usa `buy_limit()` o `buy_stop()`)
- Il mercato è chiuso o illiquido
- Il prezzo si muove troppo rapidamente (considera gli ordini pendenti)

---

## 🔗 Esempi

### Esempio 1: posizione BUY di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione BUY con il volume predefinito (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Posizione aperta: #{ticket}")

# Output:
# Posizione aperta: #123456789
```

### Esempio 2: BUY con parametri personalizzati

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione BUY di 0.1 lot su GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Ingresso trend rialzista",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Esempio 3: gestione degli errori

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Successo! Ticket: {ticket}")

        # Ottieni il saldo corrente dopo l'operazione
        balance = await sugar.get_balance()
        print(f"Nuovo saldo: ${balance}")

    except RuntimeError as e:
        print(f"Ordine fallito: {e}")
        # Gestisci il fallimento (ad es. margine insufficiente, mercato chiuso)
```

---

## Insidie comuni

**Insidia 1: nessun simbolo specificato**
```python
# ERRORE: nessun simbolo predefinito impostato
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Solleva ValueError
```

**Soluzione:** imposta sempre un simbolo predefinito o passalo esplicitamente
```python
# Opzione 1: imposta il simbolo predefinito
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opzione 2: passalo esplicitamente
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Insidia 2: margine insufficiente**
```python
# ERRORE: tentativo di aprire una posizione più grande di quanto consenta il margine del conto
try:
    ticket = await sugar.buy_market(volume=10.0)  # Troppo grande
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Soluzione:** controlla il margine libero prima di operare
```python
free_margin = await sugar.get_free_margin()
# Calcola un volume sicuro in base al margine libero
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Insidia 3: mercato chiuso**
```python
# ERRORE: tentativo di operare durante il weekend o i festivi
try:
    ticket = await sugar.buy_market()  # Mercato chiuso
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Soluzione:** controlla gli orari di mercato o gestisci in modo controllato
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Mercato chiuso, si riproverà più tardi")
    else:
        raise
```

---

## Consigli dei professionisti

**Consiglio 1: salva il ticket per operazioni successive**
```python
# Apri la posizione e salva il ticket
ticket = await sugar.buy_market(volume=0.1)

# Più tardi: chiudi questa posizione specifica
await sugar.close_position(ticket)
```

**Consiglio 2: usa i magic number per raggruppare le operazioni**
```python
# Le operazioni della strategia 1 usano magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Le operazioni della strategia 2 usano magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Chiudi solo le operazioni della strategia 1 filtrando per magic number
```

**Consiglio 3: controlla il prezzo prima di aprire**
```python
# Verifica che il prezzo di ingresso sia ragionevole
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Opera solo se lo spread è ragionevole
if spread < 0.0005:  # 5 pips per EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread troppo ampio: {spread}")
```

---

## 📚 Vedi anche

- [sell_market](sell_market.md) - Apre una posizione SELL a mercato
- [buy_limit](buy_limit.md) - Piazza un ordine pendente BUY LIMIT
- [buy_stop](buy_stop.md) - Piazza un ordine pendente BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Apre un BUY con SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Chiude la posizione per ticket
