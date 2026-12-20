# Modificare solo il Take Profit di una posizione (`modify_position_tp`)

> **Metodo Sugar:** metodo di comodità per modificare solo il Take Profit di una posizione.

**Informazioni sull'API:**

* **Metodo:** `sugar.modify_position_tp(ticket, tp)`
* **Restituisce:** `True` se modificata correttamente, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione |
| `tp` | `float` | Sì | - | Nuovo prezzo di Take Profit |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se la modifica riesce (return_code == 10009), `False` in caso contrario |

**Solleva:**
- `ValueError` se la posizione con il ticket indicato non viene trovata

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Modifica solo il prezzo di Take Profit
- Mantiene invariato lo Stop Loss
- Wrapper di comodità attorno a `modify_position_sltp()`
- Sintassi più pulita per le modifiche del solo TP

**Comportamento principale:**

- Lo Stop Loss rimane invariato
- Deve rispettare il livello di stop minimo del broker
- Il TP deve essere valido per la direzione della posizione
- Chiama internamente `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Cosa succede internamente

```
MT5Sugar.modify_position_tp()
    ↓ chiama
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ recupera la posizione
MT5Service.get_opened_orders()
    ↓ costruisce OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar chiama modify_position_sltp() con il parametro tp e sl=None
2. Vedi [modify_position_sltp](modify_position_sltp.md) per la catena completa
3. Il valore dello Stop Loss viene preservato dalla posizione corrente

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Chiamata interna: `src/pymt5/mt5_sugar.py:1196`

---

## Quando usarlo

**Usa `modify_position_tp()` quando:**

- Devi cambiare solo il Take Profit
- Estendi il target di profitto
- Aggiungi il TP a una posizione senza TP
- Lo Stop Loss deve rimanere invariato

**Non usarlo quando:**

- Devi modificare sia SL sia TP (usa `modify_position_sltp()`)
- Vuoi modificare solo lo SL (usa `modify_position_sl()`)

---

## 🔗 Esempi

### Esempio 1: aggiungere il TP a una posizione

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione senza TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Nessun TP all'inizio
    )

    print(f"Posizione aperta: #{ticket} solo con SL")

    # In seguito, aggiungi il Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP di 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP aggiunto a {tp_price}")

```

### Esempio 2: estendere il target di profitto

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri con un TP conservativo
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # R/R conservativo 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP iniziale: {initial_tp} (50 pips)")

    # Se il trend continua, estendi il TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Estendi il TP a 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP esteso a {new_tp} (100 pips)")

```

### Esempio 3: TP dinamico basato sulla volatilità

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Calcola il TP in base al movimento recente del prezzo (semplificato)
    # In uno scenario reale, usa l'ATR o un'altra misura di volatilità
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Imposta il TP a 3x lo Spread corrente
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP dinamico impostato a {tp_price}")
        print(f"Distanza del TP: {tp_distance:.5f}")

```

---

## Insidie comuni

**Insidia 1: dimenticare che lo SL rimane invariato**
```python
# Se la posizione aveva lo SL a 1.0800, resta a 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# Lo SL è ancora 1.0800, non rimosso
```

**Soluzione:** per modificare anche lo SL, usa modify_position_sltp()
```python
# Modifica entrambi
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Insidia 2: direzione del TP errata**
```python
# Posizione BUY a 1.0850
ticket = await sugar.buy_market()

# ERRORE: TP sotto il prezzo di ingresso
await sugar.modify_position_tp(ticket, tp=1.0800)  # Direzione errata
```

**Soluzione:** ricorda BUY: TP sopra l'ingresso
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Corretto
```

**Insidia 3: impostare il TP troppo vicino**
```python
# Il broker richiede una distanza minima
bid = await sugar.get_bid()  # 1.0850

# ERRORE: TP a soli 2 pips di distanza (il minimo del broker è 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Restituisce False
```

**Soluzione:** rispetta il livello di stop minimo del broker
```python
bid = await sugar.get_bid()

# Usa almeno il minimo del broker (es. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Consigli utili

**Consiglio 1: rimuovi il TP impostandolo a 0**
```python
# Rimuovi il Take Profit (mantieni lo SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Consiglio 2: adatta il TP alla dimensione della posizione**
```python
# Posizioni più grandi = TP più vicino (meno rischio)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Posizione grande: TP conservativo (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Posizione piccola: TP aggressivo (100 pips)
        tp = pos.price_open + 0.0100

    # Per le posizioni BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Consiglio 3: regolazione progressiva del TP**
```python
# Estendi il TP man mano che la posizione va in profitto
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Target progressivi

for new_tp in tps:
    # Attendi che il prezzo si avvicini al TP corrente
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP esteso a {new_tp}")
```

---

## 📚 Vedi anche

- [modify_position_sl](modify_position_sl.md) - Modifica solo lo Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Modifica sia SL sia TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Apre con SL/TP
- [close_position](close_position.md) - Chiude la posizione
