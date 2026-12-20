# Aprire una posizione SELL con SL/TP (`sell_market_with_sltp`)

> **Metodo Sugar:** apre una posizione SELL a mercato con Stop Loss e Take Profit in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Restituisce:** il numero di ticket della posizione (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | No | `0.01` | Volume della posizione in lots |
| `sl` | `Optional[float]` | No | `None` | Prezzo dello Stop Loss (prezzo assoluto) |
| `tp` | `Optional[float]` | No | `None` | Prezzo del Take Profit (prezzo assoluto) |
| `sl_pips` | `Optional[float]` | No | `None` | Stop Loss in pips (alternativa a sl) |
| `tp_pips` | `Optional[float]` | No | `None` | Take Profit in pips (alternativa a tp) |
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

- Apre una posizione SELL al prezzo BID corrente
- Imposta automaticamente Stop Loss e Take Profit
- Supporta sia i prezzi assoluti sia la notazione in pips
- Calcola SL/TP dai pips usando il valore point del simbolo

**Comportamenti chiave:**

- SELL: SL sopra l'ingresso, TP sotto l'ingresso
- Può usare prezzi assoluti (sl, tp) OPPURE pips (sl_pips, tp_pips)
- Calcolo dei pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Recupera le informazioni del simbolo se si usano i pips
- Slippage predefinito: 10 points

---

## ⚡ Sotto il cofano

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar recupera il tick corrente (prezzo BID)
2. Se sono forniti sl_pips o tp_pips, recupera le informazioni del simbolo per il valore point
3. Calcola i prezzi SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Costruisce OrderSendRequest con i campi stop_loss e take_profit
5. Invia l'ordine tramite Service → Account → gRPC
6. Restituisce il numero di ticket in caso di successo

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `sell_market_with_sltp()` quando:**

- Ti serve la gestione del rischio fin dall'ingresso (SL/TP necessari)
- Vuoi impostare SL/TP in pips (più facile che calcolare i prezzi)
- Implementi strategie automatiche con rischio/rendimento fisso
- Ti aspetti un calo del prezzo con un rischio definito

**Non usarlo quando:**

- Vuoi aggiungere SL/TP più tardi (usa `sell_market()` e poi `modify_position_sltp()`)
- Ti serve una logica complessa di modifica degli ordini
- SL/TP non sono necessari all'inizio

---

## 🔗 Esempi

### Esempio 1: usando i pips (consigliato)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri un SELL con SL di 50 pips e TP di 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips sopra l'ingresso
        tp_pips=100,  # Take Profit 100 pips sotto l'ingresso
        comment="1:2 rischio/rendimento"
    )

    print(f"Posizione SELL aperta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posizione SELL aperta: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Esempio 2: usando prezzi assoluti

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni il prezzo corrente
    bid = await sugar.get_bid()  # 1.0850

    # Apri un SELL con prezzi SL/TP specifici
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss a 1.0900 (sopra l'ingresso)
        tp=1.0750,  # Take Profit a 1.0750 (sotto l'ingresso)
        comment="Livelli di resistenza/supporto"
    )

    print(f"SELL a {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Esempio 3: strategia su trend ribassista

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Controlla se si è in trend ribassista (semplificato)
    bid = await sugar.get_bid()

    # Apri un SELL aspettandoti la continuazione
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop stretto
        tp_pips=120,  # rendimento 3x
        comment="Continuazione del trend ribassista"
    )

    print(f"Posizione SELL: #{ticket}")
    print(f"Rischio/Rendimento: 1:3")

    # Monitora la posizione
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L attuale: ${floating_profit:.2f}")
```

---

## Insidie comuni

**Insidia 1: direzione SL/TP errata per un SELL**
```python
# ERRORE: SL sotto l'ingresso, TP sopra l'ingresso (al contrario!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # SBAGLIATO: SL sotto l'ingresso
    tp=1.0900   # SBAGLIATO: TP sopra l'ingresso
)
# L'ordine probabilmente fallirà o si attiverà immediatamente
```

**Soluzione:** ricorda per un SELL: SL sopra, TP sotto
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Corretto: SL sopra l'ingresso (50 pips)
    tp=1.0750   # Corretto: TP sotto l'ingresso (100 pips)
)
```

**Insidia 2: confondere la logica SL/TP di BUY e SELL**
```python
# BUY: SL sotto, TP sopra
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips SOTTO l'ingresso
    tp_pips=100  # 100 pips SOPRA l'ingresso
)

# SELL: SL sopra, TP sotto (opposto!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips SOPRA l'ingresso
    tp_pips=100  # 100 pips SOTTO l'ingresso
)
```

**Insidia 3: usare gli stessi prezzi assoluti per più operazioni**
```python
# ERRORE: il mercato si è mosso, i vecchi prezzi SL/TP non sono validi
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 ora dopo, prezzo a 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Ancora valido ma molto lontano (100 pips!)
    tp=1.0750   # Già raggiunto! L'ordine fallisce
)
```

**Soluzione:** usa i pips per un comportamento uniforme
```python
# Funziona indipendentemente dal prezzo corrente
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Più tardi, funziona ancora correttamente
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Consigli dei professionisti

**Consiglio 1: SELL trailing con ingresso migliore**
```python
# Se il prezzo scende, attendi un ingresso migliore
initial_bid = await sugar.get_bid()  # 1.0850

# Attendi 60 secondi
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Ingresso migliore (il prezzo è sceso)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Ingresso migliorato"
    )
```

**Consiglio 2: combinalo con i livelli di resistenza**
```python
# Vendi in resistenza con SL sopra la resistenza
resistance = 1.0900
bid = await sugar.get_bid()

# Opera solo se vicino alla resistenza
if abs(bid - resistance) < 0.0010:  # Entro 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips sopra la resistenza
        tp=resistance - 0.0100,  # TP 100 pips sotto
        comment="Vendita in resistenza"
    )
```

**Consiglio 3: scala in più posizioni**
```python
# Apri più posizioni SELL con livelli di TP diversi
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP di 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"TP scalato {tp_pips}"
    )
    tickets.append(ticket)

print(f"Aperte {len(tickets)} posizioni scalate")
```

---

## 📚 Vedi anche

- [buy_market_with_sltp](buy_market_with_sltp.md) - Apre un BUY con SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT con SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Apre un SELL senza SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifica SL/TP dopo l'apertura
