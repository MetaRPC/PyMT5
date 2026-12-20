# Ottenere il prezzo ASK (`get_ask`)

> **Metodo Sugar:** restituisce il prezzo ASK corrente per un simbolo.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_ask(symbol)`
* **Restituisce:** il prezzo ASK come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo di trading (ad es. "EURUSD"). Usa default_symbol se None |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `ask` | `float` | Prezzo ASK corrente |

---

## 🏛️ Essenziale

* **Che cos'è:** il prezzo ASK, ossia il prezzo al quale puoi fare BUY (aprire long / chiudere short).
* **Perché serve:** aprire posizioni long, chiudere posizioni short, controllare il prezzo di esecuzione.
* **Ricorda:** ASK > BID sempre (paghi lo spread)

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usarlo

**Aprire posizioni long** - Acquisto al prezzo ASK

**Chiudere posizioni short** - Prezzo di uscita per gli short

**Calcolare il costo di ingresso** - ASK + spread

**Monitoraggio dello spread** - ASK - BID

**Validazione degli ordini** - Verifica un prezzo favorevole

---

## 🔗 Esempi di utilizzo

### 1) Aprire una posizione long all'ASK corrente

```python
ask = await sugar.get_ask("EURUSD")
print(f"Apertura long ad ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# La posizione si apre al prezzo ASK
```

---

### 2) Calcolare il costo totale di ingresso con lo spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Costo:  ASK + spread = {ask:.5f}")
```

---

### 3) Attendere un prezzo ASK favorevole

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Buon prezzo! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Metodi correlati

**Metodi sui prezzi:**

* `get_bid()` - Prezzo BID (prezzo di vendita)
* `get_spread()` - Spread in points
* `get_price_info()` - Dati di prezzo completi
* `wait_for_price()` - Attende un aggiornamento del prezzo

**Relazioni tra i prezzi:**
```python
# ASK = prezzo al quale fai BUY
ask = await sugar.get_ask("EURUSD")

# BID = prezzo al quale fai SELL
bid = await sugar.get_bid("EURUSD")

# Sempre vero:
assert ask > bid
```

---

## Insidie comuni

### 1) Usare ASK quando serve BID

```python
# SBAGLIATO - usare ASK per chiudere un long
ask = await sugar.get_ask("EURUSD")
# Le posizioni long si chiudono al BID, non all'ASK!

# CORRETTO - chiudi i long al BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Dimenticare il costo dello spread

```python
# SBAGLIATO - non considerare lo spread
ask = await sugar.get_ask("EURUSD")
# Per andare in pari, il prezzo deve muoversi dell'importo dello spread!

# CORRETTO - considera lo spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Servono {spread_pips:.1f} pips solo per andare in pari")
```

---

## Consigli dei professionisti

1. **ASK per aprire i long** - Acquisti al prezzo ASK

2. **ASK per chiudere gli short** - Uscita dagli short all'ASK

3. **Sempre superiore al BID** - ASK = BID + spread

4. **Lo spread è il tuo costo** - Devi superare lo spread per avere profitto

5. **Usa get_price_info()** - Ottieni BID e ASK insieme

---

## 📚 Vedi anche

- [get_bid](get_bid.md) - Ottiene il prezzo BID
- [get_spread](get_spread.md) - Ottiene lo spread bid-ask
- [get_price_info](get_price_info.md) - Ottiene BID, ASK e spread insieme
