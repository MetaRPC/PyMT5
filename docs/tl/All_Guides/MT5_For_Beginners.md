# MT5 para sa mga Nagsisimula: Unang Hakbang sa Trading

Maligayang pagdating! Ang gabay na ito ay para sa mga baguhan na hindi pa nakagamit ng MetaTrader 5 o ng trading. Tutulungan ka naming malaman ang kailangan para makapagsimula.

---

## Ano ang MetaTrader 5 (MT5)?

Ang **MetaTrader 5** ay isang makapangyarihang platform sa trading na ginagamit ng milyon-milyong trader sa buong mundo. Puwede mong:

- Mag-trade ng forex, stocks, commodities, at cryptocurrencies
- Suriin ang merkado gamit ang charts at indicators
- Patakbuhin ang mga automated trading strategy
- Subaybayan ang mga position mo nang real-time

Isipin ang MT5 bilang **cockpit** mo papunta sa mga financial market. Sa PyMT5, makokontrol mo ang cockpit na iyon gamit ang Python.

---

## Demo vs Live Account: Magsimula nang Ligtas

### Bakit demo muna?

Ang **demo account** ay practice account na walang panganib — virtual na pera ang gamit. **Malakas naming inirerekomenda** ang demo dahil sa mga sumusunod:

- ✅ **Walang risk** — mag-practice gamit ang virtual funds (karaniwan $10,000–$100,000)
- ✅ **Tunay na kondisyon ng merkado** — live na presyo at kilos ng merkado
- ✅ **Sanayin ang platform** — maintindihan muna ang MT5 bago maglagay ng totoong pera
- ✅ **Subukan ang code mo** — mainam para sa pag-develop at pag-test ng PyMT5 apps

### Live Account

Ang **live account** ay totoong pera mo ang ginagamit. Lumipat sa live trading lang kapag:

- Naiintindihan mo na ang MT5
- Matino nang na-test ang mga strategy sa demo
- Alam mo ang mga risk na kasama

---

## Mabilis na Simula: Gumawa ng Demo Account

May dalawang paraan para makakuha ng MT5 demo — **agad-agad sa $1** sa MetaRPC Explorer, o **libre** sa pamamagitan ng terminal MT5 (mga hakbang sa ibaba).

### ⚡ Pinakamabilis — isang click sa mrpc.pro ($1)

Ang **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (live API playground) ay gumagawa agad ng demo account — hindi kailangang mag-install ng terminal:

1. Buksan ang **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (mag-sign in muna). Naka-display na sa itaas ang **API key** mo (*Active* · **Copy key**).
2. Nakatakda ang demo **server sa `MetaQuotes-Demo`**. I-click ang **Open demo account ($1)**. Ang **$1 ay ibabawas sa MetaRPC balance** mo (ang account na may API key) — *hindi* sa broker.
3. Agad na nagkakaroon ng handa nang **login / password / server** ang demo — puwede mo pang mag-run ng tunay na API calls sa parehong page (nakakabit na ang key).

Kopyahin ang demo **login / password / server** at dumiretso sa [Getting Started](GETTING_STARTED.md) para kumonekta mula sa Python.

### 🖥️ Libre — gumawa ng demo sa terminal MT5

Ang walang bayad na ruta: gumawa ng MetaQuotes demo account sa mismong MT5 terminal app. Ang natitirang bahagi ng seksyong ito ay hakbang-hakbang.

### Hakbang 1️⃣: I-download at i-install ang MT5 Terminal

1. Pumunta sa opisyal na site ng MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. I-download ang bersyon para sa OS mo (Windows/Mac/Linux)

3. I-install ang application

---

### Hakbang 2️⃣: Buksan ang MT5 at hanapin ang Navigator Panel

Kapag binuksan mo ang MetaTrader 5, madalas may popup na nag-aalok na:

- Mag-register sa MQL community

- Magbukas ng bagong account o mag-log in sa existing

Kung hindi lumabas ang popup, hanapin ang **Navigator** panel.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**Saan ang Navigator panel:**

