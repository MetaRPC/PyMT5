# Chiudere parzialmente una posizione (`close_position_partial`)

> **Metodo Sugar:** chiude parte di una posizione in base al volume specificato.

**Informazioni sull'API:**

* **Metodo:** `sugar.close_position_partial(ticket, volume)`
* **Restituisce:** `True` se la chiusura parziale riesce, `False` in caso contrario
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione |
| `volume` | `float` | Sì | - | Volume da chiudere (deve essere inferiore al volume della posizione) |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se la chiusura parziale riesce (return_code == 10009), `False` in caso contrario |

**Solleva:**

- `ValueError` se la posizione non viene trovata
- `ValueError` se volume >= volume della posizione

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Chiude il volume specificato di una posizione aperta
- Il volume restante rimane come posizione originale
- Crea un ordine di mercato opposto per il volume specificato
- Il ticket della posizione originale rimane con volume ridotto

**Comportamento principale:**

- Il volume deve essere inferiore al volume della posizione
- Posizioni BUY: si chiudono con SELL al prezzo BID
- Posizioni SELL: si chiudono con BUY al prezzo ASK
- La posizione restante mantiene lo stesso numero di ticket
- Usa uno slippage predefinito di 10 points

---

## ⚡ Cosa succede internamente

```
MT5Sugar.close_position_partial()
    ↓ recupera la posizione
MT5Service.get_opened_orders()
    ↓ valida volume < position.volume
    ↓ determina il tipo di ordine opposto
    ↓ recupera il prezzo corrente
MT5Service.get_symbol_tick()
    ↓ costruisce OrderSendRequest (direzione opposta)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar recupera tutte le posizioni per trovare il ticket corrispondente
2. Solleva ValueError se la posizione non viene trovata
3. Valida volume < position.volume (solleva un errore se >=)
4. Determina il tipo di ordine opposto (BUY→SELL, SELL→BUY)
5. Recupera il prezzo del tick corrente (BID per SELL, ASK per BUY)
6. Crea OrderSendRequest con l'operazione opposta e il volume parziale
7. Invia l'ordine tramite Service.place_order()
8. Restituisce True se returned_code == 10009

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `close_position_partial()` quando:**

- Prendi profitti parziali ai target
- Riduci gradualmente le posizioni
- Riduci l'esposizione mantenendo aperta la posizione
- Implementi strategie di uscita a più livelli

**Non usarlo quando:**

- Vuoi chiudere l'intera posizione (usa `close_position()`)
- Il volume è uguale o superiore al volume della posizione
- La posizione è già chiusa

---

## 🔗 Esempi

### Esempio 1: prendere metà del profitto

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione da 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posizione aperta: #{ticket}, 0.10 lots")

    # Attendi il profitto (semplificato)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Chiudi metà della posizione
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Chiuse 0.05 lots, 0.05 lots rimanenti")
    else:
        print("Chiusura parziale fallita")

```

### Esempio 2: strategia di uscita a più livelli

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione da 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posizione: #{ticket}, 0.30 lots a {entry_price}")

    # Uscita in 3 fasi
    targets = [
        (entry_price + 0.0030, 0.10, "Obiettivo 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Obiettivo 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Obiettivo 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Attendi che il prezzo raggiunga l'obiettivo
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Chiuse {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Tutti gli obiettivi raggiunti, posizione completamente chiusa")

```

### Esempio 3: riduzione del rischio sul profitto

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Chiudi il 75% con 50 pips di profitto, lascia correre il 25%
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Chiudi 0.15 lots (75%), mantieni 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Chiuso 75%, lascio correre il 25% con trailing stop")

                # Sposta i restanti 0.05 lots a breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Insidie comuni

**Insidia 1: volume troppo grande**
```python
# La posizione ha 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERRORE: non puoi chiudere 0.10 o più
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Soluzione:** chiudi sempre meno del volume della posizione
```python
# Chiudi una parte, non tutto
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Insidia 2: non tenere traccia del volume restante**
```python
# Apri 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Chiudi 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERRORE: non puoi chiudere 0.06 (ne restano solo 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Soluzione:** tieni traccia o controlla il volume restante
```python
# Controlla il volume della posizione prima di chiudere
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume restante: {remaining}")

        # Chiudi solo ciò che resta
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Insidia 3: più chiusure parziali senza aggiornare il volume**
```python
# Apri 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Chiudi a tappe
await sugar.close_position_partial(ticket, 0.10)  # 0.20 rimasti
await sugar.close_position_partial(ticket, 0.10)  # 0.10 rimasti
await sugar.close_position_partial(ticket, 0.10)  # 0.00 rimasti

# ERRORE: posizione completamente chiusa, ticket non valido per altre chiusure parziali
await sugar.close_position_partial(ticket, 0.05)
```

**Soluzione:** controlla se la posizione esiste ancora
```python
# Dopo ogni chiusura parziale, verifica che la posizione esista
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Controlla se la posizione esiste ancora
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Posizione completamente chiusa")
```

---

## Consigli utili

**Consiglio 1: riduci la posizione in percentuale**
```python
# Ottieni il volume corrente della posizione
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Chiudi il 50% della posizione
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Chiuso 50%: {close_volume} lots")
```

**Consiglio 2: combina con la regolazione dello SL**
```python
# Chiudi parzialmente e sposta lo SL a breakeven
entry_price = 1.0850

# Chiudi il 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Sposta lo SL a breakeven per la parte restante
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Consiglio 3: strategia di uscita a piramide**
```python
# Uscita a piramide (prima gli importi maggiori)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Chiudi la metà
    (0.10, "33%"),  # Chiudi un terzo del restante
    (0.05, "17%")   # Lascia correre una piccola parte
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Chiuso {label}: {volume} lots")

    await asyncio.sleep(60)  # Attendi tra un'uscita e l'altra
```

---

## 📚 Vedi anche

- [close_position](close_position.md) - Chiude l'intera posizione
- [close_all_positions](close_all_positions.md) - Chiude tutte le posizioni
- [modify_position_sltp](modify_position_sltp.md) - Modifica SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Apre una posizione BUY
