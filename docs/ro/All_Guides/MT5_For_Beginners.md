# MT5 pentru începători: primii pași în tranzacționare

Dacă n-ai mai folosit MetaTrader 5 și ești la început în tranzacționare, acest ghid te ajută să îți deschizi primul cont demo și să te conectezi la el din Python cu PyMT5.

---

## Ce este MetaTrader 5 (MT5)?

**MetaTrader 5** este o platformă de tranzacționare folosită de milioane de traderi din întreaga lume. Cu ea poți:

- tranzacționa valute, acțiuni, mărfuri și criptomonede
- analiza piețele cu ajutorul graficelor și al indicatorilor
- rula strategii automate de tranzacționare
- urmări pozițiile în timp real

MT5 îți oferă acces la piețele financiare, iar PyMT5 îți permite să controlezi platforma din cod Python.

---

## Cont demo sau cont real?

### De ce să începi cu un cont demo?

Un **cont demo** îți permite să exersezi fără să riști bani reali. Îți recomandăm să începi cu un astfel de cont:

- ✅ Exersezi cu fonduri virtuale, de obicei între 10.000 și 100.000 USD.
- ✅ Urmărești prețurile și evoluția pieței în timp real.
- ✅ Înveți să folosești MT5 înainte să riști bani reali.
- ✅ Poți dezvolta și testa aplicații PyMT5.

### Contul real

Pe un **cont real** tranzacționezi cu banii tăi. Treci la el după ce ai învățat cum funcționează MT5, ți-ai testat temeinic strategiile pe un cont demo și ai înțeles riscurile.

---

## Cum îți deschizi un cont demo

Ai două opțiuni: un cont creat pe loc prin MetaRPC Explorer, pentru **1 USD**, sau un cont **gratuit**, deschis direct în terminalul MT5.

### ⚡ Varianta rapidă pe mrpc.pro (1 USD)

[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) îți permite să creezi imediat un cont demo și să încerci API-ul din browser, fără să instalezi terminalul.

1. Autentifică-te și deschide [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client). Cheia API apare în partea de sus a paginii (*Active* · **Copy key**).
2. Serverul demo este prestabilit la `MetaQuotes-Demo`. Apasă **Open demo account ($1)**. Suma se scade din soldul contului MetaRPC asociat cheii API.
3. Contul se creează pe loc, iar pagina afișează numărul de cont, parola și serverul. Poți testa apelurile API direct acolo. Cheia se adaugă automat la cereri.

Copiază datele de conectare și urmează ghidul [Primii pași cu PyMT5](GETTING_STARTED.md) pentru a te conecta din Python.

### 🖥️ Varianta gratuită în terminalul MT5

Urmează pașii de mai jos pentru a crea un cont demo MetaQuotes direct în terminal.

### Pasul 1️⃣: Descarcă și instalează terminalul MT5

