# Piazzare un ordine BUY STOP (`buy_stop`)

> **Metodo Sugar:** piazza un ordine pendente BUY STOP per acquistare al di sopra del prezzo corrente (ingresso su breakout).

**Informazioni sull'API:**

* **Metodo:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def buy_stop(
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
| `price` | `float` | Sì | `0.0` | Prezzo stop (deve essere AL DI SOPRA dell'ASK corrente) |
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

- Crea un ordine pendente BUY STOP
- L'ordine si attiva quando il prezzo ASK sale al livello specificato
- Si converte automaticamente in una posizione BUY quando viene attivato
- L'ordine resta pendente finché non viene attivato o annullato

**Comportamenti chiave:**

- Il prezzo del BUY STOP deve essere AL DI SOPRA dell'ASK corrente
- Usato per il trading su breakout (acquisto quando il prezzo rompe una resistenza)
- Viene eseguito a mercato una volta raggiunto il prezzo stop (non al prezzo esatto)
- Utile per le strategie trend following

---

## ⚡ Sotto il cofano

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_BUY_STOP
2. Sugar chiama Service.place_order() con la richiesta
3. Il Service inoltra ad Account.order_send()
4. L'Account invia la richiesta gRPC al terminale
5. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
6. Restituisce il ticket dell'ordine da result.order
7. L'ordine resta pendente finché il prezzo non raggiunge il livello stop

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `buy_stop()` quando:**

- Operi sui breakout al di sopra di una resistenza
- Segui un trend rialzista (acquisto sul momentum)
- Vuoi entrare solo se il prezzo conferma la direzione
- Implementi strategie di breakout

**Non usarlo quando:**

- Ti serve una posizione immediata (usa `buy_market()`)
- Vuoi acquistare a un prezzo più basso (usa `buy_limit()`)
- Il prezzo potrebbe invertire prima di raggiungere lo stop
- In un mercato laterale (falsi breakout)

---

## 🔗 Esempi

### Esempio 1: ingresso su breakout di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK corrente: 1.0850
    # Resistenza a 1.0870
    # Piazza un BUY STOP sopra la resistenza
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Acquisto breakout a 1.0875"
    )

    print(f"Ordine BUY STOP piazzato: #{ticket}")

# Output:
# Ordine BUY STOP piazzato: #123456793
```

### Esempio 2: più livelli di breakout

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prezzo corrente: 1.0850
    # Livelli di resistenza chiave
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Piazza un BUY STOP leggermente sopra ogni resistenza
        stop_price = resistance + 0.0005  # 5 pips sopra

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP a {stop_price}: #{ticket}")

    print(f"Totale ordini di breakout: {len(tickets)}")
```

### Esempio 3: trend following con BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni il massimo corrente
    ask = await sugar.get_ask()

    # Piazza un BUY STOP 20 pips sopra il prezzo corrente
    # (entra solo se il trend rialzista continua)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips sopra

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Conferma del trend"
    )

    print(f"BUY STOP a {stop_price} (conferma il trend rialzista)")
    print(f"Ordine: #{ticket}")
```

---

## Insidie comuni

**Insidia 1: prezzo al di sotto dell'ASK corrente**
```python
# ERRORE: il BUY STOP deve essere AL DI SOPRA del prezzo corrente
# ASK corrente: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Sotto il prezzo corrente
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Soluzione:** assicurati che il prezzo stop sia al di sopra dell'ASK corrente
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (sopra il corrente)
ticket = await sugar.buy_stop(price=stop_price)
```

**Insidia 2: confondere BUY STOP con BUY LIMIT**
```python
# BUY LIMIT: acquisto AL DI SOTTO del prezzo corrente (prezzo migliore)
# BUY STOP: acquisto AL DI SOPRA del prezzo corrente (breakout)

# Prezzo corrente: 1.0850

# LIMIT: acquista se il prezzo scende a 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: acquista se il prezzo sale a 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Insidia 3: falsi breakout**
```python
# Il prezzo tocca il livello stop e poi inverte
# L'ordine si attiva a 1.0870, poi il prezzo scende a 1.0850
# Risultato: perdita immediata

# Ordine stop piazzato a 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Il prezzo sale a 1.0871 (attiva l'ordine)
# Il prezzo ritorna a 1.0850 (perdita)
```

**Soluzione:** piazza lo stop oltre un livello significativo con un margine
```python
# Aggiungi un margine oltre la resistenza
resistance = 1.0870
buffer = 0.0005  # Margine di 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Consigli dei professionisti

**Consiglio 1: combinalo con uno Stop Loss**
```python
# Piazza un BUY STOP con un piano di SL immediato
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips sotto l'ingresso

# Piazza l'ordine
ticket = await sugar.buy_stop(price=stop_price)

# Dopo l'esecuzione dell'ordine (diventa posizione), aggiungi lo SL
# Monitora e modifica una volta aperta la posizione
```

**Consiglio 2: usalo con il massimo giornaliero**
```python
# Strategia di breakout: acquista sopra il massimo di ieri
yesterday_high = 1.0865

# Piazza un BUY STOP 5 pips sopra
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Sopra il massimo di ieri"
)
```

---

## 📚 Vedi anche

- [sell_stop](sell_stop.md) - Piazza un ordine pendente SELL STOP
- [buy_limit](buy_limit.md) - Piazza un ordine pendente BUY LIMIT
- [buy_market](buy_market.md) - Apre immediatamente una posizione BUY
