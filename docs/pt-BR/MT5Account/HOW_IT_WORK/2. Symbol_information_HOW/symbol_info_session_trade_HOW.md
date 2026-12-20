## symbol_info_session_trade — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como determinar **se o trading é permitido para um símbolo no momento atual** usando o método assíncrono de baixo nível `symbol_info_session_trade()`.

Ao contrário das quote sessions, as trade sessions respondem a uma pergunta diferente:

> *Você pode **abrir e fechar operações** para este símbolo agora?*

Esta é uma verificação de segurança típica usada antes de enviar ordens.

---

## Assinatura do método

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e chamado com `await`
* `symbol` — nome do símbolo de trading
* `day_of_week` — dia da semana para o qual verificar a trade session
* `session_index` — índice da trade session dentro do dia (numerado a partir de `0`)
* O método retorna um objeto com os horários de início e fim da trade session

---

## 🧩 Exemplo de código — Verificando se o trading é permitido agora

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Domingo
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

Neste exemplo, o método é usado para verificar **uma única trade session** no momento atual.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Determinando o dia da semana atual

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Aqui, os dados são preparados para a chamada à API.

* `datetime.weekday()` retorna um número de `0` (segunda-feira) a `6` (domingo)
* O enum `DayOfWeek` no MT5 usa:

  * `0` — domingo
  * `1` — segunda-feira
  * …

O código converte o valor para o formato esperado pelo método `symbol_info_session_trade()`.

---

### 2️⃣ Solicitando a trade session

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Nesta etapa, uma chamada assíncrona é realizada.

O método responde à pergunta:

> *Existe uma trade session com índice 0 para este símbolo neste dia?*

Se a session existir:

* um objeto com os horários de início e fim de trading é retornado

Se a session não existir:

* o servidor retorna um erro
* o controle passa para o bloco `except`

---

### 3️⃣ Convertendo o horário atual para o formato da API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

O horário da trade session é retornado como **número de segundos desde o começo do dia**.

Para comparar corretamente o horário atual com os limites da session, ele é convertido para o mesmo formato.

---

### 4️⃣ Verificando a correspondência do intervalo de tempo

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Esta é a verificação principal do exemplo.

* se o horário atual estiver dentro da trade session
* o trading é considerado permitido

Se o horário atual estiver fora do intervalo — o trading está fechado.

---

### 5️⃣ Tratando a ausência de trade session

```python
except Exception:
    return False
```

Se:

* a trade session não existir
* o dia não for de trading
* o índice da session estiver ausente

A função retorna `False`.

A ausência de uma trade session é tratada como uma situação normal.

---

## Resumo

Neste exemplo, `symbol_info_session_trade()` é usado para verificar se o trading é permitido para o símbolo no momento atual.

O método retorna os limites de tempo de uma única trade session, enquanto toda a lógica de determinação do horário atual, comparação e interpretação do resultado é realizada do lado do código do usuário.
