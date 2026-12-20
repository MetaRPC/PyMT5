# Aprire una posizione SELL a mercato (`sell_market`)

> **Metodo Sugar:** apre una posizione SELL al prezzo di mercato corrente in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Restituisce:** il numero di ticket della posizione (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def sell_market(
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

- Recupera il prezzo BID corrente dal terminale
- Crea una richiesta di ordine SELL a mercato
- Esegue l'ordine con una tolleranza di slippage di 10 points
- Restituisce il numero di ticket in caso di successo

**Comportamenti chiave:**

- SELL = profitto quando il prezzo SCENDE
- Usa il prezzo BID (prezzo più basso)
- Slippage predefinito: 10 points
- Solleva un'eccezione se l'ordine fallisce
- La posizione si apre immediatamente a mercato

---

## ⚡ Sotto il cofano

```
MT5Sugar.sell_market()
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
2. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_SELL
3. Sugar chiama Service.place_order() con la richiesta
4. Il Service inoltra ad Account.order_send()
5. L'Account invia la richiesta gRPC al terminale
6. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
7. Restituisce il numero di ticket da result.order

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `sell_market()` quando:**

- Ti aspetti che il prezzo SCENDA
- Hai bisogno di un'esecuzione immediata della posizione
- Non ti servono Stop Loss o Take Profit (ingresso semplice)
- Costruisci strategie di trading di base

**Non usarlo quando:**

- Ti servono SL/TP all'ingresso (usa `sell_market_with_sltp()`)
- Vuoi entrare a un prezzo specifico (usa `sell_limit()` o `sell_stop()`)
- Il mercato è chiuso o illiquido
- Il prezzo si muove troppo rapidamente (considera gli ordini pendenti)

---

## 🔗 Esempi

### Esempio 1: posizione SELL di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione SELL con il volume predefinito (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Posizione aperta: #{ticket}")

# Output:
# Posizione aperta: #123456790
```

### Esempio 2: SELL con parametri personalizzati

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione SELL di 0.1 lot su GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Ingresso trend ribassista",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Esempio 3: strategia di hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Apri posizioni opposte per fare hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge aperto: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Monitora e chiudi il lato in profitto più tardi
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Hedging fallito: {e}")
```

---

## Insidie comuni

**Insidia 1: confondere BUY e SELL**
```python
# SBAGLIATO: pensare che SELL significhi "vendere per chiudere" una posizione
# SELL apre una NUOVA posizione che trae profitto dal calo del prezzo
ticket = await sugar.sell_market()  # Apre una nuova posizione SELL

# Per chiudere la posizione, usa invece close_position()
await sugar.close_position(ticket)
```

**Soluzione:** ricorda che SELL = apertura di una posizione short
```python
# Apri una posizione short (SELL)
sell_ticket = await sugar.sell_market()  # Profitto se il prezzo scende

# Chiudi quella posizione
await sugar.close_position(sell_ticket)
```

**Insidia 2: pensare all'ASK invece che al BID**
```python
# SELL usa il prezzo BID (più basso)
# Se i prezzi correnti sono: BID=1.08430, ASK=1.08445
# SELL si apre a 1.08430 (BID)
# Profitto se il prezzo scende sotto 1.08430
```

**Soluzione:** ricorda: SELL usa il BID, BUY usa l'ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL si apre al BID
sell_ticket = await sugar.sell_market()  # Si apre a 1.08430
```

**Insidia 3: aspettative errate sulla direzione del profitto**
```python
# SBAGLIATO: aspettarsi profitto quando il prezzo sale
ticket = await sugar.sell_market()
# Il prezzo va da 1.0843 → 1.0850
# Risultato: PERDITA (non profitto)

# CORRETTO: profitto quando il prezzo scende
ticket = await sugar.sell_market()
# Il prezzo va da 1.0843 → 1.0835
# Risultato: PROFITTO
```

---

## Consigli dei professionisti

**Consiglio 1: controlla il trend prima di un SELL**
```python
# Incrocio di medie mobili semplici per il trend
current_price = await sugar.get_bid()

# SELL quando il prezzo è sotto la media mobile (trend ribassista)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Consiglio 2: combinalo con il monitoraggio della posizione**
```python
import asyncio

# Apri un SELL e monitora il profitto
ticket = await sugar.sell_market(volume=0.1)

# Interroga il profitto della posizione finché il target non viene raggiunto
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # la posizione non è più aperta
    print(f"Profitto attuale: ${pos.profit:.2f}")

    # Chiudi se il target di profitto è raggiunto
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Consiglio 3: controlla lo spread prima di un SELL**
```python
# Assicurati di avere uno spread stretto prima di vendere
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips per EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread troppo ampio per SELL: {spread}")
```

---

## 📚 Vedi anche

- [buy_market](buy_market.md) - Apre una posizione BUY a mercato
- [sell_limit](sell_limit.md) - Piazza un ordine pendente SELL LIMIT
- [sell_stop](sell_stop.md) - Piazza un ordine pendente SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Apre un SELL con SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Chiude la posizione per ticket
