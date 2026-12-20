# Pierwsze kroki z PyMT5

> **Szybka konfiguracja i przegląd** - Zacznij automatyzować swój trading z PyMT5 (Python dla MetaTrader 5) w kilka minut.

---

## 🎯 Czym jest PyMT5?

**PyMT5** to przemysłowej klasy, bezpieczna typowo biblioteka kliencka Pythona do interakcji z terminalami **MetaTrader 5** przez wysokowydajny **gRPC**. Eliminuje złożone wrappery DLL w C++ i zapewnia bezpośredni, niezawodny programowy trading.

Jest zorganizowany w **trzy warstwy**, które możesz dowolnie łączyć:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — surowy gRPC, protobuf na wejściu/wyjściu, pełna kontrola.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — obiekty typowane, proste argumenty.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — jednolinijkowe helpery.

Zobacz [Mapę projektu](PROJECT_MAP.md), aby dowiedzieć się, jak do siebie pasują.

### 🌟 Kluczowe zalety

-  **Wysoka przepustowość**: natywny streaming gRPC dla podmilisekundowych ticks cenowych i realizacji transakcji.
-  **Architektura trójwarstwowa**: niskopoziomowy gRPC (`MT5Account`), typowane metody wrapperów (`MT5Service`) i wysokopoziomowa wygoda (`MT5Sugar`).
-  **Odporne połączenie**: automatyczne ponowne łączenie, wykładniczy backoff i przezroczyste naprawianie kanału.
-  **Pełne pokrycie**: kompletne API terminala MT5 — konto, dane rynkowe, trading i streaming w czasie rzeczywistym — w trzech warstwach.

---

## 📦 Instalacja i pliki do pobrania

Dwa sposoby korzystania z PyMT5 — weź **nasz gotowy projekt** albo weź **tylko stuby protobuf** i zbuduj własnego klienta.

### 1 · Weź nasz projekt (zalecane)

Kompletna rzecz, którą zbudowaliśmy: trzy warstwy (`MT5Sugar` / `MT5Service` / `MT5Account`), typowane wrappery i wygenerowane stuby — wszystko połączone ze sobą. Trójwarstwowy SDK jest dostarczany **wraz z repozytorium**, więc sklonuj je i zainstaluj niskopoziomowego klienta z `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # instaluje MetaRpcMT5 (MT5Account + stuby protobuf)
python examples/read_account.py     # pierwsze uruchomienie tylko do odczytu
```

Daje ci to `MT5Account` (niskopoziomowy) z zainstalowanego pakietu `MetaRpcMT5`, **a także** `MT5Service` i `MT5Sugar` (warstwy średnia/wysoka w `src/pymt5/`) oraz uruchamialne `examples/`.

> 🎓 **Jesteś tu nowy? Zacznij od pełnego repo (powyższy `git clone`).** To najlepsze wejście: dostajesz wszystkie **trzy warstwy** obok siebie (`MT5Account` → `MT5Service` → `MT5Sugar`) i gotowe **przykłady napisane na każdej z nich**, które możesz uruchomić i przeczytać. Najpierw naucz się SDK w ten sposób — dopiero gdy poczujesz się komfortowo, rozważ zbudowanie własnego z surowych proto (opcja 2 poniżej).

> Oba zapisy importu działają: `from MetaRpcMT5 import MT5Account` i `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Weź tylko proto i zbuduj to samodzielnie (surowy gRPC)

**Do zaawansowanego użytku — gdy już znasz SDK.** Pomiń nasze warstwy i rozmawiaj z bramą bezpośrednio z wygenerowanych stubów. Stuby są dostarczane w folderze **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` oraz helpery).

**Pobierz tylko folder `package/`** (nie całe repo) — na przykład:

