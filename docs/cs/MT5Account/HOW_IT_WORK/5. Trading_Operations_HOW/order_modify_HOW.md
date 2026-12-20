## order_modify — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_modify()` **upravit parametry již existujícího pokynu**, konkrétně — **změnit vstupní cenu čekajícího pokynu**.

Důležité pochopit:

* pokyn **již existuje**
* má `ticket`
* metoda **nevytváří nový pokyn**
* metoda **neotevírá pozici**

Používá se, když potřebujete přizpůsobit dříve zadaný pokyn aktuální tržní situaci.

---

## Signatura metody

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Klíčové body:

* metoda je asynchronní
* provádí reálnou obchodní akci
* pracuje s existujícím pokynem podle `ticket`
* upravuje **pouze explicitně zadané parametry**

---

## 🧩 Příklad kódu — Úprava ceny čekajícího pokynu

```python
# Získání aktuální ceny instrumentu
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Výpočet nové ceny (15 pips pod trhem)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Sestavení požadavku na úpravu pokynu
request = OrderModifyRequest(
    ticket=789012,      # ticket existujícího čekajícího pokynu
    stop_loss=0,        # SL se nemění
    take_profit=0,      # TP se nemění
    price=new_price     # nová vstupní cena
)

result = await account.order_modify(request)
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Získání aktuální tržní ceny

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

V tomto kroku:

* se vyžádá poslední tick pro symbol
* se použije aktuální cena Bid
* API vrací pouze tržní data, bez obchodní logiky

Cena se použije jako základ pro výpočet nové ceny pokynu.

---

### 2️⃣ Výpočet nové ceny pro čekající pokyn

```python
new_price = current_bid - (15 * pip_size)
```

Jde o uživatelskou obchodní logiku:

* pokyn se posune pod aktuální cenu
* typický scénář pro BUY LIMIT
* velikost posunu (15 pips) je dána strategií

API se tohoto kroku neúčastní.

---

### 3️⃣ Sestavení OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Klíčové body:

* `ticket` — identifikátor upravovaného pokynu
* **mění se pouze parametr `price`**
* parametry SL a TP jsou explicitně označeny jako nezměněné

Metoda `order_modify()` nečiní žádné předpoklady a nemění parametry, které nebyly předány.

---

### 4️⃣ Odeslání příkazu k úpravě

```python
result = await account.order_modify(request)
```

V této fázi:

* se na server odešle obchodní příkaz
* server zkontroluje platnost nové ceny
* zohlední se omezení brokera a obchodní pravidla

Pokyn je buď upraven, nebo je operace zamítnuta.

---

### 5️⃣ Výsledek operace

Odpověď obsahuje:

* kód provedení operace
* popis výsledku
* aktualizované informace o pokynu

Výsledek **musí být zkontrolován** uživatelským kódem.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_modify()`**:

* přijímá požadavek na úpravu pokynu
* pokouší se aplikovat změny na serveru
* vrací technický výsledek
* nepočítá obchodní logiku

**Uživatelský kód**:

* rozhoduje, kdy a proč pokyn změnit
* vypočítává novou cenu
* vybírá parametry k úpravě
* analyzuje výsledek operace

---

## Shrnutí

Metoda `order_modify()` se používá pro **přesnou úpravu parametrů existujícího pokynu**.

Správný vzor použití:

> **získej tržní data → vypočti nové parametry → odešli úpravu → zkontroluj výsledek**

Je to klíčový nástroj pro dynamickou správu čekajících pokynů v automatizovaných obchodních strategiích.
