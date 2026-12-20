## on_position_profit — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de streaming de nivel jos `on_position_profit()` pentru a **urmări în timp real modificările profitului pozițiilor deschise** și a trimite automat o cerere de tranzacționare când este îndeplinită o condiție.

Exemplul implementează o regulă Take Profit în aplicația client:

> Când profitul poziției atinge pragul stabilit, aplicația trimite automat o cerere de închidere.

Regula rulează în aplicație și folosește fluxul de actualizări. Pentru a funcționa, aplicația trebuie să rămână conectată.

---

## Semnătura metodei

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Caracteristici:

* fluxul este asincron și se parcurge cu `async for`
* metoda furnizează actualizări pe durata abonamentului
* fiecare mesaj conține **modificări**, fără a relua întreaga stare a contului
* deciziile de tranzacționare se iau în aplicația client

---

## 🧩 Exemplu de cod — Închidere automată la atingerea profitului țintă

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Închidere automată la pragul de profit"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCES] Poziția nr. {pos.ticket} a fost închisă")
            else:
                print(f"[ÎNCHIDERE NECONFIRMATĂ] Cod: {result.returned_code}")
                print(f"Descriere: {result.returned_code_description}")
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Abonarea la fluxul de actualizări ale profitului

```python
async for update in account.on_position_profit(...):
```

La abonare:

* se deschide fluxul de actualizări ale profitului
* serverul trimite date periodic
* bucla continuă până când fluxul se încheie sau este oprit

Același abonament poate furniza mai multe actualizări.

---

### 2️⃣ Intervalul de actualizare

```python
interval_ms=500
```

Parametrul controlează:

* frecvența cu care serverul verifică datele
* echilibrul dintre promptitudinea actualizărilor și sarcina de procesare

Verificarea are loc la intervalul specificat.

---

### 3️⃣ Omiterea actualizărilor goale

```python
ignore_empty=True
```

Când opțiunea este activă:

* mesajele fără modificări sunt omise
* aplicația primește doar actualizările cu date

Astfel, codul are mai puține mesaje de procesat.

---

### 4️⃣ Prelucrarea pozițiilor actualizate

```python
for pos in update.updated_positions:
```

Lista `updated_positions`:

* conține pozițiile al căror profit s-a modificat
* poate acoperi doar o parte dintre pozițiile deschise
* permite prelucrarea fiecărei modificări pe măsură ce sosește

---

### 5️⃣ Verificarea pragului de profit

```python
if pos.profit >= target_profit:
```

Regula de închidere aparține aplicației:

* aplicația stabilește pragul `target_profit`
* compară profitul raportat cu pragul
* fluxul furnizează valorile folosite în comparație

---

### 6️⃣ Trimiterea cererii de închidere

```python
result = await account.order_close(close_req)
```

Când profitul atinge pragul:

* aplicația trimite cererea de închidere a poziției
* starea contului se poate modifica
* serverul încearcă să execute operațiunea de tranzacționare

---

### 7️⃣ Verificarea rezultatului închiderii

```python
if result.returned_code == 10009:
```

Verifică răspunsul și pentru închiderea automată:

* codul returnat indică rezultatul operațiunii
* codul `10009` confirmă executarea
* dacă executarea nu este confirmată, consultă descrierea returnată de server

---

## Rolul metodelor de nivel jos

Fluxul furnizează datele, iar cererea de închidere ajunge la server separat:

**`on_position_profit()`**:

* furnizează actualizări ale profitului
* raportează modificările pozițiilor
* lasă închiderea în sarcina aplicației

**`order_close()`**:

* trimite cererea de închidere
* solicită închiderea poziției pe server
* returnează rezultatul

**Codul clientului**:

* stabilește profitul țintă
* decide când trimite cererea de închidere
* leagă actualizarea de acțiunea de tranzacționare

---

## Fluxul de lucru

Exemplul urmează trei pași:

> **primește actualizarea → verifică pragul → trimite cererea**

În termenii strategiei:

> **urmărește profitul → detectează atingerea pragului → solicită închiderea**

---

## Rezumat

`on_position_profit()` permite aplicației să **reacționeze la modificările profitului pozițiilor deschise**.

Fluxul poate alimenta reguli proprii de administrare a pozițiilor:

* închidere la un prag de profit
* ajustare dinamică a pragurilor de ieșire
* ieșire pe baza limitelor de risc

Aplicația aplică regulile proprii datelor furnizate de flux.