```bash
# A) najszybciej — pobierz tylko podfolder (bez historii git)
npx degit MetaRPC/PyMT5/package package

# B) czysty git — sparse-checkout tylko package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Następnie zainstaluj obok niego runtime gRPC + protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Surowe źródła **`.proto`** (do regeneracji stubów dla innego języka lub wersji) znajdują się w **[Eksploratorze API klienta MT5](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stuby nie są samodzielne — weź cały folder `package/MetaRpcMT5/`, a nie pojedyncze pliki.** Każdy `*_pb2.py` importuje wzajemnie swoje rodzeństwo i podfolder `helpers/`. Ta ścieżka daje ci **surowy gRPC bez trójwarstwowego SDK** — zobacz [Inspektor Protobuf](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Klucz API i uwierzytelnianie

Połączenie z produkcyjnymi endpointami MetaRPC (`mt5.mrpc.pro:443`) wymaga klucza API:

1. **Zarejestruj się**: Utwórz konto bezpłatnie na [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Wygeneruj klucz API**: W panelu MetaRPC Portal pod adresem [https://mrpc.pro/my](https://mrpc.pro/my) przejdź do **API Keys**, aby wygenerować i skopiować swój osobisty token API.
3. **Skonfiguruj połączenie**: Przekaż swój klucz / token API wraz z adresem serwera (`mt5.mrpc.pro:443`) w ustawieniach połączenia — lub ustaw zmienną środowiskową `MRPC_API_KEY` zamiast umieszczać go na stałe w kodzie.

> 💡 **`TRIAL` / bez klucza.** Nie masz jeszcze konta? Podaj dosłowną wartość `TRIAL` jako klucz, aby połączyć się i rzucić pierwszym okiem. Twój własny klucz — darmowy po rejestracji — jest do normalnego użytku.

Będziesz również potrzebować konta **demo** MT5 (login / hasło / serwer, np. `MetaQuotes-Demo`) — zobacz [MT5 dla początkujących](MT5_For_Beginners.md), aby je utworzyć (jednym kliknięciem za $1 lub bezpłatnie przez terminal MT5).

### 🆔 Identyfikator sesji jest automatyczny

Nigdy nie wywołujesz `GetId` ani nie podajesz nagłówka `id`. Przy `Connect` / `ConnectEx` serwer generuje GUID sesji terminala (`terminalInstanceGuid`), a SDK dołącza go — obok twojego `APIKey` — automatycznie do każdego kolejnego żądania i strumienia.

---

## 🔌 Połącz się i odczytaj konto

Niskopoziomowy klient to wszystko, czego potrzebujesz, aby połączyć się i odczytać:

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

## 💸 Pierwsza transakcja (demo)

Opakuj konto w **Sugar**, aby handlować w jednej linii na swoim koncie demo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # maleńka pozycja demo
print("otwarto #", ticket)
await sugar.close_position(ticket)
```

Helpery handlowe zgłaszają wyjątek przy odrzuceniu przez brokera — opakuj je w `try/except`. Zobacz [Kody zwrotne i model błędów](RETURN_CODES_REFERENCE.md).

---

## 🪜 Zejście o warstwę niżej

Sugar opakowuje Service, a Service opakowuje Account — sięgnij po niższą warstwę, gdy potrzebujesz czegoś, czego wyższa nie udostępnia:

```python
service = sugar.service          # MT5Service — obiekty typowane
account = service.get_account()  # MT5Account — surowy protobuf

quote = await service.get_symbol_tick("EURUSD")   # typowany tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # surowy protobuf *Data
```

---

## 🗺️ Mapa drogowa dokumentacji

Aby w pełni wykorzystać PyMT5, trzymaj się tej sugerowanej kolejności czytania:

1.  **[Twój pierwszy projekt](Your_First_Project.md)** - Zbuduj i uruchom działający projekt w 10 minut.
2.  **[Mapa projektu](PROJECT_MAP.md)** - Zrozum 3 warstwy architektoniczne i przepływ interakcji.
3.  **[Słownik](GLOSSARY.md)** - Niezbędna terminologia MetaTrader 5 i tradingu algorytmicznego.
4.  **[MT5 dla początkujących](MT5_For_Beginners.md)** - Krok po kroku konfiguracja terminala i przewodnik po koncie demo.
5.  **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)** - Subskrybuj ticks, transakcje, DOM i aktualizacje pozycji.
6.  **[Kody zwrotne](RETURN_CODES_REFERENCE.md)** - Kompletne odniesienie do kodów zwrotnych brokera i bramy.
7.  **[Ekosystem SDK](SDK_Ecosystem.md)** - Jak PyMT5 łączy się z **kopiarką transakcji** ([PyCopier](https://github.com/MetaRPC/PyCopier)), aby odzwierciedlać transakcje między kontami.
