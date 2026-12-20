# Obtenir les horaires des sessions de cotation d'un symbole

> **Requête :** récupérer les heures de début et de fin des sessions de cotation d'un symbole.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_session_quote(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoSessionQuote` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer les heures de début et de fin des sessions de cotation d'un symbole pour un jour précis de la semaine.
* **Pourquoi en avez-vous besoin.** Savoir quand vous pouvez recevoir des cotations de prix pour les symboles, comprendre les horaires du marché.
* **Quand l'utiliser.** Pour vérifier la disponibilité des cotations d'un symbole, planifier des horaires de trading automatisé et valider les heures d'ouverture du marché.

---

## 🎯 Objectif

Utilisez-le pour interroger les horaires des sessions de cotation :

* Obtenir les horaires des sessions de cotation d'un symbole pour chaque jour
* Vérifier quand les mises à jour de prix sont disponibles
* Valider les heures d'ouverture et de fermeture du marché
* Planifier les horaires de surveillance des cotations
* Comprendre les pauses entre sessions
* Coordonner avec les sessions de trading

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_session_quote - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Message de requête :**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoSessionQuoteData` avec les champs `from` et `to` de type Timestamp.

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

# Obtenir la session de cotation du lundi
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"De : {getattr(session, 'from').seconds}s, À : {session.to.seconds}s")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Format Timestamp :** les champs `from` et `to` sont des objets `google.protobuf.Timestamp` avec les attributs `seconds` et `nanos`.
* **Interprétation de l'heure :** les heures représentent les secondes écoulées depuis minuit (00:00) pour le jour indiqué.
* **Index de session :** la plupart des symboles ont une session principale (index 0). Certains peuvent avoir plusieurs sessions (pauses déjeuner, etc.).
* **Sessions multiples :** si un symbole a plusieurs sessions de cotation par jour, utilisez différentes valeurs de session_index (0, 1, 2...).
* **Fuseau horaire :** les heures sont exprimées dans le fuseau horaire du serveur du broker, pas en UTC.
* **Absence de session :** si une session n'existe pas, la méthode peut renvoyer une erreur ou des horodatages à zéro.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir la session de cotation du lundi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la session de cotation du lundi
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session de cotation du lundi :")
print(f"  De : {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  À : {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Obtenir toutes les sessions de cotation de la semaine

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

print("Sessions de cotation d'EURUSD :")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) Convertir un Timestamp en heure lisible

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Convertit un Timestamp protobuf en datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Obtenir la session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Convertir en objets time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Session de cotation : {from_time} - {to_time}")
# Sortie : Session de cotation : 00:00:00 - 23:59:59
```

### 4) Vérifier si un symbole a une session de cotation un jour précis

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Vérifie si le symbole a une session de cotation le jour indiqué"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Vérifier si la session a des heures valides (différentes de zéro)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Utilisation
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD a des cotations le samedi")
else:
    print("EURUSD n'a AUCUNE cotation le samedi")
```

### 5) Obtenir une session avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Session obtenue avec succès")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 6) Vérifier la présence de sessions multiples (pauses déjeuner)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Obtient toutes les sessions de cotation d'un symbole pour un jour précis"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Max 10 sessions
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} session(s) de cotation trouvée(s) :")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']} : {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Voir aussi

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Obtenir les horaires des sessions de trading
* [symbol_info_integer](./symbol_info_integer.md) - Obtenir d'autres propriétés integer du symbole
* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double du symbole