1. Deschide [pagina oficială de descărcare MetaTrader](https://www.metatrader5.com/en/download).
2. Descarcă versiunea pentru sistemul tău de operare (Windows, macOS sau Linux).
3. Instalează aplicația.

---

### Pasul 2️⃣: Deschide MT5 și găsește panoul Navigator

La pornire, MetaTrader 5 afișează de obicei o fereastră în care te poți înscrie în comunitatea MQL, poți deschide un cont sau te poți conecta la unul existent.

Dacă fereastra nu apare, caută panoul **Navigator**.

![Unde se află panoul Navigator](../../Guide_Images/1.%20NAV.png)

Panoul **Navigator** se află de obicei în stânga, sub **Market Watch**. Aici găsești secțiuni precum **Accounts** (conturi), **Subscriptions** (abonamente), **Indicators** (indicatori) și **Expert Advisors** (roboți de tranzacționare).

---

### Pasul 3️⃣: Deschide un cont demo nou

1. În panoul **Navigator**, caută secțiunea **Accounts**.
2. Fă clic dreapta pe **Accounts**.
3. Alege **Open an account** din meniul contextual.

Se va deschide fereastra de căutare a serverelor brokerilor.

---

### Pasul 4️⃣: Alege serverul demo MetaQuotes

Pentru primul cont, caută **MetaQuotes-Demo** sau **MetaQuotes Ltd** în lista de servere MT5. Este serverul demo standard pus la dispoziție de dezvoltatorii MetaTrader. Dacă nu apare în listă, folosește câmpul de căutare din partea de sus.

Selectează serverul MetaQuotes și apasă **Next**.

![Selectarea serverului MetaQuotes](../../Guide_Images/2.%20META.png)

---

### Pasul 5️⃣: Alege tipul contului

Pe ecranul următor poți deschide un cont demo nou sau te poți conecta la un cont existent, demo ori real. Alege prima opțiune, **Open a new demo account**, și apasă **Next**.

![Deschiderea unui cont demo nou](../../Guide_Images/3.%20OPEN.png)

---

### Pasul 6️⃣: Completează datele personale

- **Name** — prenumele
- **Last Name** — numele de familie
- **Email** — adresa de e-mail
- **Phone** — numărul de telefon, opțional pentru contul demo
- **Account Type** — tipul de cont dorit
- **Deposit** — suma virtuală inițială, de exemplu 10.000 USD
- **Leverage** — efectul de levier, de exemplu 1:100 pentru început
- **Currency** — moneda contului (USD, EUR etc.)

Bifează căsuța de acceptare a termenilor și condițiilor, apoi apasă **Next**.

![Formularul cu datele personale](../../Guide_Images/4.%20creator.png)

---

### Pasul 7️⃣: Salvează datele de conectare

După ce creează contul demo, MT5 afișează următoarele date:

- **Login** — numărul contului, de exemplu 591129415
- **Password** — parola principală, folosită pentru tranzacționare
- **Investor Password** — parola de investitor, pentru acces doar în citire
- **Server** — numele serverului, de exemplu `MetaQuotes-Demo`

**⚠️ Salvează imediat aceste date.** Îți vor trebui ca să te reconectezi la MT5 și să configurezi PyMT5 în `examples/0_common/settings.json`.

Apasă **Finish** pentru a încheia configurarea contului.

![Datele de conectare la cont](../../Guide_Images/5.%20OKK.png)

---

### Pasul 8️⃣: Configurează conexiunea din PyMT5

Deschide proiectul PyMT5, mergi la `examples/0_common/settings.json` și completează datele pe care tocmai le-ai salvat.

```json
{
  "user": 591129415,
  "password": "ParolaTaAici",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

- **user** — introdu numărul contului.
- **password** — introdu parola contului.
- **mt_cluster** — copiază exact numele serverului afișat în MT5, de exemplu `MetaQuotes-Demo`.
- **host, port, grpc_server** — păstrează valorile furnizate de echipa MetaRPC.
- **api_key** — introdu cheia MetaRPC. Pentru o probă poți folosi `"TRIAL"`. Poți furniza cheia și prin variabila de mediu `MRPC_API_KEY`.

---

### Pasul 9️⃣: Verifică dacă MT5 s-a conectat

Terminalul MT5 ar trebui să te conecteze automat la noul cont demo. Uită-te în colțul din dreapta jos al ferestrei. Ar trebui să vezi indicatorul verde de conectare și soldul contului, de exemplu 10.000 USD.

---

### Pasul 🔟: Rulează primele exemple PyMT5

După ce ai creat contul demo și ai completat `settings.json`, poți rula exemplele.

```bash
# Intră în directorul cu exemple
cd examples

# Rulează primul exemplu
python main.py 1

# Sau deschide meniul interactiv
python main.py
```

Tranzacțiile executate prin PyMT5 apar în terminalul MT5 în timp real, iar rezultatul lor se reflectă în soldul contului demo. Fondurile sunt virtuale, așa că poți experimenta fără să riști bani reali.

---

## 💡 Noțiuni de bază în tranzacționare

### Sold, capital propriu și marjă

| Termen | Ce înseamnă |
| ---- | ----------- |
| **Sold (Balance)** | Suma din cont după înregistrarea tranzacțiilor închise. |
| **Capital propriu (Equity)** | Soldul ajustat cu profitul sau pierderea pozițiilor deschise. |
| **Marjă (Margin)** | Suma rezervată pentru menținerea pozițiilor deschise. |
| **Marjă disponibilă (Free margin)** | Suma disponibilă pentru deschiderea unor poziții noi. |

Cât timp o poziție este deschisă, capitalul propriu variază cu fiecare cotație. Când închizi poziția, rezultatul se înregistrează în sold. În PyMT5 poți citi aceste valori cu `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` și `sugar.get_free_margin()`.

### Cumpărare și vânzare

* **Buy** (poziție long) — câștigi dacă prețul crește.
* **Sell** (poziție short) — câștigi dacă prețul scade.

Volumul se exprimă în **loturi**. Un volum de `0.01` înseamnă un microlot, de obicei cel mai mic volum disponibil.

Poți intra în piață în două moduri:

* **Ordin la piață** — se execută imediat la prețul disponibil (`sugar.buy_market` / `sugar.sell_market`).
* **Ordin în așteptare** — se declanșează când cotația atinge prețul stabilit. Un ordin **LIMIT** urmărește un preț mai avantajos, iar un ordin **STOP** urmărește depășirea unui prag (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Cum protejezi o poziție

* **Stop Loss (SL)** — declanșează închiderea poziției dacă prețul evoluează împotriva ta și atinge pragul stabilit.
* **Take Profit (TP)** — declanșează închiderea poziției când prețul atinge ținta de profit.

Poți stabili direct nivelurile de preț sau poți lăsa SDK-ul să le calculeze pornind de la distanțe exprimate în **pips**.

```python
# Stop la 20 de pips, țintă la 40 de pips, volum calculat pentru un risc de 1% din sold
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordine, poziții și execuții

* Un **ordin** este instrucțiunea de tranzacționare.
* O **poziție** este expunerea deschisă care rezultă din tranzacție.
* O **execuție** (*deal*) înregistrează executarea totală sau parțială a ordinului și contribuie la formarea poziției.

Spre deosebire de MT4, MT5 le tratează ca entități distincte. Un ordin BUY executat la piață îți deschide o poziție identificată printr-un **ticket**. Acest număr este returnat de `buy_market()` și se transmite apoi la `close_position(ticket)`.

---

## 🧩 Tipuri de parole în MT5

### Parola principală (Master Password)

Este parola stabilită la deschiderea contului. Îți oferă acces complet la cont, inclusiv pentru deschiderea și închiderea pozițiilor, modificarea setărilor și, pe un cont real, depuneri și retrageri. Folosește-o și pentru aplicațiile PyMT5 care efectuează tranzacții.

### Parola de investitor (Investor Password)

Îți permite să vezi pozițiile, soldul și istoricul contului. Accesul este doar în citire. Această parolă este potrivită pentru a le arăta rezultatele altor persoane sau pentru a conecta instrumente de monitorizare, audit și analiză.

Pentru a seta o parolă de investitor:

1. În MT5, deschide **Tools → Options**.
2. Selectează fila **Server**.
3. Apasă **Change** lângă **Investor Password**.
4. Setează noua parolă.

---

## Alegerea unui broker (opțional)

Poți exersa pe serverul demo MetaQuotes. Dacă vrei să tranzacționezi ulterior pe un cont real sau cauți alte spread-uri, alte instrumente ori asistență în regiunea ta, poți alege un broker.

### Brokeri care oferă MT5

**Notă:** Lista are caracter informativ. Informează-te înainte să alegi un broker.

- **IC Markets** — cunoscut pentru tranzacționarea valutară și spread-urile mici.
- **Pepperstone** — broker reglementat, accesibil începătorilor.
- **OANDA** — broker cunoscut care acceptă clienți din SUA.
- **XM** — permite deschiderea facilă a mai multor tipuri de cont.
- **RoboForex** — oferă opțiuni pentru tranzacționare automată.
- **FxPro** — oferă conturi demo și este folosit în exemplele PyMT5.

### Ce merită să verifici

- ✅ **Reglementare** — verifică dacă brokerul este autorizat de o autoritate precum FCA, ASIC sau CySEC.
- ✅ **Compatibilitate cu MT5** — verifică dacă oferă explicit MT5.
- ✅ **Cont demo** — caută un cont demo gratuit și verifică durata lui. Multe conturi demo devin inactive după 30 de zile.
- ✅ **Spread-uri** — spread-urile mai mici reduc costul tranzacțiilor.
- ✅ **Asistență** — verifică dacă poți primi rapid ajutor în limba ta.

---

## Ce urmează?

### 1. Configurează PyMT5

Pentru a conecta PyMT5 la contul tău MT5, urmează ghidul [Primii pași cu PyMT5](GETTING_STARTED.md).

### 2. Alege nivelul API potrivit

PyMT5 are trei niveluri. Poți începe cu oricare dintre ele, în funcție de cât control îți trebuie.

#### Nivelul 1: MT5Account (apeluri gRPC de nivel jos)

👉 **[Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- Trimite apeluri gRPC direct către terminalul MT5.
- Stă la baza celorlalte două niveluri.
- Îți oferă control detaliat asupra apelurilor și este potrivit pentru utilizatorii avansați.

#### Nivelul 2: MT5Service (interfață simplificată)

👉 **[Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)**

- Oferă metode construite peste apelurile gRPC din MT5Account.
- Simplifică tratarea erorilor și interpretarea răspunsurilor.
- Acoperă cele mai frecvente operațiuni de tranzacționare.

#### Nivelul 3: MT5Sugar (metode de nivel înalt)

👉 **[Prezentarea API-ului MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- Oferă metode mai concise, valori implicite și operațiuni care pot fi înlănțuite.
- Este potrivit pentru început, pentru prototipuri și pentru strategii simple.

---

## Ce să ai în vedere

### 🛡️ Securitate

- Păstrează parola principală doar pentru tine.
- Folosește parola de investitor pentru monitorizare și analiză.
- Păstrează datele de conectare într-un loc sigur, de exemplu într-un manager de parole.

### 📊 Gestionarea riscului

Formează-ți obiceiuri bune încă de pe contul demo:

- Folosește întotdeauna Stop Loss.
- Limitează riscul la 1–2% pe tranzacție.
- Înțelege cum se calculează volumul unei poziții.

### 🧪 Testare

- Testează mai întâi tot codul PyMT5 pe un cont demo.
- Verifică strategiile timp de câteva săptămâni sau luni.
- Rezultatele pe un cont demo nu garantează rezultate similare pe un cont real.

### 📚 Învățare

- Acordă-ți timp să înveți bazele tranzacționării.
- La început, concentrează-te pe ce înveți.
- Poți apela la cursuri, cărți și comunități de traderi.

---

## Comenzi Python utile

### Instalare

```bash
# Instalează pachetul PyMT5 și dependențele lui
pip install MetaRpcMT5
```

### Rularea exemplelor

```bash
# Intră mai întâi în directorul cu exemple
cd examples

# Varianta 1: Rulează un exemplu după număr
python main.py 1

# Varianta 2: Deschide meniul interactiv
python main.py

# Varianta 3: Rulează direct fișierul exemplului
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Verificarea mediului

```bash
# Verifică versiunea Python (ai nevoie de 3.8 sau mai recentă)
python --version
```

---

**Ești gata să scrii cod?** Urmează ghidul [Primii pași cu PyMT5](GETTING_STARTED.md) ca să te conectezi la contul MT5.

**Spor la învățat! 🚀**
