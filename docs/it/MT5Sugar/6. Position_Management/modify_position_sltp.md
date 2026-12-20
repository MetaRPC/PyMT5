# Modificare SL/TP di una posizione (`modify_position_sltp`)

> **Metodo Sugar:** modifica lo Stop Loss e/o il Take Profit di una posizione aperta.

**Informazioni sull'API:**

* **Metodo:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Restituisce:** `True` se modificata correttamente, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione |
| `sl` | `Optional[float]` | No | `None` | Nuovo prezzo di Stop Loss (None per mantenere quello corrente) |
| `tp` | `Optional[float]` | No | `None` | Nuovo prezzo di Take Profit (None per mantenere quello corrente) |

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

- Recupera la posizione corrente tramite ticket
- Modifica lo Stop Loss e/o il Take Profit
- Preserva i valori non modificati
- Verifica la modifica con il terminale

**Comportamento principale:**

- Passa `None` per mantenere invariato lo SL o il TP corrente
- Deve rispettare il livello di stop minimo del broker
- SL/TP devono essere validi per la direzione della posizione
- Restituisce False se la modifica fallisce

---

## ⚡ Cosa succede internamente

```
MT5Sugar.modify_position_sltp()
    ↓ recupera la posizione
MT5Service.get_opened_orders()
    ↓ trova la posizione, preserva lo SL/TP corrente
    ↓ costruisce OrderModifyRequest
MT5Service.modify_order()
    ↓ chiama
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar recupera tutte le posizioni tramite Service.get_opened_orders()
2. Sugar cerca la posizione con il ticket corrispondente
3. Se non la trova, solleva ValueError
4. Sugar preserva lo SL/TP corrente se i nuovi valori sono None
5. Sugar crea OrderModifyRequest con il ticket e il nuovo SL/TP
6. Sugar chiama Service.modify_order()
7. Service inoltra a Account.order_modify()
8. Restituisce True se returned_code == 10009, False in caso contrario

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Quando usarlo

**Usa `modify_position_sltp()` quando:**

- Regoli lo Stop Loss dopo che la posizione va in profitto
- Imposti il Take Profit dopo l'apertura della posizione
- Implementi strategie di trailing stop
- Aggiustamenti di gestione del rischio

**Non usarlo quando:**

- Vuoi modificare solo lo SL (usa `modify_position_sl()` per maggiore chiarezza)
- Vuoi modificare solo il TP (usa `modify_position_tp()` per maggiore chiarezza)
- La posizione è già chiusa

---

## 🔗 Esempi

### Esempio 1: aggiungere SL/TP a una posizione esistente

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione senza SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posizione aperta: #{ticket}")

    # Aggiungi SL/TP dopo l'apertura
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss a 1.0800
        tp=1.0950   # Take Profit a 1.0950
    )

    if success:
        print("SL/TP aggiunti correttamente")
    else:
        print("Impossibile aggiungere SL/TP")

```

### Esempio 2: spostare lo Stop Loss a breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione BUY a 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL iniziale 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Monitora la posizione
    while True:
        current_price = await sugar.get_bid()

        # Sposta lo SL a breakeven con 30 pips di profitto
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Sposta lo SL all'ingresso (breakeven)
                tp=None          # Mantieni il TP invariato
            )

            if success:
                print("Stop Loss spostato a breakeven")
                break

        await asyncio.sleep(5)

```

### Esempio 3: trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL iniziale 50 pips

    # Imposta lo SL iniziale
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Fai seguire lo stop
    while True:
        current_price = await sugar.get_bid()

        # Aggiorna il prezzo migliore
        if current_price > best_price:
            best_price = current_price

            # Calcola il nuovo SL
            new_sl = best_price - trailing_distance

            # Sposta lo SL solo verso l'alto, mai verso il basso
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL spostato a {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Insidie comuni

**Insidia 1: direzione SL/TP errata**
```python
# Posizione BUY aperta a 1.0850
ticket = await sugar.buy_market()

# ERRORE: SL sopra l'ingresso, TP sotto l'ingresso (al contrario!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # SBAGLIATO: SL sopra l'ingresso
    tp=1.0800   # SBAGLIATO: TP sotto l'ingresso
)
# La modifica probabilmente fallirà
```

**Soluzione:** ricorda BUY: SL sotto, TP sopra
```python
# Posizione BUY a 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Corretto: SL sotto l'ingresso
    tp=1.0950   # Corretto: TP sopra l'ingresso
)
```

**Insidia 2: non gestire il caso posizione non trovata**
```python
# Posizione già chiusa o ticket non valido
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Soluzione:** controlla prima che la posizione esista
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Posizione {ticket} non trovata")
```

**Insidia 3: SL/TP troppo vicino al prezzo corrente**
```python
# Il broker richiede un livello di stop minimo di 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERRORE: SL a soli 2 pips di distanza (il minimo del broker è 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Troppo vicino!
)
# Restituisce False
```

**Soluzione:** rispetta il livello di stop minimo del broker
```python
bid = await sugar.get_bid()

# Usa almeno il minimo del broker (es. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips di distanza
)
```

---

## Consigli utili

**Consiglio 1: modifica solo ciò che serve**
```python
# Modifica solo lo SL, mantieni il TP invariato
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Modifica solo il TP, mantieni lo SL invariato
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modifica entrambi
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Consiglio 2: rimuovi SL/TP impostandoli a 0**
```python
# Rimuovi Stop Loss e Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Consiglio 3: modifica in blocco più posizioni**
```python
# Modifica lo SL per tutte le posizioni
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Sposta lo SL a breakeven per tutte le posizioni in profitto
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Prezzo di ingresso
            tp=None
        )
        print(f"Posizione #{pos.ticket} spostata a breakeven")
```

---

## 📚 Vedi anche

- [modify_position_sl](modify_position_sl.md) - Modifica solo lo Stop Loss
- [modify_position_tp](modify_position_tp.md) - Modifica solo il Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Apre con SL/TP
- [close_position](close_position.md) - Chiude completamente la posizione
