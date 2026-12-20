# Piazzare un ordine SELL LIMIT (`sell_limit`)

> **Metodo Sugar:** piazza un ordine pendente SELL LIMIT per vendere al di sopra del prezzo corrente.

**Informazioni sull'API:**

* **Metodo:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def sell_limit(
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
| `price` | `float` | Sì | `0.0` | Prezzo limite (deve essere AL DI SOPRA del BID corrente) |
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

- Crea un ordine pendente SELL LIMIT
- L'ordine si attiva quando il prezzo BID sale al livello specificato
- Si converte automaticamente in una posizione SELL quando viene attivato
- L'ordine resta pendente finché non viene attivato o annullato

**Comportamenti chiave:**

- Il prezzo del SELL LIMIT deve essere AL DI SOPRA del BID corrente
- L'ordine viene eseguito solo al prezzo specificato o migliore
- Usato per vendere a un prezzo più alto (sell the rally)
- Non usa lo slippage (l'ordine limite viene eseguito al prezzo esatto)

---

## ⚡ Sotto il cofano

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar chiama Service.place_order() con la richiesta
3. Il Service inoltra ad Account.order_send()
4. L'Account invia la richiesta gRPC al terminale
5. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
6. Restituisce il ticket dell'ordine da result.order
7. L'ordine resta pendente nel terminale finché il prezzo non viene raggiunto

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `sell_limit()` quando:**

- Vuoi vendere a un prezzo più alto (attendi un rally)
- Pianifichi l'ingresso prima che il prezzo raggiunga il livello
- Ti aspetti che il prezzo salga e poi scenda (sell the top)
- Implementi una strategia sell the rally

**Non usarlo quando:**

- Ti serve una posizione immediata (usa `sell_market()`)
- Vuoi vendere al di sotto del prezzo corrente (usa `sell_stop()`)
- Il prezzo potrebbe non raggiungere mai il livello limite (considera un ordine a mercato)

---

## 🔗 Esempi

### Esempio 1: ordine Sell Limit di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID corrente: 1.0850
    # Piazza un SELL LIMIT a 1.0860 (sopra il prezzo corrente)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Vendita sul rialzo a 1.0860"
    )

    print(f"Ordine SELL LIMIT piazzato: #{ticket}")

# Output:
# Ordine SELL LIMIT piazzato: #123456792
```

### Esempio 2: target di take profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri prima una posizione BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Posizione BUY: #{buy_ticket}")

    # Imposta ordini SELL LIMIT come target di profitto
    # Prezzo corrente: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP a {price}"
        )
        print(f"Target di profitto #{ticket} a {price}")
```

### Esempio 3: vendita a un livello di resistenza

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

    # Livello di resistenza noto
    resistance = 1.0900

    # Prezzo corrente
    bid = await sugar.get_bid()

    # Piazza l'ordine solo se sotto la resistenza
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Vendita in resistenza"
        )
        print(f"SELL LIMIT in resistenza {resistance}: #{ticket}")

        # Distanza dalla resistenza
        pips_away = (resistance - bid) / 0.0001
        print(f"La resistenza è a {pips_away:.1f} pips di distanza")
    else:
        print("Già sopra il livello di resistenza")
```

---

## Insidie comuni

**Insidia 1: prezzo al di sotto del BID corrente**
```python
# ERRORE: il SELL LIMIT deve essere AL DI SOPRA del prezzo corrente
# BID corrente: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Sotto il prezzo corrente
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Soluzione:** assicurati che il prezzo limite sia al di sopra del BID corrente
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (sopra il corrente)
ticket = await sugar.sell_limit(price=limit_price)
```

**Insidia 2: confonderlo con la chiusura di un BUY**
```python
# SBAGLIATO: pensare che un SELL LIMIT chiuda una posizione BUY
buy_ticket = await sugar.buy_market()

# Questo NON chiude la posizione BUY
# Crea un NUOVO ordine pendente SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Per chiudere la posizione BUY, usa:
await sugar.close_position(buy_ticket)
```

**Insidia 3: troppo lontano dal prezzo corrente**
```python
# L'ordine potrebbe non essere mai eseguito se il prezzo è troppo lontano
bid = await sugar.get_bid()  # 1.0850

# Piazzandolo 500 pips sopra (potrebbe non arrivarci mai)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# L'ordine resta pendente a tempo indeterminato
```

**Soluzione:** usa target di prezzo realistici
```python
bid = await sugar.get_bid()

# Target ragionevole: 20-50 pips sopra
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Consigli dei professionisti

**Consiglio 1: strategia di vendita a griglia**
```python
# Piazza più ordini SELL LIMIT sopra il prezzo corrente
bid = await sugar.get_bid()

# Crea una griglia ogni 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Vendita grid {i}"
    )
    print(f"Livello grid {i}: {price}")
```

**Consiglio 2: combinalo con supporti/resistenze**
```python
# Analisi tecnica: piazza l'ordine in resistenza
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Piazza un SELL LIMIT alla resistenza più vicina sopra
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistenza a {level}"
        )
        print(f"Ordine piazzato in resistenza: {level}")
        break
```

---

## 📚 Vedi anche

- [buy_limit](buy_limit.md) - Piazza un ordine pendente BUY LIMIT
- [sell_stop](sell_stop.md) - Piazza un ordine pendente SELL STOP
- [sell_market](sell_market.md) - Apre immediatamente una posizione SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT con SL/TP
