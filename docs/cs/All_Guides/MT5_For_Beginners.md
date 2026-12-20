# MT5 pro začátečníky: Vaše první kroky v obchodování

Vítejte! Tento průvodce je určen úplným začátečníkům, kteří nikdy nepracovali s MetaTrader 5 ani s obchodováním. Provedeme vás vším, co potřebujete vědět, abyste mohli začít.

---

## Co je MetaTrader 5 (MT5)?

**MetaTrader 5** je výkonná obchodní platforma, kterou po celém světě používají miliony obchodníků. Umožňuje vám:

- Obchodovat forex, akcie, komodity a kryptoměny
- Analyzovat trhy pomocí grafů a indikátorů
- Provádět automatizované obchodní strategie
- Sledovat své pozice v reálném čase

Představte si MT5 jako svůj „kokpit" pro přístup na finanční trhy. PyMT5 vám umožňuje tento kokpit programově ovládat pomocí Pythonu.

---

## Demo vs. reálný účet: Začněte bezpečně

### Proč začít s demo účtem?

**Demo účet** je cvičný účet bez rizika s virtuálními penězi. **Důrazně doporučujeme** začít s demem hned z několika důvodů:

- ✅ **Nulové riziko** – cvičte s virtuálními prostředky (obvykle $10 000 – $100 000)
- ✅ **Reálné tržní podmínky** – živé ceny a chování trhu
- ✅ **Naučte se platformu** – pochopte, jak MT5 funguje, než budete riskovat skutečné peníze
- ✅ **Otestujte svůj kód** – ideální pro vývoj a testování vašich aplikací PyMT5

### Reálný účet

**Reálný účet** používá vaše skutečné peníze. Na reálné obchodování přejděte teprve tehdy, až:

- Pochopíte, jak MT5 funguje
- Důkladně otestujete své strategie na demu
- Budete si vědomi souvisejících rizik

---

## Rychlý start: Vytvoření demo účtu

Demo účet MT5 můžete získat dvěma způsoby — **okamžitě za $1** přes MetaRPC Explorer, nebo **zdarma** vytvořením v terminálu MT5 (podrobný postup níže).

### ⚡ Nejrychleji — jedním kliknutím na mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (živé hřiště pro API) vám demo účet vytvoří okamžitě — bez instalace terminálu:

1. Otevřete **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (nejprve se přihlaste). Váš **API klíč** je již zobrazen nahoře (*Active* · **Copy key**).
2. Demo **server je pevně nastaven na `MetaQuotes-Demo`**. Klikněte na **Open demo account ($1)**. **$1 se strhne z vašeho zůstatku u MetaRPC** (z účtu, který drží váš API klíč) — *nikoli* u brokera.
3. Demo se vytvoří **okamžitě** s připraveným **loginem / heslem / serverem** — rovnou na té stránce můžete dokonce spouštět reálná volání API (klíč se připojí automaticky).

Zkopírujte si demo **login / heslo / server** a skočte rovnou na [Začínáme](GETTING_STARTED.md), abyste se připojili z Pythonu.

### 🖥️ Zdarma — vytvořte demo v terminálu MT5

Bezplatná cesta: vytvořte demo účet MetaQuotes přímo přes aplikaci terminálu MT5. Zbytek této části vás jím provede krok za krokem.

### Krok 1️⃣: Stažení a instalace terminálu MT5

1. Navštivte oficiální web MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Stáhněte si verzi pro svůj operační systém (Windows/Mac/Linux)

3. Nainstalujte aplikaci

---

### Krok 2️⃣: Spuštění MT5 a nalezení panelu Navigator

Když otevřete aplikaci MetaTrader 5, obvykle se zobrazí vyskakovací okno nabízející:

- Registraci do komunity MQL

- Otevření nového účtu nebo přihlášení ke stávajícímu

Pokud se toto okno nezobrazí automaticky, musíte najít panel **Navigator**.

![Umístění panelu Navigator](../Guide_Images/1.%20NAV.png)


**Jak najít panel Navigator:**

Panel **Navigator** se obvykle nachází na **levé straně** obrazovky, pod panelem **Market Watch**.

**Uvnitř panelu Navigator** uvidíte několik sekcí:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- A další

---

### Krok 3️⃣: Otevření nového demo účtu

1. V panelu **Navigator** najděte sekci **Accounts**
2. **Klikněte pravým tlačítkem** na „Accounts"
3. Z kontextového menu vyberte **„Open an account"**

