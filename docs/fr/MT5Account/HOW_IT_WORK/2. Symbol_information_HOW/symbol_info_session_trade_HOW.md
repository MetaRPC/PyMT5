## symbol_info_session_trade — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment déterminer **si le trading est autorisé pour un symbole à l'instant présent** à l'aide de la méthode asynchrone de bas niveau `symbol_info_session_trade()`.

Contrairement aux sessions de cotation, les sessions de trading répondent à une autre question :

> *Pouvez-vous **ouvrir et clôturer des trades** pour ce symbole dès maintenant ?*

Il s'agit d'une vérification de sécurité typique, utilisée avant d'envoyer des ordres.

---

## Signature de la méthode

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `symbol` — nom du symbole de trading
* `day_of_week` — jour de la semaine pour lequel vérifier la session de trading
* `session_index` — index de la session de trading dans la journée (numéroté à partir de `0`)
* La méthode renvoie un objet contenant les heures de début et de fin de la session de trading

---

## 🧩 Exemple de code — Vérifier si le trading est autorisé maintenant

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # dimanche
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

Dans cet exemple, la méthode est utilisée pour vérifier **une seule session de trading** à l'instant présent.

---

## 🟢 Explication détaillée

---

### 1️⃣ Détermination du jour de la semaine actuel

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Ici, les données sont préparées pour l'appel à l'API.

* `datetime.weekday()` renvoie un nombre de `0` (lundi) à `6` (dimanche)
* L'enum `DayOfWeek` dans MT5 utilise :

  * `0` — dimanche
  * `1` — lundi
  * …

Le code convertit la valeur au format attendu par la méthode `symbol_info_session_trade()`.

---

### 2️⃣ Demande de la session de trading

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

À cette étape, un seul appel asynchrone est effectué.

La méthode répond à la question :

> *Existe-t-il une session de trading d'index 0 pour ce symbole ce jour-là ?*

Si la session existe :

* un objet contenant les heures de début et de fin du trading est renvoyé

Si la session n'existe pas :

* le serveur renvoie une erreur
* le contrôle passe au bloc `except`

---

### 3️⃣ Conversion de l'heure actuelle au format de l'API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

L'heure de la session de trading est renvoyée sous la forme d'un **nombre de secondes écoulées depuis le début de la journée**.

Pour comparer correctement l'heure actuelle avec les limites de la session, elle est convertie dans le même format.

---

### 4️⃣ Vérification de la correspondance de l'intervalle horaire

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

C'est la vérification clé de l'exemple.

* si l'heure actuelle est dans la session de trading
* le trading est considéré comme autorisé

Si l'heure actuelle est hors de l'intervalle — le trading est fermé.

---

### 5️⃣ Gestion de l'absence de session de trading

```python
except Exception:
    return False
```

Si :

* la session de trading n'existe pas
* le jour est non ouvré
* l'index de session est absent

La fonction renvoie `False`.

L'absence de session de trading est traitée comme une situation normale.

---

## Résumé

Dans cet exemple, `symbol_info_session_trade()` est utilisée pour vérifier si le trading est autorisé pour le symbole à l'instant présent.

La méthode renvoie les limites horaires d'une seule session de trading, tandis que toute la logique de détermination de l'heure actuelle, de comparaison et d'interprétation du résultat est effectuée du côté du code utilisateur.
