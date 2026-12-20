## symbol_info_session_quote — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer les **sessions de cotation** d'un symbole de trading à l'aide de la méthode asynchrone de bas niveau `symbol_info_session_quote()`.

La méthode sert à déterminer **à quelles heures le terminal publie les cotations** pour un symbole précis un jour donné de la semaine.

Important :

* Cela concerne les *cotations*, et non la disponibilité pour trader
* Les sessions peuvent différer selon le jour de la semaine
* Un même jour peut comporter plusieurs sessions

---

## Signature de la méthode

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `symbol` — nom du symbole de trading (par exemple `"EURUSD"`)
* `day_of_week` — jour précis de la semaine
* `session_index` — index de la session dans la journée (la numérotation commence à `0`)
* La méthode renvoie un objet contenant les heures de début et de fin de la session

---

## 🧩 Exemple de code — Obtenir toutes les sessions de cotation de la semaine

```python
days = {
    market_info_pb2.SUNDAY: "dimanche",
    market_info_pb2.MONDAY: "lundi",
    market_info_pb2.TUESDAY: "mardi",
    market_info_pb2.WEDNESDAY: "mercredi",
    market_info_pb2.THURSDAY: "jeudi",
    market_info_pb2.FRIDAY: "vendredi",
    market_info_pb2.SATURDAY: "samedi"
}

print("Sessions de cotation d'EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Aucune session")
```

Dans cet exemple, la **première session de cotation (`session_index = 0`)** est demandée pour chaque jour de la semaine.

---

## 🟢 Explication détaillée

---

### 1️⃣ Parcours des jours de la semaine

```python
for day_enum, day_name in days.items():
```

Le code parcourt séquentiellement tous les jours de la semaine.

* `day_enum` est utilisé lors de l'appel à l'API
* `day_name` est utilisé uniquement pour l'affichage formaté

Chaque jour est traité indépendamment.

---

### 2️⃣ Demande d'une session de cotation

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

À cette étape, un seul appel asynchrone est exécuté.

La méthode répond à la question :

> *Existe-t-il une session de cotation d'index 0 pour ce symbole ce jour-là ?*

Si la session existe :

* Un objet contenant les heures de début et de fin est renvoyé

S'il n'y a pas de session :

* Le serveur renvoie une erreur
* Le contrôle passe au bloc `except`

---

### 3️⃣ Format de l'heure de la session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Les heures de début et de fin de la session sont renvoyées sous la forme d'un **nombre de secondes écoulées depuis le début de la journée**.

La conversion au format `HH:MM` est entièrement effectuée du côté du code utilisateur.

L'API ne renvoie que les valeurs d'heure brutes.

---

### 4️⃣ Affichage des informations de la session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Si la session existe :

* Le jour de la semaine est affiché
* L'intervalle de cotation est affiché

Il s'agit purement d'une représentation visuelle des données.

---

### 5️⃣ Gestion de l'absence de session

```python
except Exception:
    print(f"  {day_name:10s} Aucune session")
```

S'il n'y a pas de session de cotation d'index `0` pour le jour donné :

* L'exception est capturée
* Le message `Aucune session` est affiché

L'absence de session est traitée comme une situation normale.

---

## Résumé

Dans cet exemple, `symbol_info_session_quote()` est utilisée pour récupérer des informations sur les sessions de cotation d'un symbole de trading.

La méthode renvoie les heures de début et de fin d'une session pour le jour de la semaine et l'index indiqués, et toute la logique de parcours des jours, de formatage de l'heure et de gestion de l'absence de session reste du côté du code utilisateur.
