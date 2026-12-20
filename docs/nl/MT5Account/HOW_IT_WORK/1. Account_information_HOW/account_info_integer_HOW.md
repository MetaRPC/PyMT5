## account_info_integer — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je **integer-accounteigenschappen** kunt ophalen met de asynchrone low-level methode `account_info_integer()`.

De methode wordt gebruikt om waarden op te vragen die in MetaTrader als gehele getallen worden weergegeven: of traden is toegestaan, de omvang van de hefboom, de account-login, de trade-modus en andere vlaggen of parameters.

In tegenstelling tot `account_info_double()` geeft deze methode altijd een **geheel getal (`int`)** terug.

---

## Methodesignatuur

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Belangrijkste punten:**

* De methode is asynchroon en wordt met `await` aangeroepen.
* `property_id` geeft aan **welke integer-eigenschap** van het account wordt opgevraagd.
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd van de aanroep.
* Het resultaat wordt teruggegeven als een gewone Python-`int`.

---

## 🧩 Codevoorbeeld — Voorafgaande validatie van het account vóór het traden

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controleren: is traden toegestaan op het account
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Traden is uitgeschakeld op dit account")
        return False

    # Controleren: is de hefboom correct geconfigureerd
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ongeldige hefboominstelling")
        return False

    print(f"[OK] Account klaar om te traden (Hefboom: 1:{leverage})")
    return True
```

In dit voorbeeld wordt `account_info_integer()` gebruikt als bron van **vlaggen en parameters** die nodig zijn voor een basisvalidatie van de gereedheid van het account om te traden.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Handelsrechten controleren

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Hier wordt een verzoek gedaan voor een enkele integer-accounteigenschap — een vlag die aangeeft of traden is toegestaan.

* de methode voert een asynchrone aanroep uit
* de teruggegeven waarde is een geheel getal (`int`)

In de praktijk wordt deze waarde gebruikt als booleaanse vlag:

* `0` — traden is uitgeschakeld
* een waarde ongelijk aan nul — traden is toegestaan

De methode zelf **interpreteert** deze waarde **niet** — ze geeft alleen een getal terug.

---

### 2️⃣ De waarde gebruiken in de applicatielogica

```python
if not trade_allowed:
    print("[ERROR] Traden is uitgeschakeld op dit account")
    return False
```

In dit stadium begint de gewone gebruikerslogica:

* de waarde die van `account_info_integer()` is ontvangen, wordt in een conditie gebruikt
* wanneer traden is uitgeschakeld, wordt de uitvoering van de functie beëindigd

Deze beslissing valt volledig **buiten de verantwoordelijkheid van de low-level API**.

---

### 3️⃣ De hefboom controleren

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Hier wordt een tweede aanroep van dezelfde methode uitgevoerd, maar met een andere `property_id`.

Belangrijk:

* elke aanroep vraagt **precies één eigenschap** op
* de methode cachet geen waarden
* elke waarde wordt onafhankelijk opgehaald

---

### 4️⃣ De controle toepassen

```python
if leverage < 1:
    print("[ERROR] Ongeldige hefboominstelling")
    return False
```

De ontvangen waarde wordt direct gebruikt:

* vergeleken met een verwachte drempelwaarde
* wanneer de waarde onjuist is, wordt de uitvoering onderbroken

Net als in het vorige geval:

* weet de methode niet welke hefboom als acceptabel wordt beschouwd
* is de interpretatie van de waarde de verantwoordelijkheid van de aanroepende code

---

## Samenvatting

In dit voorbeeld wordt `account_info_integer()` gebruikt als eenvoudige bron van integer-accountparameters.

De methode wordt meerdere keren aangeroepen met een verschillende `property_id`, en alle besluitvormingslogica wordt bovenop de teruggegeven waarden opgebouwd.

Deze aanpak maakt het mogelijk om:

* het ophalen van data te scheiden van de interpretatie
* de low-level API in verschillende strategieën te hergebruiken
* het gedrag van de trading-logica expliciet te sturen