Tím se otevře panel pro vyhledání serveru brokera.

---

### Krok 4️⃣: Výběr serveru MetaQuotes Demo

Ve vyhledávacím okně brokera uvidíte seznam dostupných serverů MT5.

**Pro svůj první demo účet použijeme nejjednodušší možnost:**

- V seznamu hledejte **„MetaQuotes-Demo"** nebo **„MetaQuotes Ltd"**
- Toto je standardní demo server poskytovaný vývojáři MetaTrader
- Pokud ho hned nevidíte, použijte vyhledávací pole nahoře

**Vyberte server MetaQuotes** a klikněte na **Next**.

![Výběr serveru MetaQuotes](../Guide_Images/2.%20META.png)

---

### Krok 5️⃣: Výběr typu účtu

Na další obrazovce budete mít možnosti:

- **Open a new demo account** (horní možnost)
- Přihlášení ke stávajícímu účtu (demo nebo reálnému)

**Vyberte „Open a new demo account"** a klikněte na **Next**.

![Otevření nového demo účtu](../Guide_Images/3.%20OPEN.png)


---

### Krok 6️⃣: Vyplnění osobních údajů

Nyní uvidíte formulář, který si vyžádá vaše údaje:

- **Name**: Vaše křestní jméno
- **Last Name**: Vaše příjmení
- **Email**: Vaše e-mailová adresa
- **Phone**: Nepovinné (u dema lze přeskočit)
- **Account Type**: Zvolte preferované nastavení účtu
- **Deposit**: Virtuální částka (např. $10 000)
- **Leverage**: 1:100 je dobrý výchozí bod
- **Currency**: USD, EUR atd.

**Zaškrtněte políčko** pro souhlas s podmínkami a poté klikněte na **Next**.

![Formulář osobních údajů](../Guide_Images/4.%20creator.png)

---

### Krok 7️⃣: Uložení přihlašovacích údajů účtu

MT5 nyní vytvoří váš demo účet a zobrazí vaše přihlašovací údaje:

**Zobrazené důležité údaje:**

