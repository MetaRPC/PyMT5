# Obtenir les horaires des sessions de trading d'un symbole

> **Requête :** récupérer les heures de début et de fin des sessions de trading d'un symbole.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_session_trade(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoSessionTrade` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer les heures de début et de fin des sessions de trading d'un symbole pour un jour précis de la semaine.
* **Pourquoi en avez-vous besoin.** Savoir quand vous pouvez passer des trades pour les symboles, comprendre la différence entre les horaires de trading et les horaires de cotation.
* **Quand l'utiliser.** Pour vérifier quand le trading est autorisé, valider les heures de placement des ordres et planifier des horaires de trading automatisé.

---

## 🎯 Objectif

Utilisez-le pour interroger les horaires des sessions de trading :

* Obtenir les horaires des sessions de trading d'un symbole pour chaque jour
* Vérifier quand le placement d'ordres est autorisé
* Valider la différence entre les horaires de trading et de cotation
* Planifier des horaires de trading automatisé
* Comprendre les pauses entre sessions
* Coordonner avec les horaires du marché

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_session_trade - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Message de requête :**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Entrée

| Paramètre       | Type                      | Description                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (obligatoire)       | Nom du symbole               |
| `day_of_week`   | `DayOfWeek` (enum)        | Jour de la semaine (SUNDAY, MONDAY, etc.) |
| `session_index` | `int` (obligatoire)       | Index de la session (généralement 0 pour la session principale) |
| `deadline`    | `datetime` (optionnel)     | Date limite de l'appel gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération |

---

## ⬆️ Sortie

| Champ   | Type        | Type Python | Description           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Heure de début de la session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Heure de fin de la session (google.protobuf.Timestamp)   |

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoSessionTradeData` avec les champs `from` et `to` de type Timestamp.

---

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, utilisez les constantes directement depuis le module market_info.

### `DayOfWeek`

Défini dans `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `SUNDAY` | 0 | Dimanche |
| `MONDAY` | 1 | Lundi |
| `TUESDAY` | 2 | Mardi |
| `WEDNESDAY` | 3 | Mercredi |
| `THURSDAY` | 4 | Jeudi |
| `FRIDAY` | 5 | Vendredi |
| `SATURDAY` | 6 | Samedi |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la session de trading du lundi
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Horaires de trading : {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Format Timestamp :** les champs `from` et `to` sont des objets `google.protobuf.Timestamp` avec les attributs `seconds` et `nanos`.
* **Interprétation de l'heure :** les heures représentent les secondes écoulées depuis minuit (00:00) pour le jour indiqué.
* **Index de session :** la plupart des symboles ont une session principale (index 0). Certains peuvent avoir plusieurs sessions (pauses déjeuner, etc.).
* **Sessions multiples :** si un symbole a plusieurs sessions de trading par jour, utilisez différentes valeurs de session_index (0, 1, 2...).
* **Fuseau horaire :** les heures sont exprimées dans le fuseau horaire du serveur du broker, pas en UTC.
* **Absence de session :** si une session n'existe pas, la méthode peut renvoyer une erreur ou des horodatages à zéro.
* **Sessions de trading vs sessions de cotation :** les sessions de trading (quand les ordres peuvent être passés) peuvent différer des sessions de cotation (quand les prix se mettent à jour). Utilisez les deux méthodes pour connaître l'horaire complet du marché.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir la session de trading du lundi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la session de trading du lundi
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session de trading du lundi :")
print(f"  De : {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  À : {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Obtenir toutes les sessions de trading de la semaine

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Dimanche",
    market_info_pb2.MONDAY: "Lundi",
    market_info_pb2.TUESDAY: "Mardi",
    market_info_pb2.WEDNESDAY: "Mercredi",
    market_info_pb2.THURSDAY: "Jeudi",
    market_info_pb2.FRIDAY: "Vendredi",
    market_info_pb2.SATURDAY: "Samedi"
}

print("Sessions de trading d'EURUSD :")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Aucune session")
```

### 3) Comparer les sessions de trading et de cotation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la session de trading
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Obtenir la session de cotation
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sessions du lundi pour XAUUSD :")
print(f"  Trading : {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Cotation : {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Les sessions de trading et de cotation diffèrent !")
```

### 4) Vérifier si le trading est autorisé en ce moment

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Vérifie si le trading est autorisé à l'instant présent"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 dans datetime, Monday=1 dans l'enum
    if day_of_week == 7:  # Dimanche
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Heure actuelle en secondes depuis minuit
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Vérifier si on est dans la session de trading
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Utilisation
if await is_trading_allowed(account, "EURUSD"):
    print("Le trading est AUTORISÉ")
else:
    print("Le trading est FERMÉ")
```

### 5) Obtenir toutes les sessions d'un jour (sessions multiples)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Obtient toutes les sessions de trading d'un symbole pour un jour précis"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Vérifier si la session est valide
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Utilisation
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} session(s) de trading trouvée(s) :")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']} : {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Obtenir une session avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Session obtenue avec succès")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

---

## 📚 Voir aussi

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Obtenir les horaires des sessions de cotation
* [symbol_info_integer](./symbol_info_integer.md) - Obtenir d'autres propriétés integer du symbole
* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double du symbole
