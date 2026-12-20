## market_book_add / market_book_get / market_book_release — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat **de complete levenscyclus van het werken met de marktdiepte (DOM)** zien:

1. abonneren op de DOM voor een symbool
2. periodiek de huidige status van het orderboek ophalen
3. de orderniveaus weergeven
4. het abonnement correct afsluiten

Hier wordt de DOM gebruikt als **een live marktstatus** die in de loop van de tijd verandert, terwijl de low-level methoden dienen als databronnen en als controle-operaties.

---

## Gebruikte methoden

Dit voorbeeld gebruikt drie low-level methoden:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Hun functies:

* `market_book_add` — opent de DOM en registreert het abonnement
* `market_book_get` — geeft een momentopname van het huidige orderboek terug
* `market_book_release` — sluit de DOM en geeft de resources vrij

---

## 🧩 Codevoorbeeld — Abonneren op de DOM en deze monitoren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Abonneren op de DOM van het symbool en deze gedurende de opgegeven tijd monitoren"""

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
        # 1. Abonneren op de DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kon niet abonneren op de DOM van {symbol}")
            return

        print(f"[SUBSCRIBED] De DOM van {symbol} monitoren gedurende {duration} seconden\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodiek een momentopname van de DOM lezen
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # scherm wissen

            print(f"=== Marktdiepte van {symbol} ===")
            print(f"Totaal aantal niveaus: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Prijs':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Het abonnement op de DOM opzeggen
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Gestopt met het monitoren van de DOM van {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Abonneren op de DOM

```python
result = await account.market_book_add(symbol)
```

Bij deze stap:

* opent de terminal het orderboek voor het symbool
* begint de server de DOM-status te onderhouden
* wordt er een vlag voor het succes van de operatie teruggegeven

Zonder deze stap werkt `market_book_get` niet.

---

### 2️⃣ Monitoring-lus

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

De lus:

* loopt gedurende de opgegeven tijd
* vraagt regelmatig de huidige DOM-status op
* bewaart geen historie — alleen de huidige momentopname

---

### 3️⃣ De huidige status van het orderboek ophalen

```python
dom_data = await account.market_book_get(symbol)
```

De methode geeft terug:

* een lijst met orderniveaus
* elk niveau bevat prijs, volume en type

Dit is **een momentopname van de marktstatus op het huidige moment in de tijd**.

---

### 4️⃣ De niveaus weergeven

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

De gebruikerscode:

* kiest hoeveel niveaus worden weergegeven
* interpreteert het ordertype (BUY / SELL)
* maakt de uitvoer op

De API neemt niet deel aan de visualisatie.

---

### 5️⃣ Het abonnement afsluiten

```python
await account.market_book_release(symbol)
```

Belangrijk:

* de DOM moet expliciet worden afgesloten
* dit geeft de resources op de server en de terminal vrij
* zonder dit blijft het abonnement actief

---

## De rol van de low-level methoden

Duidelijke grens van de verantwoordelijkheid:

**`market_book_add`**:

* opent de DOM
* registreert het abonnement

**`market_book_get`**:

* geeft een momentopname van het huidige orderboek terug
* streamt geen gegevens

**`market_book_release`**:

* sluit de DOM
* geeft de resources vrij

**Gebruikerscode**:

* bepaalt de polling-frequentie
* maakt de gegevens op
* beslist hoe lang de markt wordt gemonitord

---

## Samenvatting

Dit voorbeeld illustreert het standaard DOM-patroon:

> **abonneren → regelmatig de status ophalen → verwerken → correct opzeggen**

De low-level methoden sturen de toegang tot de DOM, terwijl alle monitoring- en gegevensgebruikslogica aan de gebruikerskant blijft.