Karaniwang nasa **kaliwang bahagi** ng screen, sa ilalim ng **Market Watch** panel.

**Sa loob ng Navigator** makikita mo ang ilang seksyon:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- At iba pa

---

### Hakbang 3️⃣: Magbukas ng bagong demo account

1. Sa **Navigator** panel, hanapin ang seksyong **Accounts**
2. **Right-click** sa "Accounts"
3. Piliin ang **"Open an account"** sa context menu

Bubukas dito ang broker server search panel.

---

### Hakbang 4️⃣: Piliin ang MetaQuotes Demo Server

Sa broker search window, may listahan ng available na MT5 servers.

**Para sa unang demo account, gamitin ang pinakasimple:**

- Hanapin ang **"MetaQuotes-Demo"** o **"MetaQuotes Ltd"** sa listahan
- Ito ang standard demo server mula sa mga developer ng MetaTrader
- Kung hindi agad makita, gamitin ang search field sa itaas

**Piliin ang MetaQuotes server** at i-click ang **Next**.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Hakbang 5️⃣: Pagpili ng uri ng account

Sa susunod na screen, may mga opsyon:

- **Open a new demo account** (nasa itaas)
- Mag-log in sa existing account (demo o live)

**Piliin ang "Open a new demo account"** at i-click ang **Next**.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### Hakbang 6️⃣: Punan ang personal na impormasyon

May form na hihingi ng detalye mo:

- **Name**: Pangalan
- **Last Name**: Apelyido
- **Email**: Email address
- **Phone**: Opsiyonal (puwedeng laktawan sa demo)
- **Account Type**: Piliin ang gusto mong settings
- **Deposit**: Virtual na halaga (hal. $10,000)
- **Leverage**: Magandang simula ang 1:100
- **Currency**: USD, EUR, atbp.

**Lagyan ng check** ang terms at conditions, saka i-click ang **Next**.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Hakbang 7️⃣: I-save ang account credentials

Gagawin na ng MT5 ang demo account at ipapakita ang credentials:

**Mahalagang ipapakitang credentials:**

- **Login**: Account number (hal. 591129415)
- **Password**: Master password para sa trading
- **Investor Password**: Read-only password (para sa monitoring)
- **Server**: Pangalan ng server (hal. "MetaQuotes-Demo")

**⚠️ SOBRANG IMPORTANTE**: **I-save agad ang credentials na ito!** Kailangan mo ang mga ito para sa:

- Pag-log in muli sa MT5
- Pag-configure ng PyMT5 sa `examples/0_common/settings.json`

I-click ang **Finish** para matapos ang pag-gawa ng account.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Hakbang 8️⃣: I-configure ang PyMT5 gamit ang credentials mo

May MT5 demo account ka na — kailangan mo nang i-configure ang PyMT5 para kumonekta.

1. Buksan ang PyMT5 project mo
2. Pumunta sa **`examples/0_common/settings.json`**
3. Punan ang credentials na na-save mo:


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

**Mahalagang paalala:**

- **user**: Palitan ng login number mo
- **password**: Palitan ng password mo
- **mt_cluster**: Gamitin ang eksaktong server name mula sa MT5 (hal. "MetaQuotes-Demo")
- **host, port, grpc_server**: Mula sa MetaRPC team (iwanan kung tama na)
- **api_key**: MetaRPC key mo; gumagana ang `"TRIAL"` para subukan (o itakda ang `MRPC_API_KEY`)

---

### Hakbang 9️⃣: I-verify ang koneksyon sa MT5

Bumalik sa MT5 terminal:

1. Dapat awtomatikong mag-log in ang MT5 sa bagong demo account
2. Tingnan ang **ibaba-kanang sulok** ng terminal — dapat may:
   - **Berde na connection indicator** (nakakonekta sa server)
   - **Account balance** mo (hal. $10,000)

**Handa ka nang mag-test!**

---

### Hakbang 🔟: Simulan ang pag-test ng PyMT5

May demo account ka na at naka-set ang `settings.json` — puwede mo nang patakbuhin ang mga example:

