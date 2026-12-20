## order_close — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_close()` **skutečně uzavřít již otevřenou obchodní pozici**.

Na rozdíl od výpočetních a validačních metod `order_close()` zahajuje **skutečnou obchodní operaci**, která:

* mění stav účtu
* uzavírá pozici
* fixuje finanční výsledek

Metoda se používá, když pozice již existuje a je znám její `ticket`.

---

## Signatura metody

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Klíčové body:

* metoda je asynchronní
* provádí obchodní operaci
* pracuje s konkrétním ticketem
* vrací výsledek provedení

---

## 🧩 Příklad kódu — Uzavření celé pozice

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = úplné uzavření pozice
    slippage=20      # maximální přijatelný slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Pozice uzavřena")
else:
    print(f"[FAILED] Kód: {result.returned_code}")
    print(f"Popis: {result.returned_code_description}")
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Zadání ticketu pozice

```python
ticket=123456
```

Ticket jednoznačně identifikuje pozici:

* metoda pozici automaticky nevyhledává
* předem nekontroluje její existenci
* odpovědnost za správnost ticketu nese uživatel

Pokud je ticket nesprávný — server vrátí chybu.

---

### 2️⃣ Úplné uzavření pozice přes `volume = 0`

```python
volume=0
```

Vlastnost parametru:

* `0` znamená **úplné uzavření pozice**
* server si sám určí aktuální objem pozice
* není potřeba znát skutečnou velikost

Pokud zadáte `volume > 0`, provede se **částečné uzavření**.

---

### 3️⃣ Řízení slippage

```python
slippage=20
```

Tento parametr nastavuje:

* maximální přijatelnou odchylku ceny
* ochranu proti nepříznivému provedení
* obchodní omezení, nikoli logiku API

Pokud se cena posunula mimo přijatelný rozsah — uzavření může být zamítnuto.

---

### 4️⃣ Provedení obchodní operace

```python
result = await account.order_close(request)
```

V této fázi:

* se na server odešle obchodní příkaz
* dojde k pokusu uzavřít pozici za tržní cenu
* stav účtu se může změnit

Jde o **nebezpečnou operaci** v tom smyslu, že ovlivňuje obchodní výsledek.

---

### 5️⃣ Kontrola výsledku provedení

```python
result.returned_code
```

Návratový kód určuje výsledek operace:

* `10009` — úspěšné provedení
* jakákoli jiná hodnota — zamítnutí

Dodatečně se vrací textový popis důvodu zamítnutí.

Kontrola výsledku je povinnou součástí správného použití metody.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_close()`**:

* odesílá příkaz k uzavření pozice
* pokouší se jej provést na serveru
* vrací technický výsledek

**Uživatelský kód**:

* vybírá pozici k uzavření
* určuje objem uzavření
* nastavuje přijatelný slippage
* analyzuje výsledek
* činí další rozhodnutí

---

## Shrnutí

Metoda `order_close()` se používá pro **explicitní a řízené uzavírání pozic**.

Správný vzor použití:

> **sestav požadavek → odešli → zkontroluj výsledek → jednej dál**

Jde o základní stavební blok pro automatizované obchodní systémy, řízení rizika a strategie výstupu z trhu.
