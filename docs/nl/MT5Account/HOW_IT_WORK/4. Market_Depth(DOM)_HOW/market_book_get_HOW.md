## market_book_get — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `market_book_get()` gebruikt om **de huidige momentopname van de marktdiepte (DOM)** op te halen en **eigen liquiditeitsberekeningen** per BUY- en SELL-kant uit te voeren.

In dit scenario wordt de DOM gebruikt als bron van de momentane marktstatus, terwijl alle analyse en interpretatie aan de clientkant worden uitgevoerd.

---

## Methodesignatuur

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon en wordt met `await` aangeroepen
* geeft **de huidige DOM-momentopname** terug, geen stroom van updates
* aggregeert of analyseert de gegevens niet
* gaat ervan uit dat het DOM-abonnement al open is

---

## 🧩 Codevoorbeeld — De totale liquiditeit berekenen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. DOM openen
        await account.market_book_add(symbol)

        # 2. Huidige DOM-momentopname ophalen
        dom_data = await account.market_book_get(symbol)

        # 3. Totaal volume per kant berekenen
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totaal aantal DOM-niveaus: {len(dom_data.mql_book_infos)}")
        print(f"  Volume aan de BUY-kant: {buy_volume:.2f} lots")
        print(f"  Volume aan de SELL-kant: {sell_volume:.2f} lots")
        print(f"  Totaal volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Duidelijk hogere liquiditeit aan de BUY-kant")
            elif sell_percent > 60:
                print("  [SIGNAL] Duidelijk hogere liquiditeit aan de SELL-kant")
            else:
                print("  [SIGNAL] Gebalanceerde liquiditeit")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Dit voorbeeld demonstreert een complete liquiditeitsberekening op gebruikersniveau, gebaseerd op DOM-gegevens.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De DOM openen

```python
await account.market_book_add(symbol)
```

Bij deze stap:

* begint de terminal het orderboek voor het symbool te onderhouden
* kan `market_book_get` zonder deze aanroep lege gegevens teruggeven

---

### 2️⃣ De DOM-momentopname ophalen

```python
dom_data = await account.market_book_get(symbol)
```

De methode geeft terug:

* een lijst met orderniveaus `mql_book_infos`
* elk element vertegenwoordigt één niveau van het orderboek

Dit is **een momentane momentopname**, geen stroom.

---

### 3️⃣ Orders per kant scheiden

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Het ordertype bepaalt de marktkant:

* SELL — liquiditeitsaanbod
* BUY — liquiditeitsvraag

De interpretatie van het type wordt door de gebruiker uitgevoerd.

---

### 4️⃣ Volume-aggregatie

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Bij deze stap:

* worden de volumes per kant opgeteld
* voert de API geen aggregatie uit

---

### 5️⃣ Analyse op gebruikersniveau

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

De drempelwaarden:

* worden door de gebruiker gekozen
* hebben geen vaste waarden in de API

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`market_book_get()`**:

* geeft de huidige status van het orderboek terug
* bewaart geen historie
* berekent geen liquiditeit
* genereert geen signalen

**Gebruikerscode**:

* aggregeert de volumes
* berekent de percentages
* interpreteert de balans tussen vraag en aanbod

---

## Samenvatting

Dit voorbeeld illustreert het patroon van DOM-analyse:

> **momentopname van het orderboek ophalen → niveaus aggregeren → liquiditeit evalueren → conclusies trekken**

De methode `market_book_get()` levert ruwe DOM-gegevens, terwijl alle analyse en signalen volledig aan de gebruikerskant worden gevormd.
