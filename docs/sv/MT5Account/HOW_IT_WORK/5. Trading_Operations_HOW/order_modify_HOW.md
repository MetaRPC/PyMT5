## order_modify — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_modify()` för att **ändra parametrarna för en redan befintlig order**, närmare bestämt — **ändra ingångspriset för en pending order**.

Viktigt att förstå:

* ordern **finns redan**
* den har en `ticket`
* metoden **skapar ingen ny order**
* metoden **öppnar ingen position**

Den används när du behöver anpassa en tidigare placerad order till den aktuella marknadssituationen.

---

## Metodsignatur

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Viktiga punkter:

* metoden är asynkron
* utför en verklig handelsåtgärd
* arbetar med en befintlig order via `ticket`
* ändrar **endast uttryckligen angivna parametrar**

---

## 🧩 Kodexempel — Ändra priset för en pending order

```python
# Hämta instrumentets aktuella pris
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Beräkna det nya priset (15 pips under marknaden)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Skapa begäran om ändring av ordern
request = OrderModifyRequest(
    ticket=789012,      # ticket för den befintliga pending-ordern
    stop_loss=0,        # SL ändras inte
    take_profit=0,      # TP ändras inte
    price=new_price     # nytt ingångspris
)

result = await account.order_modify(request)
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta det aktuella marknadspriset

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

I detta steg:

* begärs den senaste ticken för symbolen
* används det aktuella Bid-priset
* returnerar API:et endast marknadsdata, utan handelslogik

Priset används som grund för att beräkna det nya orderpriset.

---

### 2️⃣ Beräkna det nya priset för pending-ordern

```python
new_price = current_bid - (15 * pip_size)
```

Detta är användarens handelslogik:

* ordern förskjuts under det aktuella priset
* typiskt scenario för BUY LIMIT
* förskjutningens storlek (15 pips) sätts av strategin

API:et deltar inte i detta steg.

---

### 3️⃣ Skapa OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Viktiga punkter:

* `ticket` — identifierare för ordern som ändras
* **endast parametern `price` ändras**
* SL- och TP-parametrarna anges uttryckligen som oförändrade

Metoden `order_modify()` gör inga antaganden och ändrar inte parametrar som inte skickats.

---

### 4️⃣ Skicka ändringskommandot

```python
result = await account.order_modify(request)
```

I detta stadium:

* skickas ett handelskommando till servern
* kontrollerar servern att det nya priset är giltigt
* tas broker-restriktioner och handelsregler i beaktande

Ordern ändras antingen eller så avvisas operationen.

---

### 5️⃣ Operationens resultat

Svaret innehåller:

* kod för operationens utförande
* beskrivning av resultatet
* uppdaterad orderinformation

Resultatet **måste kontrolleras** av användarkoden.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_modify()`**:

* tar emot begäran om orderändring
* försöker tillämpa ändringarna på servern
* returnerar det tekniska resultatet
* beräknar ingen handelslogik

**Användarkoden**:

* avgör när och varför ordern ska ändras
* beräknar det nya priset
* väljer vilka parametrar som ska ändras
* analyserar operationens resultat

---

## Sammanfattning

Metoden `order_modify()` används för **exakt ändring av parametrarna för en befintlig order**.

Korrekt användningsmönster:

> **hämta marknadsdata → beräkna nya parametrar → skicka ändringen → kontrollera resultatet**

Det är ett centralt verktyg för dynamisk hantering av pending orders i automatiserade handelsstrategier.
