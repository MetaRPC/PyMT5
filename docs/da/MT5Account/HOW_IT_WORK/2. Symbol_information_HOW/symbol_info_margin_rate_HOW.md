## symbol_info_margin_rate — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter **margin-krav for et handelssymbol** afhængigt af handelsretningen ved hjælp af den lav-niveau asynkrone metode `symbol_info_margin_rate()`.

I modsætning til symbolparametre, der ikke afhænger af retningen (digits, spread, swap osv.), kan margin-kravene **være forskellige for BUY og SELL**.

Metoden bruges, når du har brug for at forstå:

* Hvor meget margin der kræves for at åbne en position
* Om vilkårene er de samme for køb og salg
* Hvordan kontotype eller instrument påvirker margin-beregningerne

---

## Metodesignatur

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Nøglepunkter:

* Metoden er asynkron og skal kaldes med `await`
* `symbol` — navnet på handelssymbolet (f.eks. `"XAUUSD"`)
* `order_type` angiver handelsretningen (`BUY`, `SELL` osv.)
* `deadline` og `cancellation_event` styrer udførelsestiden
* Metoden returnerer et objekt med margin-koefficienter

---

## 🧩 Kodeeksempel — sammenligning af margin for BUY og SELL

```python
# Hent margin-satser for BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hent margin-satser for SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin-satser:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Vedligeholdelse: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Vedligeholdelse: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samme margin-satser for begge retninger (hedge-konto)")
else:
    print("  Forskellige margin-satser (tjek kontotype)")
```

I dette eksempel kaldes metoden to gange for det samme symbol, men med forskellige handelsretninger.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Anmodning om margin-parametre for BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

På dette trin:

* Udføres ét asynkront kald
* Symbolnavn og BUY-ordretype sendes til terminalen
* Et objekt med margin-parametre for køb returneres

Det returnerede objekt indeholder koefficienter, som terminalen bruger, når den beregner margin for en BUY-position.

---

### 2️⃣ Anmodning om margin-parametre for SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metoden kaldes igen:

* Samme symbol
* Samme metode
* Anden handelsretning

Resultatet er et andet objekt med margin-parametre — nu for en SELL-position.

Hvert kald:

* Er uafhængigt
* Udføres med en separat anmodning
* Returnerer kun data for den angivne retning

---

### 3️⃣ Arbejde med de hentede data

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Begge objekter (`buy_rates` og `sell_rates`) indeholder de samme felter:

* `initial_margin_rate` — initial margin-koefficient
* `maintenance_margin_rate` — vedligeholdelses-margin-koefficient

Dette er numeriske værdier, der kan:

* Sammenlignes
* Logges
* Bruges i dine egne beregninger

---

### 4️⃣ Sammenligning af margin-krav

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Her begynder applikationslogikken.

I eksemplet sammenlignes **initial margin** for BUY og SELL:

* Hvis værdierne er ens — er margin-vilkårene symmetriske
* Hvis de er forskellige — afhænger kravene af handelsretningen

Denne sammenligning er ikke en del af API'et — det er en beslutning i brugerens kode.

---

### 5️⃣ Fortolkning af resultaterne

```python
print("Samme margin-satser for begge retninger (hedge-konto)")
```

Når værdierne stemmer overens, kan man normalt konkludere, at:

* Kontoen kører i hedge-tilstand
* Margin-kravene er de samme for BUY og SELL

---

```python
print("Forskellige margin-satser (tjek kontotype)")
```

Hvis værdierne er forskellige:

* Afhænger margin af positionens retning
* Dette kan være relateret til kontotype eller instrument

Koden gør ingen antagelser, men registrerer kun kendsgerningen om forskellen.

---

## Opsummering

I dette eksempel bruges `symbol_info_margin_rate()` til at hente og sammenligne margin-krav for ét symbol på tværs af forskellige handelsretninger.

Metoden returnerer margin-koefficienter for det angivne symbol og den angivne ordretype, og al logik til analyse og fortolkning forbliver på den kaldende kodes side.
