# Piazzare un ordine BUY LIMIT (`buy_limit`)

> **Metodo Sugar:** piazza un ordine pendente BUY LIMIT per acquistare al di sotto del prezzo corrente.

**Informazioni sull'API:**

* **Metodo:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Simbolo di trading (usa quello predefinito se non specificato) |
| `volume` | `float` | No | `0.01` | Volume dell'ordine in lots |
| `price` | `float` | Sì | `0.0` | Prezzo limite (deve essere AL DI SOTTO dell'ASK corrente) |
| `comment` | `str` | No | `""` | Commento dell'ordine (visibile nel terminale) |
| `magic` | `int` | No | `0` | Magic number per l'identificazione dell'ordine |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di ticket dell'ordine (identificatore univoco) |

**Solleva:**

- `ValueError` se il simbolo non è specificato e non ne è impostato uno predefinito
- `RuntimeError` se il piazzamento dell'ordine fallisce (returned_code != 10009)

---

## 🏛️ Essenziale

**Cosa fa:**

- Crea un ordine pendente BUY LIMIT
- L'ordine si attiva quando il prezzo ASK scende al livello specificato
- Si converte automaticamente in una posizione BUY quando viene attivato
- L'ordine resta pendente finché non viene attivato o annullato

**Comportamenti chiave:**

- Il prezzo del BUY LIMIT deve essere AL DI SOTTO dell'ASK corrente
- L'ordine viene eseguito solo al prezzo specificato o migliore
- Usato per acquistare a un prezzo più basso (buy the dip)
- Non usa lo slippage (l'ordine limite viene eseguito al prezzo esatto)

---

## ⚡ Sotto il cofano

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar chiama Service.place_order() con la richiesta
3. Il Service inoltra ad Account.order_send()
4. L'Account invia la richiesta gRPC al terminale
5. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
6. Restituisce il ticket dell'ordine da result.order
7. L'ordine resta pendente nel terminale finché il prezzo non viene raggiunto

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `buy_limit()` quando:**

- Vuoi acquistare a un prezzo più basso (attendi un pullback)
- Pianifichi l'ingresso prima che il prezzo raggiunga il livello
- Vuoi evitare di pagare lo spread su un'esecuzione immediata
- Implementi una strategia buy the dip

**Non usarlo quando:**

- Ti serve una posizione immediata (usa `buy_market()`)
- Vuoi acquistare al di sopra del prezzo corrente (usa `buy_stop()`)
- Il prezzo potrebbe non raggiungere mai il livello limite (considera un ordine a mercato)

---

## 🔗 Esempi

### Esempio 1: ordine Buy Limit di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK corrente: 1.0850
    # Piazza un BUY LIMIT a 1.0840 (sotto il prezzo corrente)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Acquisto sul ribasso a 1.0840"
    )

    print(f"Ordine BUY LIMIT piazzato: #{ticket}")

# Output:
# Ordine BUY LIMIT piazzato: #123456791
```

### Esempio 2: più ordini limite (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prezzo corrente: 1.0850
    # Piazza ordini BUY LIMIT a più livelli
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Acquisto grid a {price}"
        )
        tickets.append(ticket)
        print(f"Ordine #{ticket} a {price}")

    print(f"Totale ordini piazzati: {len(tickets)}")
```

### Esempio 3: ordine limite condizionale

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni il prezzo corrente
    ask = await sugar.get_ask()

    # Piazza il limite 20 pips sotto il prezzo corrente
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips sotto

    # Verifica che il prezzo sia ragionevole
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limite 20 pips sotto"
        )
        print(f"BUY LIMIT impostato a {limit_price}")
    else:
        print("Prezzo limite calcolato non valido")
```

---

## Insidie comuni

**Insidia 1: prezzo al di sopra dell'ASK corrente**
```python
# ERRORE: il BUY LIMIT deve essere AL DI SOTTO del prezzo corrente
# ASK corrente: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Sopra il prezzo corrente
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Soluzione:** assicurati che il prezzo limite sia al di sotto dell'ASK corrente
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (sotto il corrente)
ticket = await sugar.buy_limit(price=limit_price)
```

**Insidia 2: formato di prezzo errato**
```python
# ERRORE: usare i pips invece del prezzo
ticket = await sugar.buy_limit(price=20)  # SBAGLIATO: 20 non è un prezzo
```

**Soluzione:** usa il prezzo reale, non i pips
```python
# Ottieni prima il prezzo corrente
ask = await sugar.get_ask()  # 1.0850

# Calcola il prezzo target
target = ask - 0.0020  # 20 pips sotto per EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Consigli dei professionisti

**Consiglio 1: usa le cifre del simbolo per la precisione del prezzo**
```python
# Assicurati che il prezzo abbia il numero corretto di decimali
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Arrotonda il prezzo limite alle cifre del simbolo
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Consiglio 2: monitora gli ordini pendenti**
```python
# Piazza l'ordine limite
ticket = await sugar.buy_limit(price=1.0840)

# Controlla se l'ordine è ancora pendente o eseguito
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ordine {ticket} ancora pendente")
        break
else:
    print(f"Ordine {ticket} eseguito (diventato posizione)")
```

**Consiglio 3: combinalo con uno Stop Loss**
```python
# Piazza l'ordine limite, poi modificalo con lo SL una volta eseguito
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Attendi che l'ordine venga eseguito (diventa posizione)
# Poi aggiungi lo stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL di 20 pips
    )
except ValueError:
    print("Ordine non ancora eseguito")
```

---

## 📚 Vedi anche

- [sell_limit](sell_limit.md) - Piazza un ordine pendente SELL LIMIT
- [buy_stop](buy_stop.md) - Piazza un ordine pendente BUY STOP
- [buy_market](buy_market.md) - Apre immediatamente una posizione BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT con SL/TP
