# Ottenere il prezzo BID (`get_bid`)

> **Metodo Sugar:** restituisce il prezzo BID corrente per un simbolo.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_bid(symbol)`
* **Restituisce:** il prezzo BID come `float`
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo di trading (ad es. "EURUSD"). Usa default_symbol se None |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `bid` | `float` | Prezzo BID corrente |

---

## 🏛️ Essenziale

* **Che cos'è:** il prezzo BID, ossia il prezzo al quale puoi fare SELL (chiudere long / aprire short).
* **Perché serve:** controllare il prezzo di mercato corrente, calcolare i punti di ingresso/uscita.
* **Ricorda:** BID < ASK sempre (spread = ASK - BID)

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Cosa succede:**

1. **Livello Sugar:** valida il simbolo, estrae il campo bid dal tick
2. **Livello Service:** restituisce il dataclass SymbolTick
3. **Livello Account:** chiamata gRPC per ottenere l'ultimo tick
4. **Risultato:** prezzo BID corrente

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usarlo

**Chiudere posizioni long** - Vendita al prezzo BID

**Aprire posizioni short** - Prezzo di ingresso per gli short

**Monitoraggio del prezzo** - Traccia il prezzo di mercato corrente

**Calcolo dello spread** - Confronta BID con ASK

**Validazione degli ordini** - Controlla se il prezzo è favorevole

---

## 🔗 Esempi di utilizzo

### 1) Ottenere il prezzo BID corrente

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Controllare se il prezzo è favorevole prima di chiudere un long

```python
# Hai una posizione long a 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Target raggiunto! Profitto: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"In attesa... Profitto attuale: {profit_pips:.1f} pips")
```

---

### 3) Calcolare lo spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Converti in pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Metodi correlati

**Metodi sui prezzi:**

* `get_ask()` - Prezzo ASK (prezzo di acquisto)
* `get_spread()` - Spread in points
* `get_price_info()` - Dati di prezzo completi (BID, ASK, spread, time)
* `wait_for_price()` - Attende un aggiornamento del prezzo

**BID vs ASK:**

```python
# BID = prezzo al quale fai SELL (chiudi long, apri short)
bid = await sugar.get_bid("EURUSD")

# ASK = prezzo al quale fai BUY (apri long, chiudi short)
ask = await sugar.get_ask("EURUSD")

# Spread = commissione del broker
spread = ask - bid
```

---

## Insidie comuni

### 1) Usare BID quando serve ASK

```python
# SBAGLIATO - usare BID per aprire una posizione long
bid = await sugar.get_bid("EURUSD")
# Le posizioni long si aprono all'ASK, non al BID!

# CORRETTO - usa ASK per aprire i long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Non specificare il simbolo

```python
# SBAGLIATO - nessun simbolo predefinito impostato
sugar = MT5Sugar(service)  # Nessun default_symbol
bid = await sugar.get_bid()  # ValueError!

# CORRETTO - specifica il simbolo o imposta quello predefinito
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Funziona
# OPPURE
bid = await sugar.get_bid("EURUSD")  # Funziona sempre
```

---

## Consigli dei professionisti

1. **BID per chiudere i long** - Vendi al prezzo BID

2. **BID per aprire gli short** - Ingresso short al BID

3. **Sempre inferiore all'ASK** - BID + spread = ASK

4. **Usa get_price_info()** - Ottieni BID, ASK e spread in una volta

5. **Si aggiorna in tempo reale** - Il prezzo cambia a ogni tick

---

## 📚 Vedi anche

- [get_ask](get_ask.md) - Ottiene il prezzo ASK
- [get_spread](get_spread.md) - Ottiene lo spread bid-ask
- [get_price_info](get_price_info.md) - Ottiene BID, ASK e spread insieme