```bash
# Pumunta sa examples folder
cd examples

# Patakbuhin ang unang example
python main.py 1

# O interactive
python main.py
```

Kapag may trading operations, tataas o bababa ang demo balance nang naaayon. **Mag-eksperimento nang malaya** — virtual na pera lang, walang risk!

Lilitaw sa MT5 terminal mo nang real-time ang lahat ng trade mula sa PyMT5.

---

## 💡 Pangunahing Konsepto sa Trading

Bago mag-automate, ito ang ilang ideya na magpapa-intindi sa natitirang docs.

### Mga salitang pera

| Term | Sa isang linya |
| ---- | -------------- |
| **Balance** | Na-settle na pera (hindi kasama ang open trades). |
| **Equity** | Balance **dagdag** ang profit/loss ng mga bukas na trade ngayon. |
| **Margin** | Pera na "naka-reserve" habang may bukas na trade. |
| **Free margin** | Natitira para magbukas ng bagong trades. |

Kapag nagbukas ka ng trade, gumagalaw ang equity tick by tick. Kapag isinara, pumapasok ang resulta sa balance. Sa PyMT5: `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()`, at `sugar.get_free_margin()`.

### Bumili at magbenta

* **Buy** (go long) — kikita kung **tumaas** ang presyo.
* **Sell** (go short) — kikita kung **bumaba** ang presyo.

Nagte-trade ka sa **lots** (volume). Ang `0.01` ay micro lot — pinakamaliit na karaniwang size, mainam para matuto.

Dalawang paraan ng pagpasok:

