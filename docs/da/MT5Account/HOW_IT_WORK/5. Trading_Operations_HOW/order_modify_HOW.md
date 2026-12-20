## order_modify — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_modify()` til at **ændre parametrene for en allerede eksisterende ordre**, nærmere bestemt — **ændre entry-prisen på en afventende ordre**.

Vigtigt at forstå:

* ordren **findes allerede**
* den har et `ticket`
* metoden **opretter ikke en ny ordre**
* metoden **åbner ikke en position**

Den bruges, når du har brug for at tilpasse en tidligere afgivet ordre til den aktuelle markedssituation.

---

## Metodesignatur

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Nøglepunkter:

* metoden er asynkron
* udfører en reel handelshandling
* arbejder med en eksisterende ordre via `ticket`
* ændrer **kun eksplicit angivne parametre**

---

## 🧩 Kodeeksempel — Ændring af en afventende ordres pris

```python
# Hent instrumentets aktuelle pris
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Beregn den nye pris (15 pips under markedet)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Dan anmodning om ordreændring
request = OrderModifyRequest(
    ticket=789012,      # ticket for den eksisterende afventende ordre
    stop_loss=0,        # SL ændres ikke
    take_profit=0,      # TP ændres ikke
    price=new_price     # ny entry-pris
)

result = await account.order_modify(request)
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af den aktuelle markedspris

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

På dette trin:

* anmodes om den seneste tick for symbolet
* bruges den aktuelle Bid-pris
* returnerer API'et kun markedsdata uden handelslogik

Prisen bruges som grundlag for at beregne den nye ordrepris.

---

### 2️⃣ Beregning af den nye pris for den afventende ordre

```python
new_price = current_bid - (15 * pip_size)
```

Dette er brugerens handelslogik:

* ordren forskydes under den aktuelle pris
* typisk scenarie for BUY LIMIT
* forskydningens størrelse (15 pips) fastsættes af strategien

API'et deltager ikke i dette trin.

---

### 3️⃣ Dannelse af OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Nøglepunkter:

* `ticket` — identifikator for den ordre, der ændres
* **kun parameteren `price` ændres**
* SL- og TP-parametrene angives eksplicit som uændrede

Metoden `order_modify()` gør ingen antagelser og ændrer ikke parametre, der ikke blev angivet.

---

### 4️⃣ Afsendelse af ændringskommandoen

```python
result = await account.order_modify(request)
```

På dette trin:

* sendes en handelskommando til serveren
* tjekker serveren den nye pris' gyldighed
* tages brokerrestriktioner og handelsregler i betragtning

Ordren bliver enten ændret, eller operationen afvises.

---

### 5️⃣ Operationens resultat

Svaret indeholder:

* kode for operationens udførelse
* resultatbeskrivelse
* opdaterede ordreoplysninger

Resultatet **skal tjekkes** af brugerkoden.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_modify()`**:

* accepterer anmodningen om ordreændring
* forsøger at anvende ændringerne på serveren
* returnerer det tekniske resultat
* beregner ingen handelslogik

**Brugerkode**:

* beslutter hvornår og hvorfor ordren skal ændres
* beregner den nye pris
* vælger de parametre, der skal ændres
* analyserer operationens resultat

---

## Opsummering

Metoden `order_modify()` bruges til **præcis ændring af parametrene for en eksisterende ordre**.

Korrekt brugsmønster:

> **hent markedsdata → beregn nye parametre → send ændring → tjek resultat**

Den er et nøgleværktøj til dynamisk styring af afventende ordrer i automatiserede handelsstrategier.
