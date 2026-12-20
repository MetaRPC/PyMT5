# Kom igång med PyMT5

> **Snabb installation och översikt** - Börja automatisera din trading med PyMT5 (Python för MetaTrader 5) på några minuter.

---

## 🎯 Vad är PyMT5?

**PyMT5** är ett klientbibliotek för Python i industriklass och med säker typning för att interagera med **MetaTrader 5**-terminaler via högpresterande **gRPC**. Det eliminerar komplexa C++ DLL-wrappers och ger direkt, pålitlig programmatisk trading.

Det är organiserat i **tre lager** som du kan kombinera fritt:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — rå gRPC, protobuf in/ut, full kontroll.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typade objekt, enkla argument.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — enradshjälpare.

Se [Projektkartan](PROJECT_MAP.md) för hur de passar ihop.

### 🌟 Viktiga fördelar

-  **Hög genomströmning**: inbyggd gRPC-streaming för prisnoteringar och orderexekvering på under en millisekund.
-  **Trelagersarkitektur**: lågnivå-gRPC (`MT5Account`), typade wrapper-metoder (`MT5Service`) och bekvämlighet på hög nivå (`MT5Sugar`).
-  **Motståndskraftig anslutning**: automatisk återanslutning, exponentiell backoff och transparent kanalläkning.
-  **Full täckning**: hela MT5-terminalens API — konto, marknadsdata, trading och realtidsstreaming — över tre lager.

---

## 📦 Installation och nedladdningar

Två sätt att använda PyMT5 — ta **vårt färdigbyggda projekt** eller ta **bara protobuf-stubbarna** och bygg din egen klient.

### 1 · Ta vårt projekt (rekommenderas)

Hela saken vi byggde: de tre lagren (`MT5Sugar` / `MT5Service` / `MT5Account`), de typade wrappers och de genererade stubbarna — allt sammankopplat. Trelagers-SDK:n levereras **med arkivet**, så klona det och installera lågnivåklienten från `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installerar MetaRpcMT5 (MT5Account + protobuf-stubbar)
python examples/read_account.py     # första körning, skrivskyddad
```

Detta ger dig `MT5Account` (lågnivå) från det installerade `MetaRpcMT5`-paketet, **plus** `MT5Service` och `MT5Sugar` (mellan-/högnivålagren i `src/pymt5/`) och de körbara `examples/`.

> 🎓 **Ny här? Börja med det fullständiga arkivet (`git clone` ovan).** Det är den bästa vägen in: du får alla **tre lagren** sida vid sida (`MT5Account` → `MT5Service` → `MT5Sugar`) och färdiga **exempel skrivna på vart och ett av dem** som du kan köra och läsa. Lär dig SDK:n så här först — först när du känner dig bekväm bör du överväga att bygga din egen från de råa protona (alternativ 2 nedan).

> Båda importvarianterna fungerar: `from MetaRpcMT5 import MT5Account` och `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Ta bara protona och bygg den själv (rå gRPC)

**För avancerad användning — efter att du kan SDK:n.** Hoppa över våra lager och prata med gatewayen direkt från de genererade stubbarna. Stubbarna levereras i mappen **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` och hjälparna).

**Ladda bara ner mappen `package/`** (inte hela arkivet) — till exempel:

```bash
# A) snabbast — hämta bara undermappen (ingen git-historik)
npx degit MetaRPC/PyMT5/package package

# B) rent git — sparse-checkout av endast package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Installera sedan gRPC- + protobuf-körtiden bredvid den:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

De råa **`.proto`**-källorna (för att regenerera stubbar för ett annat språk eller en annan version) finns på **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stubbarna är inte fristående — ta hela mappen `package/MetaRpcMT5/`, inte enstaka filer.** Varje `*_pb2.py` korsimporterar sina syskon och undermappen `helpers/`. Den här vägen ger dig **rå gRPC utan trelagers-SDK** — se [Protobuf-inspektören](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-nyckel och autentisering

Att ansluta till MetaRPC:s produktionsendpoints (`mt5.mrpc.pro:443`) kräver en API-nyckel:

1. **Registrera dig**: skapa ett konto gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Generera API-nyckel**: i din MetaRPC Portal-instrumentpanel på [https://mrpc.pro/my](https://mrpc.pro/my), gå till **API Keys** för att generera och kopiera din personliga API-token.
3. **Konfigurera anslutningen**: skicka med din API-nyckel/token tillsammans med serveradressen (`mt5.mrpc.pro:443`) i dina anslutningsinställningar — eller sätt miljövariabeln `MRPC_API_KEY` istället för att hårdkoda den.

> 💡 **`TRIAL` / nyckellös.** Inget konto ännu? Skicka det literala värdet `TRIAL` som nyckel för att ansluta och ta en första titt. Din egen nyckel — gratis vid registrering — är för normal användning.

Du behöver också ett MT5-**demo**konto (login/lösenord/server, t.ex. `MetaQuotes-Demo`) — se [MT5 för nybörjare](MT5_For_Beginners.md) för att skapa ett (ett klick för $1, eller gratis via MT5-terminalen).

### 🆔 Sessions-ID är automatiskt

Du anropar aldrig `GetId` eller anger någon `id`-header. Vid `Connect` / `ConnectEx` genererar servern ett GUID för terminalsessionen (`terminalInstanceGuid`) och SDK:n bifogar det — tillsammans med din `APIKey` — till varje efterföljande begäran och stream automatiskt.

---

## 🔌 Anslut och läs kontot

Lågnivåklienten är allt du behöver för att ansluta och läsa:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 En första affär (demo)

Linda in kontot i **Sugar** för trading på en rad på ditt demokonto:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # pytteliten demoposition
print("öppnad #", ticket)
await sugar.close_position(ticket)
```

Trading-hjälparna kastar ett undantag vid ett avslag från brokern — linda in dem i `try/except`. Se [Returkoder och felmodellen](RETURN_CODES_REFERENCE.md).

---

## 🪜 Att gå ner ett lager

Sugar lindar in Service, och Service lindar in Account — ta till ett lägre lager närhelst du behöver något som det högre inte exponerar:

```python
service = sugar.service          # MT5Service — typade objekt
account = service.get_account()  # MT5Account — rå protobuf

quote = await service.get_symbol_tick("EURUSD")   # typad tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # rå protobuf *Data
```

---

## 🗺️ Vägkarta för dokumentationen

För att få ut mesta möjliga av PyMT5, följ denna föreslagna läsordning:

1.  **[Ditt första projekt](Your_First_Project.md)** - Bygg och kör ett fungerande projekt på 10 minuter.
2.  **[Projektkarta](PROJECT_MAP.md)** - Förstå de 3 arkitektoniska lagren och interaktionsflödet.
3.  **[Ordlista](GLOSSARY.md)** - Nödvändig terminologi för MetaTrader 5 och algoritmisk trading.
4.  **[MT5 för nybörjare](MT5_For_Beginners.md)** - Steg-för-steg-guide för terminalinställning och demokonto.
5.  **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)** - Prenumerera på ticks, affärer, DOM och positionsuppdateringar.
6.  **[Returkoder](RETURN_CODES_REFERENCE.md)** - Fullständig referens över returkoder från broker och gateway.
7.  **[SDK-ekosystem](SDK_Ecosystem.md)** - Hur PyMT5 kombineras med **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) för att spegla affärer mellan konton.
