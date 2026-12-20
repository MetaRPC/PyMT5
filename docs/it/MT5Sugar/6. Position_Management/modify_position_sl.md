# Modificare solo lo Stop Loss di una posizione (`modify_position_sl`)

> **Metodo Sugar:** metodo di comodità per modificare solo lo Stop Loss di una posizione.

**Informazioni sull'API:**

* **Metodo:** `sugar.modify_position_sl(ticket, sl)`
* **Restituisce:** `True` se modificata correttamente, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione |
| `sl` | `float` | Sì | - | Nuovo prezzo di Stop Loss |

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

- Modifica solo il prezzo di Stop Loss
- Mantiene invariato il Take Profit
- Wrapper di comodità attorno a `modify_position_sltp()`
- Sintassi più pulita per le modifiche del solo SL

**Comportamento principale:**

- Il Take Profit rimane invariato
- Deve rispettare il livello di stop minimo del broker
- Lo SL deve essere valido per la direzione della posizione
- Chiama internamente `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Cosa succede internamente

```
MT5Sugar.modify_position_sl()
    ↓ chiama
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ recupera la posizione
MT5Service.get_opened_orders()
    ↓ costruisce OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar chiama modify_position_sltp() con il parametro sl e tp=None
2. Vedi [modify_position_sltp](modify_position_sltp.md) per la catena completa
3. Il valore del Take Profit viene preservato dalla posizione corrente

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Chiamata interna: `src/pymt5/mt5_sugar.py:1196`

---

## Quando usarlo

**Usa `modify_position_sl()` quando:**

- Devi cambiare solo lo Stop Loss
- Implementi trailing stop
- Sposti lo SL a breakeven
- Il Take Profit deve rimanere invariato

**Non usarlo quando:**

- Devi modificare sia SL sia TP (usa `modify_position_sltp()`)
- Vuoi modificare solo il TP (usa `modify_position_tp()`)

---

## 🔗 Esempi

### Esempio 1: spostare lo SL a breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione a 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Attendi 30 pips di profitto
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Sposta lo SL a breakeven (il TP resta al target originale)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL spostato a breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Esempio 2: stringere lo Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri con SL di 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL iniziale: {initial_sl}")

    # Dopo un po', stringi a 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL stretto a: {new_sl}")

```

### Esempio 3: trailing stop semplice

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL iniziale
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Fai seguire lo stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Sposta lo SL solo verso l'alto
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL spostato a: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Insidie comuni

**Insidia 1: dimenticare che il TP rimane invariato**
```python
# Se la posizione aveva il TP a 1.0950, resta a 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# Il TP è ancora 1.0950, non rimosso
```

**Soluzione:** per modificare anche il TP, usa modify_position_sltp()
```python
# Modifica entrambi
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Insidia 2: direzione dello SL errata**
```python
# Posizione BUY a 1.0850
ticket = await sugar.buy_market()

# ERRORE: SL sopra il prezzo di ingresso
await sugar.modify_position_sl(ticket, sl=1.0900)  # Direzione errata
```

**Soluzione:** ricorda BUY: SL sotto l'ingresso
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Corretto
```

**Insidia 3: non controllare il valore restituito**
```python
# La modifica potrebbe fallire (limiti del broker, ecc.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# Lo SL potrebbe non essere cambiato in caso di fallimento
```

**Soluzione:** controlla il valore restituito
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Modifica dello SL fallita")
```

---

## Consigli utili

**Consiglio 1: rimuovi lo SL impostandolo a 0**
```python
# Rimuovi lo Stop Loss (mantieni il TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Consiglio 2: modifica lo SL in blocco per tutte le posizioni**
```python
# Sposta tutte le posizioni a breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Sposta lo SL al prezzo di ingresso
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posizione #{pos.ticket} spostata a breakeven")
```

**Consiglio 3: stringere lo SL in modo incrementale**
```python
# Stringi gradualmente lo SL al muoversi del prezzo
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressivamente più stretti

for new_sl in stops:
    # Attendi che il prezzo giustifichi uno SL più stretto
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL stretto a {new_sl}")
```

---

## 📚 Vedi anche

- [modify_position_tp](modify_position_tp.md) - Modifica solo il Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Modifica sia SL sia TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Apre con SL/TP
- [close_position](close_position.md) - Chiude la posizione
