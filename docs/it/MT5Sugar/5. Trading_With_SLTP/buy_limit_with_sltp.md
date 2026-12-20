# Piazzare un BUY LIMIT con SL/TP (`buy_limit_with_sltp`)

> **Metodo Sugar:** piazza un ordine pendente BUY LIMIT con Stop Loss e Take Profit.

**Informazioni sull'API:**

* **Metodo:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | No | `None` | Prezzo dello Stop Loss (prezzo assoluto) |
| `tp` | `Optional[float]` | No | `None` | Prezzo del Take Profit (prezzo assoluto) |
| `sl_pips` | `Optional[float]` | No | `None` | Stop Loss in pips dall'ingresso (alternativa a sl) |
| `tp_pips` | `Optional[float]` | No | `None` | Take Profit in pips dall'ingresso (alternativa a tp) |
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

- Piazza un ordine BUY LIMIT al di sotto del prezzo corrente
- Imposta SL/TP sull'ordine pendente
- Quando l'ordine viene eseguito, SL/TP si attivano automaticamente
- Supporta sia i prezzi assoluti sia i pips dall'ingresso

**Comportamenti chiave:**

- Il prezzo del BUY LIMIT deve essere AL DI SOTTO dell'ASK corrente
- SL/TP calcolati dal prezzo di ingresso (non dal prezzo corrente)
- BUY: SL sotto l'ingresso, TP sopra l'ingresso
- Il calcolo dei pips usa il prezzo di ingresso come riferimento
- L'ordine resta pendente finché il prezzo non viene raggiunto

---

## ⚡ Sotto il cofano

```
MT5Sugar.buy_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar valida il parametro del prezzo di ingresso
2. Se sono forniti sl_pips o tp_pips, recupera le informazioni del simbolo per il valore point
3. Calcola SL/TP dal prezzo di ingresso: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Costruisce OrderSendRequest con TMT5_ORDER_TYPE_BUY_LIMIT e SL/TP
5. Invia l'ordine tramite Service → Account → gRPC
6. Restituisce il ticket dell'ordine, l'ordine resta pendente

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `buy_limit_with_sltp()` quando:**

- Vuoi acquistare a un prezzo più basso con gestione automatica del rischio
- Pianifichi l'ingresso con SL/TP predefiniti
- Strategia buy the dip con protezione
- Imposti ordini prima che il mercato si muova

**Non usarlo quando:**

- Ti serve un ingresso immediato (usa `buy_market_with_sltp()`)
- Vuoi modificare SL/TP dopo l'esecuzione dell'ordine
- Il prezzo potrebbe non raggiungere mai il livello limite

---

## 🔗 Esempi

### Esempio 1: buy dip con protezione in pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK corrente: 1.0850
    # Piazza un BUY LIMIT a 1.0840 con SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips sotto l'ingresso 1.0840
        tp_pips=100,  # 100 pips sopra l'ingresso 1.0840
        comment="Acquisto sul ribasso protetto"
    )

    print(f"Ordine BUY LIMIT: #{ticket} a 1.0840")
    print(f"Una volta eseguito: SL=1.0790, TP=1.0940")
```

### Esempio 2: ingresso a un livello di supporto

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Supporto a 1.0820
    support = 1.0820

    # Piazza un BUY LIMIT al supporto con SL/TP assoluti
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips sotto il supporto
        tp=support + 0.0100,  # TP 100 pips sopra
        comment="Rimbalzo sul supporto"
    )

    print(f"Ordine al supporto {support}: #{ticket}")
```

### Esempio 3: grid trading con protezione

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK corrente: 1.0850
    # Piazza una griglia di ordini BUY LIMIT sotto
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} a {entry_price}"
        )
        tickets.append(ticket)
        print(f"Ordine grid #{ticket} a {entry_price}")

    print(f"Totale ordini grid: {len(tickets)}")
```

---

## Insidie comuni

**Insidia 1: usare il prezzo corrente per il calcolo di SL/TP**
```python
# SBAGLIATO: calcolare SL/TP dal prezzo corrente
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERRORE: SL/TP dovrebbero essere relativi all'ingresso (1.0840), non al corrente (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # SBAGLIATO: basato sul prezzo corrente
    tp=ask + 0.0100   # SBAGLIATO: basato sul prezzo corrente
)
```

**Soluzione:** calcola SL/TP dal prezzo di ingresso o usa i pips
```python
entry_price = 1.0840

# Opzione 1: usa i pips (calcolo automatico dall'ingresso)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opzione 2: calcola dal prezzo di ingresso
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Dall'ingresso
    tp=entry_price + 0.0100   # Dall'ingresso
)
```

**Insidia 2: prezzo di ingresso al di sopra dell'ASK corrente**
```python
# ERRORE: il BUY LIMIT deve essere AL DI SOTTO del prezzo corrente
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Sopra l'ASK corrente
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Soluzione:** assicurati che il prezzo limite sia sotto l'ASK corrente
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (sotto)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Insidia 3: dimenticare la direzione di SL/TP**
```python
# ERRORE: SL sopra l'ingresso, TP sotto l'ingresso (al contrario!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # SBAGLIATO: sopra l'ingresso
    tp=1.0830   # SBAGLIATO: sotto l'ingresso
)
```

**Soluzione:** BUY = SL sotto, TP sopra
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Sotto l'ingresso
    tp=entry + 0.0100   # Sopra l'ingresso
)
```

---

## Consigli dei professionisti

**Consiglio 1: usa i pips per ordini puliti**
```python
# I pips calcolano automaticamente SL/TP corretti dall'ingresso
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Sarà 1.0790
    tp_pips=100,  # Sarà 1.0940
    comment="Setup pulito"
)
```

**Consiglio 2: piazza gli ordini in anticipo rispetto a livelli noti**
```python
# Calendario economico: supporto a 1.0820
# Piazza l'ordine prima che il mercato raggiunga il livello
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-piazzato al supporto"
)
# L'ordine attende finché il prezzo non scende a 1.0820
```

**Consiglio 3: controlla lo stato dell'ordine più tardi**
```python
# Piazza l'ordine
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Più tardi: controlla se è stato eseguito
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Ordine #{ticket} eseguito e ora è una posizione")
        break

if not filled:
    print(f"Ordine #{ticket} ancora pendente")
```

---

## 📚 Vedi anche

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT con SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY a mercato con SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT senza SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifica SL/TP dopo l'esecuzione