* **Market order** — fill **ngayon** sa kasalukuyang presyo (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — maghintay ng presyo. Ang **LIMIT** ay naghihintay ng mas magandang presyo; ang **STOP** ay naghihintay ng breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Proteksyon sa trade

* **Stop-Loss (SL)** — awtomatikong isasara kung umabot na ang presyo laban sa iyo. Nililimitahan ang loss.
* **Take-Profit (TP)** — awtomatikong isasara kapag naabot na ang target.

Itakda bilang presyo, o hayaan ang SDK na kalkulahin mula sa distansya sa **pip**:

```python
# 20-pip stop, 40-pip target, awtomatikong lot (risk 1% ng balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders, positions, deals

Madalas itong malito sa baguhan — tandaan:

* Ang **order** ay ang *instruction*.
* Ang **position** ay ang *nakabukas na trade*.
* Ang **deal** ay bawat *execution* (fill) na bumubuo sa position.

Sa MT5, **hiwalay** ang mga ito (hindi tulad ng MT4). Ang filled na market BUY ay nagbibigay ng **position**, may **ticket** — ang numero na ibinabalik ng `buy_market()` at tinatanggap ng `close_position(ticket)`.

---

## 🧩 Mga Uri ng Password sa MT5

May **dalawang uri ng password** ang MT5 para sa seguridad at flexibility:

### Master Password (Pangunahing Password)

- **Buong access** sa trading account
- Puwedeng magbukas/magsara ng trades, deposit/withdraw, palitan ang settings
- **Ito ang password na ginawa mo** noong nag-register
- Gamitin para sa:
  - Trading (kasama ang PyMT5 apps)
  - Pagbabago ng account settings
  - Pag-withdraw (sa live accounts)

### Investor Password (Read-Only)

- **View-only** sa account
- Makikita ang trades, balance, history — **hindi makakapag-trade**
- Mainam para sa:
  - Pag-share ng performance sa iba (investors, kaibigan)
  - Monitoring nang walang risk
  - Audit at analytics tools

**Paano makuha ang investor password:**

1. Sa MT5, pumunta sa **Tools → Options**
2. Piliin ang tab na **Server**
3. I-click ang **Change** sa tabi ng "Investor Password"
4. Mag-set ng bagong investor password

---

## Pagpili ng Broker (Opsiyonal)

Puwede mong gamitin ang MetaQuotes demo server para mag-practice, pero maaaring gusto mong pumili ng broker para sa:

- Live trading mamaya
- Mas magandang demo conditions (spreads, instruments)
- Suportang regional

### Kilalang MT5 Brokers:

**Paalala**: Hindi ito financial advice. Magsaliksik bago pumili ng broker.

- **IC Markets** — kilala sa forex at mababang spread
- **Pepperstone** — regulated, beginner-friendly
- **OANDA** — matibay na reputasyon, tumatanggap ng US clients
- **XM** — madaling magbukas ng account, maraming uri
- **RoboForex** — mainam para sa automated trading
- **FxPro** — magandang demo conditions (ginagamit sa PyMT5 examples)

### Ano ang tignan:

- ✅ **Regulation** — FCA, ASIC, CySEC, atbp.

- ✅ **MT5 Support** — siguraduhing may MT5 (hindi lang MT4).

- ✅ **Demo Account** — libreng demo (karaniwan 30 araw bago maging inactive).

- ✅ **Magandang Spreads** — mas mababang spread = mas mababang cost.

- ✅ **Customer Support** — mabilis tumugon, sa wikang maintindihan mo.

---

## Ano ang Susunod?

May demo account ka na at alam na ang basics — handa ka na para sa:

### 1. I-set up ang PyMT5

Sundin ang pangunahing getting started guide para ikonekta ang PyMT5 sa MT5 account:

👉 **[Getting Started with PyMT5](GETTING_STARTED.md)**

### 2. Arkitektura ng API

Tatlong antas ang PyMT5, mula low-level hanggang high-level. Puwede kang magpasok sa antas na akma sa pangangailangan:

#### Antas 1: MT5Account (Low-Level gRPC Foundation)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- **Direktang gRPC** papunta sa MT5 terminal
- **Pundasyon ng lahat** — ginagamit ito sa loob ng ibang antas
- Pinakamaraming kontrol at flexibility
- Para sa: advanced na user na kailangan ng fine-grained control

#### Antas 2: MT5Service (Maginhawang Wrappers)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- **Wrapper methods** sa ibabaw ng MT5Account gRPC
- Pinasimpleng error handling at response parsing
- Mas madaling gamitin kaysa raw gRPC
- Para sa: karamihan ng karaniwang trading scenario

#### Antas 3: MT5Sugar (High-Level Helpers)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** at convenience methods
- Chainable operations, smart defaults
- Pinaka-intuitive at beginner-friendly
- Para sa: mabilis na prototyping at simpleng strategy

---

## Mahalagang Paalala

### 🛡️ Seguridad

- **Huwag ibahagi ang master password** kahit kanino
- Gamitin ang investor password sa monitoring/analytics tools
- Ingatan ang credentials (password manager kung puwede)

### 📊 Risk Management

- Walang risk ang demo, pero bumuo ng magandang ugali:
  - Laging may Stop Loss
  - Huwag mag-risk ng higit sa 1–2% bawat trade
  - Intindihin ang position sizing

### 🧪 Testing

- I-test muna ang lahat ng PyMT5 code **sa demo**
- I-verify ang strategy sa loob ng linggo/buwan, hindi sa ilang araw lang
- Hindi garantiya ng live results ang paper trading (demo)

### 📚 Pag-aaral

- Matarik ang learning curve sa trading
- Pag-aralan muna, hindi kita agad ang pokus
- Isaalang-alang ang courses, libro, at komunidad

---

## Kapaki-pakinabang na Python Commands

### Installation

```bash
# I-install ang PyMT5 package kasama ang lahat ng dependencies
pip install MetaRpcMT5
```

### Pagpapatakbo ng Examples

```bash
# Pumunta muna sa examples folder
cd examples

# Opsyon 1: Tukoy na example ayon sa numero
python main.py 1

# Opsyon 2: Interactive menu
python main.py

# Opsyon 3: Direktang file ng example
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Suriin ang Environment

```bash
# I-verify ang Python version (kailangan 3.8+)
python --version
```

---

**Handa nang mag-code?** Pumunta sa [Getting Started](GETTING_STARTED.md) para ikonekta ang PyMT5 sa MT5 account mo!

**Good luck sa trading journey mo! 🚀**