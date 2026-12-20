## account_summary — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je een **samenvatting van een trading-account** kunt ophalen met de asynchrone low-level methode `account_summary()`.

In tegenstelling tot de `account_info_*`-methoden, die één specifieke waarde teruggeven, wordt `account_summary()` gebruikt wanneer je **meerdere gerelateerde accountparameters tegelijk** nodig hebt.

De methode voert **één verzoek** uit en geeft een object terug met vooraf verzamelde gegevens over de accountstatus.

---

## Methodesignatuur

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* De parameters `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* De methode accepteert geen `property_id`, omdat ze **een set waarden** teruggeeft en niet een enkel veld

---

## 🧩 Codevoorbeeld — Het trading-risico beoordelen

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Risicofactoren berekenen
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risiconiveau
    if leverage > 200:
        risk = "HOOG"
    elif leverage > 100:
        risk = "GEMIDDELD"
    else:
        risk = "LAAG"

    # Huidige verliezen controleren
    if equity < balance * 0.9:
        risk = "HOOG"

    print(f"Risicobeoordeling: {risk}")
    print(f"  Hefboom: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

In dit voorbeeld wordt `account_summary()` gebruikt om de huidige accountstatus op te halen en vervolgens het niveau van het trading-risico te beoordelen.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De samenvattingsgegevens van het account ophalen

```python
summary = await account.account_summary()
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

* De methode vraagt de volledige accountstatus op
* Het resultaat is een `summary`-object
* Er zijn geen herhaalde API-aanroepen nodig om individuele velden te lezen

Na deze regel zijn alle benodigde gegevens al lokaal beschikbaar.

---

### 2️⃣ Waarden uit de samenvatting halen

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Hier vindt geen servercommunicatie plaats.

* `summary` is een gewoon Python-object
* De waarden zijn toegankelijk als attributen
* Het lezen van velden is een lokale bewerking

Elke regel haalt eenvoudigweg de benodigde parameter uit de reeds opgehaalde momentopname van de accountstatus.

---

### 3️⃣ Initiële risicobeoordeling op basis van de hefboom

```python
if leverage > 200:
    risk = "HOOG"
elif leverage > 100:
    risk = "GEMIDDELD"
else:
    risk = "LAAG"
```

De applicatielogica voor risicobeoordeling begint.

* Alleen de hefboomwaarde wordt gebruikt
* De drempelwaarden worden gedefinieerd
* Er wordt een basisrisiconiveau geselecteerd

Deze drempelwaarden maken deel uit van de gebruikerslogica en houden geen verband met de werking van de API.

---

### 4️⃣ Aanvullende controle op huidige verliezen

```python
if equity < balance * 0.9:
    risk = "HOOG"
```

Een tweede controle vult de initiële beoordeling aan.

* De huidige equity wordt vergeleken met het saldo
* Als de verliezen de opgegeven drempelwaarde overschrijden, wordt het risico verhoogd

Hier wordt een gewone rekenkundige vergelijking gebruikt, zonder speciale regels.

---

### 5️⃣ Uitvoer en teruggave van het resultaat

```python
print(f"Risicobeoordeling: {risk}")
...
return risk
```

Aan het einde van de functie:

* Wordt de uiteindelijke risicobeoordeling afgedrukt
* Wordt een string-waarde van het risiconiveau teruggegeven

Wat er vervolgens met dit resultaat gebeurt, is aan de aanroepende code.

---

## Samenvatting

In dit voorbeeld wordt `account_summary()` gebruikt als bron van een **momentopname van de accountstatus**.

Eén API-aanroep geeft een set gerelateerde parameters terug, waarna alle analyse- en besluitvormingslogica lokaal wordt uitgevoerd, zonder aanvullende serververzoeken.
