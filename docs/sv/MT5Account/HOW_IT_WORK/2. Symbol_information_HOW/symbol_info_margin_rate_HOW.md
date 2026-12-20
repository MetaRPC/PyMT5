## symbol_info_margin_rate — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **marginalkrav för en trading-symbol** beroende på handelsriktning med den asynkrona lågnivåmetoden `symbol_info_margin_rate()`.

Till skillnad från symbolparametrar som inte beror på riktningen (digits, spread, swap osv.) kan marginalkraven **skilja sig åt mellan BUY och SELL**.

Metoden används när du behöver förstå:

* Hur mycket marginal som krävs för att öppna en position
* Om villkoren är desamma för köp och sälj
* Hur kontotyp eller instrument påverkar marginalberäkningar

---

## Metodsignatur

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `symbol` — trading-symbolens namn (t.ex. `"XAUUSD"`)
* `order_type` anger handelsriktning (`BUY`, `SELL` osv.)
* `deadline` och `cancellation_event` styr exekveringstiden
* Metoden returnerar ett objekt med marginalkoefficienter

---

## 🧩 Kodexempel — Jämföra marginal för BUY och SELL

```python
# Hämta BUY-marginalräntor
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Hämta SELL-marginalräntor
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD marginalräntor:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Underhåll: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Underhåll: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samma marginalräntor för båda riktningarna (hedge-konto)")
else:
    print("  Olika marginalräntor (kontrollera kontotypen)")
```

I detta exempel anropas metoden två gånger för samma symbol men med olika handelsriktningar.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Begära marginalparametrar för BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

I detta steg:

* Ett asynkront anrop utförs
* Symbolnamn och order-typen BUY skickas till terminalen
* Ett objekt med marginalparametrar för köp returneras

Det returnerade objektet innehåller koefficienter som terminalen använder vid beräkning av marginal för en BUY-position.

---

### 2️⃣ Begära marginalparametrar för SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metoden anropas igen:

* Samma symbol
* Samma metod
* Annan handelsriktning

Resultatet är ett andra objekt med marginalparametrar — nu för en SELL-position.

Varje anrop:

* Är oberoende
* Utförs med en separat begäran
* Returnerar data endast för den angivna riktningen

---

### 3️⃣ Att arbeta med den hämtade datan

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Båda objekten (`buy_rates` och `sell_rates`) innehåller samma fält:

* `initial_margin_rate` — koefficient för initial marginal
* `maintenance_margin_rate` — koefficient för underhållsmarginal

Detta är numeriska värden som kan:

* Jämföras
* Loggas
* Användas i dina egna beräkningar

---

### 4️⃣ Jämföra marginalkraven

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Applikationslogiken börjar.

I exemplet jämförs **initial marginal** för BUY och SELL:

* Om värdena är lika — är marginalvillkoren symmetriska
* Om de skiljer sig åt — beror kraven på handelsriktningen

Denna jämförelse är inte en del av API:et — det är ett beslut i användarkoden.

---

### 5️⃣ Tolka resultaten

```python
print("Samma marginalräntor för båda riktningarna (hedge-konto)")
```

När värdena matchar kan du vanligtvis dra slutsatsen att:

* Kontot körs i hedge-läge
* Marginalkraven är desamma för BUY och SELL

---

```python
print("Olika marginalräntor (kontrollera kontotypen)")
```

Om värdena skiljer sig åt:

* Marginalen beror på positionens riktning
* Detta kan vara relaterat till kontotyp eller instrument

Koden gör inga antaganden, utan registrerar bara faktumet att det finns en skillnad.

---

## Sammanfattning

I detta exempel används `symbol_info_margin_rate()` för att hämta och jämföra marginalkrav för en symbol i olika handelsriktningar.

Metoden returnerar marginalkoefficienter för den angivna symbolen och order-typen, och all logik för analys och tolkning ligger kvar på den anropande kodens sida.
