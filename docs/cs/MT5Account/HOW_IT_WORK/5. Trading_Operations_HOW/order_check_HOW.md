## order_check — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_check()` **ověřit proveditelnost obchodního požadavku** před jeho skutečným odesláním na server.

Metoda se používá ve fázi *pre-trade validace* a odpovídá na klíčovou otázku:

> „Přijme server takový obchod právě teď za aktuálních podmínek?"

Důležité: `order_check()` **neotevírá obchod** a **nemění stav účtu**. Používá se výhradně k ověření.

---

## Signatura metody

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Klíčové body:

* metoda je asynchronní
* přijímá téměř kompletní obchodní požadavek
* provádí validaci na straně serveru
* nevytváří pokyn a nerezervuje prostředky

---

## 🧩 Příklad kódu — Kontrola více objemů

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Kontrola objemů pro EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Marže: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Volné: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Procházení potenciálních objemů

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Zde uživatelský kód:

* definuje možné velikosti pozic
* předem neví, které jsou přijatelné
* používá `order_check()` jako ověřovací nástroj

---

### 2️⃣ Sestavení obchodního požadavku

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Důležité:

* struktura požadavku odpovídá reálnému pokynu
* jsou nastaveny všechny kriticky důležité parametry
* jde o *plánovaný*, nikoli skutečný obchod

---

### 3️⃣ Validace pokynu na straně serveru

```python
result = await account.order_check(request)
```

V této fázi server kontroluje:

* správnost parametrů
* dostatečnost prostředků
* obchodní omezení brokera
* aktuální tržní podmínky
* možnost provedení (filling, deviation)

Nedochází k žádným změnám stavu účtu.

---

### 4️⃣ Analýza výsledku validace

```python
result.mql_trade_check_result.returned_code
```

Interpretace:

* `0` — pokyn lze provést
* nenulová hodnota — pokyn bude zamítnut

Dodatečně se vrací:

* vypočtená marže
* volná marže po obchodu
* textový komentář vysvětlující důvod zamítnutí

---

### 5️⃣ Určení přijatelného rozsahu objemů

Procházením objemů uživatelský kód:

* najde maximální přijatelný objem
* vidí, kde začíná zamítnutí
* získá přesný důvod omezení

Jde o poslední fázi před skutečným obchodováním.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_check()`**:

* validuje obchodní požadavek na serveru
* vrací technický výsledek validace
* nečiní obchodní rozhodnutí

**Uživatelský kód**:

* sestavuje parametry obchodu
* prochází objemy
* interpretuje výsledek
* rozhoduje, zda pokyn odeslat

---

## Shrnutí

Tento příklad ilustruje poslední bezpečný krok před obchodováním:

> **zkontroluj proveditelnost → analyzuj výsledek → rozhodni se**

Metoda `order_check()` je navržena pro přísnou pre-trade validaci a měla by se používat **před `order_send()`**, zejména při dynamickém výběru objemu a v automatizovaném obchodování.