- **Login**: Číslo vašeho účtu (např. 591129415)
- **Password**: Vaše hlavní heslo pro obchodování
- **Investor Password**: Heslo pouze pro čtení (pro sledování)
- **Server**: Název serveru (např. „MetaQuotes-Demo")

**⚠️ ZÁSADNĚ DŮLEŽITÉ**: **Tyto údaje si okamžitě uložte!** Budete je potřebovat pro:

- Opětovné přihlášení do MT5
- Konfiguraci PyMT5 v `examples/0_common/settings.json`

Kliknutím na **Finish** dokončíte vytvoření účtu.

![Přihlašovací údaje účtu](../Guide_Images/5.%20OKK.png)

---

### Krok 8️⃣: Konfigurace PyMT5 s vašimi přihlašovacími údaji

Nyní, když máte demo účet MT5, musíte PyMT5 nakonfigurovat tak, aby se k němu připojilo.

1. Otevřete svůj projekt PyMT5
2. Přejděte na **`examples/0_common/settings.json`**
3. Vyplňte přihlašovací údaje, které jste si právě uložili:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Důležité poznámky:**

- **user**: Nahraďte číslem svého loginu
- **password**: Nahraďte svým heslem
- **mt_cluster**: Použijte přesný název serveru z MT5 (např. „MetaQuotes-Demo")
- **host, port, grpc_server**: Poskytuje tým MetaRPC (ponechte beze změny)
- **api_key**: Váš klíč MetaRPC; `"TRIAL"` funguje na vyzkoušení (nebo místo toho nastavte `MRPC_API_KEY`)

---

### Krok 9️⃣: Ověření připojení MT5

Zpět v terminálu MT5:

1. MT5 by vás měl automaticky přihlásit do vašeho nového demo účtu
2. Zkontrolujte **pravý dolní roh** okna terminálu – měli byste vidět:
   - **Zelený indikátor připojení** (znamená připojení k serveru)
   - **Zůstatek vašeho účtu** (např. $10 000)

**Nyní jste připraveni testovat!**

---

### Krok 🔟: Začněte testovat PyMT5

S vytvořeným demo účtem MT5 a nakonfigurovaným `settings.json` můžete začít spouštět příklady:

```bash
# Přejděte do složky examples
cd examples

# Spusťte svůj první příklad
python main.py 1

# Nebo spusťte interaktivně
python main.py
```

Když dojde k obchodním operacím, zůstatek vašeho demo účtu se odpovídajícím způsobem zvýší nebo sníží. **Experimentujte volně** – jsou to virtuální peníze, takže nehrozí žádné riziko!

Všechny obchody provedené pomocí PyMT5 se v reálném čase objeví ve vašem terminálu MT5.

---

## 💡 Základní pojmy obchodování

Než cokoli zautomatizujete, tohle je těch pár myšlenek, díky kterým vám zbytek dokumentace do sebe zapadne.

### Slova o penězích

| Pojem | V jedné větě |
| ---- | ----------- |
| **Zůstatek (balance)** | Vaše vypořádané peníze (bez započtení otevřených obchodů). |
| **Vlastní kapitál (equity)** | Zůstatek **plus** zisk/ztráta obchodů, které máte právě teď otevřené. |
| **Marže (margin)** | Peníze „rezervované", dokud je obchod otevřený. |
| **Volná marže (free margin)** | To, co zbývá na otevření nových obchodů. |

Když otevřete obchod, vlastní kapitál se pohybuje tick po ticku. Když ho uzavřete, výsledek se promítne do zůstatku. V PyMT5 jsou to `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` a `sugar.get_free_margin()`.

### Nákup a prodej

* **Buy** (long) — profitujete, pokud cena **roste**.
* **Sell** (short) — profitujete, pokud cena **klesá**.

Obchodujete v **lots** (objem). `0.01` je mikro lot — nejmenší typická velikost, ideální pro učení.

Dva způsoby vstupu:

* **Market order** — vyplnit **teď** za aktuální cenu (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order (čekající pokyn)** — počkat na cenu. **LIMIT** čeká na lepší cenu; **STOP** čeká na průraz (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Zabezpečení obchodu

* **Stop-Loss (SL)** — automaticky uzavře obchod, pokud se cena pohne proti vám o danou vzdálenost. Omezuje ztrátu.
* **Take-Profit (TP)** — automaticky uzavře obchod, jakmile dosáhnete svého cíle.

Nastavte je jako ceny, nebo nechte SDK, ať je spočítá ze vzdáleností v **pips**:

```python
# 20pip stop, 40pip cíl, velikost spočtena automaticky (riziko 1 % zůstatku)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Pokyny, pozice, obchody

Tohle nováčky mate, takže si zapamatujte:

* **Pokyn (order)** je *instrukce*.
* **Pozice (position)** je výsledný *otevřený obchod*.
* **Obchod (deal)** je každé *provedení* (vyplnění), které pozici tvoří.

Na MT5 jsou to **oddělené** věci (na rozdíl od MT4). Vyplněný market BUY vám dá **pozici**, identifikovanou pomocí **ticket** — čísla, které `buy_market()` vrací a které `close_position(ticket)` přebírá.

---

## 🧩 Porozumění typům hesel MT5

MT5 používá pro zabezpečení a flexibilitu **dva typy hesel**:

### Hlavní heslo (Master Password)

- **Plný přístup** k vašemu obchodnímu účtu
- Umožňuje otevírat/zavírat obchody, vkládat/vybírat prostředky, měnit nastavení
- **Toto je heslo, které jste vytvořili** při registraci účtu
- Toto heslo použijte pro:
  - Obchodování (včetně aplikací PyMT5)
  - Změnu nastavení účtu
  - Výběr prostředků (reálné účty)

### Heslo investora (Investor Password – pouze pro čtení)

- **Přístup pouze pro zobrazení** k vašemu účtu
- Umožňuje vidět obchody, zůstatek, historii – **ale neumožňuje obchodovat**
- Užitečné pro:
  - Sdílení vašich obchodních výsledků s ostatními (investory, přáteli)
  - Sledování vašeho účtu bez rizika
  - Nástroje pro audit a analytiku

**Jak získat heslo investora:**

1. V MT5 přejděte na **Tools → Options**
2. Vyberte kartu **Server**
3. Klikněte na **Change** vedle „Investor Password"
4. Nastavte nové heslo investora

---

## Výběr brokera (nepovinné)

Ačkoli k procvičování můžete použít demo server MetaQuotes, můžete si chtít vybrat konkrétního brokera z důvodu:

- Pozdějšího reálného obchodování
- Lepších demo podmínek (spreads, instrumenty)
- Specifické regionální podpory

### Populární brokeři MT5:

**Poznámka**: Toto není finanční poradenství. Před výběrem brokera si vždy udělejte vlastní průzkum.

- **IC Markets** – Oblíbený pro forex a nízké spreads
- **Pepperstone** – Dobře regulovaný, přívětivý pro začátečníky
- **OANDA** – Silná reputace, přijímá klienty z USA
- **XM** – Snadné otevření účtu, mnoho typů účtů
- **RoboForex** – Dobrý pro automatizované obchodování
- **FxPro** – Vynikající demo obchodní podmínky (používá se v příkladech PyMT5)

### Na co si dát pozor:

- ✅ **Regulace** – Zkontrolujte, zda je regulován u FCA, ASIC, CySEC atd.

- ✅ **Podpora MT5** – Ujistěte se, že nabízí MT5 (nejen MT4).

- ✅ **Demo účet** – Demo zdarma bez expirace (i když demo účty obvykle vydrží 30 dní, poté se stanou neaktivními).

- ✅ **Dobré spreads** – Nižší spreads = nižší náklady na obchodování.

- ✅ **Zákaznická podpora** – Responzivní podpora ve vašem jazyce.

---

## Co dál?

Teď, když máte demo účet a rozumíte základům, jste připraveni na:

### 1. Nastavení PyMT5

Postupujte podle našeho hlavního průvodce začátkem, abyste propojili PyMT5 s vaším účtem MT5:

👉 **[Začínáme s PyMT5](GETTING_STARTED.md)**

### 2. Porozumění architektuře API

PyMT5 je postaveno na **třech úrovních**, od nízkoúrovňové po vysokoúrovňovou. Můžete si vybrat, kde začít, podle svých potřeb:

#### Úroveň 1: MT5Account (nízkoúrovňový základ gRPC)
👉 **[Přehled MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Přímá volání gRPC** do terminálu MT5
- **Základ všeho** – všechny ostatní úrovně toto interně využívají
- Maximální kontrola a flexibilita
- Nejlepší pro: Pokročilé uživatele, kteří potřebují jemnozrnnou kontrolu

#### Úroveň 2: MT5Service (pohodlné wrappery)
👉 **[Přehled MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Metody wrapperu** nad voláními gRPC v MT5Account
- Zjednodušené zpracování chyb a parsování odpovědí
- Snazší práce než se surovým gRPC
- Nejlepší pro: Nejběžnější obchodní scénáře

#### Úroveň 3: MT5Sugar (vysokoúrovňové pomocné metody)
👉 **[Přehled API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntaktický cukr** a pohodlné metody
- Řetězitelné operace, chytré výchozí hodnoty
- Nejintuitivnější a nejpřívětivější pro začátečníky
- Nejlepší pro: Rychlé prototypování a jednoduché strategie

---

## Důležité připomínky

### 🛡️ Bezpečnost

- **Nikdy s nikým nesdílejte své hlavní heslo**
- Pro nástroje sledování/analytiky používejte heslo investora
- Uchovávejte své přihlašovací údaje v bezpečí (používejte správce hesel)

### 📊 Řízení rizik

- Demo účty jsou **bez rizika**, ale vytvářejte si dobré návyky:
  - Vždy používejte Stop Loss
  - Neriskujte více než 1–2 % na obchod
  - Rozumějte výpočtům velikosti pozice

### 🧪 Testování

- Veškerý svůj kód PyMT5 testujte **nejprve na demu**
- Ověřujte strategie v průběhu týdnů/měsíců, ne dnů
- Papírové obchodování (demo) nezaručuje reálné výsledky

### 📚 Vzdělávání

- Obchodování má strmou křivku učení
- Zaměřte se na učení, ne na vydělávání
- Zvažte kurzy, knihy a komunity

---

## Užitečné příkazy Pythonu

### Instalace

```bash
# Nainstalujte balíček PyMT5 se všemi závislostmi
pip install MetaRpcMT5
```

### Spouštění příkladů

```bash
# Nejprve přejděte do složky examples
cd examples

# Možnost 1: Spuštění konkrétního příkladu podle čísla
python main.py 1

# Možnost 2: Interaktivní menu
python main.py

# Možnost 3: Spuštění souboru příkladu přímo
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Kontrola prostředí

```bash
# Ověřte verzi Pythonu (vyžaduje 3.8+)
python --version
```

---

**Připraveni začít programovat?** Zamiřte na [Začínáme](GETTING_STARTED.md) a propojte PyMT5 s vaším účtem MT5!

**Hodně štěstí na vaší obchodní cestě! 🚀**
