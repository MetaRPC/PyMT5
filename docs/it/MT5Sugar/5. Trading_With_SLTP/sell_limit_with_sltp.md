# Piazzare un SELL LIMIT con SL/TP (`sell_limit_with_sltp`)

> **Metodo Sugar:** piazza un ordine pendente SELL LIMIT con Stop Loss e Take Profit.

**Informazioni sull'API:**

* **Metodo:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Sì | `0.0` | Prezzo limite (deve essere AL DI SOPRA del BID corrente) |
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

- Piazza un ordine SELL LIMIT al di sopra del prezzo corrente
- Imposta SL/TP sull'ordine pendente
- Quando l'ordine viene eseguito, SL/TP si attivano automaticamente
- Supporta sia i prezzi assoluti sia i pips dall'ingresso

**Comportamenti chiave:**

- Il prezzo del SELL LIMIT deve essere AL DI SOPRA del BID corrente
- SL/TP calcolati dal prezzo di ingresso (non dal prezzo corrente)
- SELL: SL sopra l'ingresso, TP sotto l'ingresso
- Il calcolo dei pips usa il prezzo di ingresso come riferimento
- L'ordine resta pendente finché il prezzo non viene raggiunto

---

## ⚡ Sotto il cofano

```
MT5Sugar.sell_limit_with_sltp()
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
3. Calcola SL/TP dal prezzo di ingresso: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Costruisce OrderSendRequest con TMT5_ORDER_TYPE_SELL_LIMIT e SL/TP
5. Invia l'ordine tramite Service → Account → gRPC
6. Restituisce il ticket dell'ordine, l'ordine resta pendente

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `sell_limit_with_sltp()` quando:**

- Vuoi vendere a un prezzo più alto con gestione automatica del rischio
- Pianifichi l'ingresso con SL/TP predefiniti
- Strategia sell the rally con protezione
- Imposti ordini prima che il mercato si muova

**Non usarlo quando:**

- Ti serve un ingresso immediato (usa `sell_market_with_sltp()`)
- Vuoi modificare SL/TP dopo l'esecuzione dell'ordine
- Il prezzo potrebbe non raggiungere mai il livello limite

---

## 🔗 Esempi

### Esempio 1: sell rally con protezione in pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID corrente: 1.0850
    # Piazza un SELL LIMIT a 1.0870 con SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips sopra l'ingresso 1.0870
        tp_pips=100,  # 100 pips sotto l'ingresso 1.0870
        comment="Vendita sul rialzo protetta"
    )

    print(f"Ordine SELL LIMIT: #{ticket} a 1.0870")
    print(f"Una volta eseguito: SL=1.0920, TP=1.0770")
```

### Esempio 2: ingresso a un livello di resistenza

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Resistenza a 1.0900
    resistance = 1.0900

    # Piazza un SELL LIMIT alla resistenza con SL/TP assoluti
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips sopra la resistenza
        tp=resistance - 0.0100,  # TP 100 pips sotto
        comment="Rifiuto della resistenza"
    )

    print(f"Ordine in resistenza {resistance}: #{ticket}")
```

### Esempio 3: scala di target di profitto

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri prima una posizione SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Poi piazza ordini SELL LIMIT come target di profitto
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: chiudi 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: chiudi 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: chiudi 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target a {entry}"
        )
        tickets.append(ticket)
        print(f"Target di profitto #{ticket} a {entry}")
```

---

## Insidie comuni

**Insidia 1: prezzo di ingresso al di sotto del BID corrente**
```python
# ERRORE: il SELL LIMIT deve essere AL DI SOPRA del prezzo corrente
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Sotto il BID corrente
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Soluzione:** assicurati che il prezzo limite sia sopra il BID corrente
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (sopra)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Insidia 2: direzione SL/TP errata per un SELL**
```python
# ERRORE: SL sotto l'ingresso, TP sopra l'ingresso (al contrario!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # SBAGLIATO: sotto l'ingresso
    tp=1.0900   # SBAGLIATO: sopra l'ingresso
)
```

**Soluzione:** SELL = SL sopra, TP sotto
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Sopra l'ingresso (1.0920)
    tp=entry - 0.0100   # Sotto l'ingresso (1.0770)
)
```

**Insidia 3: calcolare dal prezzo corrente invece che dall'ingresso**
```python
# SBAGLIATO: SL/TP relativi al corrente, non all'ingresso
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # SBAGLIATO: dal corrente (1.0900)
    tp=bid - 0.0100   # SBAGLIATO: dal corrente (1.0750)
)
# Quando l'ordine viene eseguito a 1.0870, lo SL è distante solo 30 pips!
```

**Soluzione:** usa i pips o calcola dal prezzo di ingresso
```python
entry = 1.0870

# Opzione 1: usa i pips (automatico)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips dall'ingresso
    tp_pips=100   # 100 pips dall'ingresso
)

# Opzione 2: calcola dall'ingresso
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Dall'ingresso
    tp=entry - 0.0100   # Dall'ingresso
)
```

---

## Consigli dei professionisti

**Consiglio 1: piazza gli ordini in anticipo a livelli chiave**
```python
# Piazza gli ordini prima che il mercato raggiunga la resistenza
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R a {resistance}"
    )
    tickets.append(ticket)

print(f"Piazzati {len(tickets)} ordini in resistenza")
```

**Consiglio 2: SL dinamico in base alla distanza dall'ingresso**
```python
# SL più stretto per target più vicini
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Target vicino = SL stretto
    (1.0880, 40),  # Target medio = SL medio
    (1.0900, 50)   # Target lontano = SL più ampio
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Ingresso {entry}, SL {sl_pips}"
    )
```

**Consiglio 3: combinalo con lo scaling delle posizioni**
```python
# Apri una piccola posizione, aggiungine altre con ordini limite
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Aggiungi altro se il prezzo sale alla resistenza
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips sopra
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Posizione aggiuntiva"
)

print(f"Iniziale: #{initial}, Aggiuntiva: #{add_on}")
```

---

## 📚 Vedi anche

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT con SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL a mercato con SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT senza SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifica SL/TP dopo l'esecuzione
