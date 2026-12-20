## symbol_info_session_quote — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como obter as **sessions de cotação** de um símbolo de trading usando o método assíncrono de baixo nível `symbol_info_session_quote()`.

O método é usado para determinar **em quais horários o terminal publica cotações** de um símbolo específico em um determinado dia da semana.

Importante:

* Isto diz respeito a *cotações*, não à disponibilidade de trading
* As sessions podem diferir conforme o dia da semana
* Um único dia pode ter várias sessions

---

## Assinatura do método

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `symbol` — nome do símbolo de trading (por exemplo, `"EURUSD"`)
* `day_of_week` — dia específico da semana
* `session_index` — índice da session dentro do dia (a numeração começa em `0`)
* O método retorna um objeto com o horário de início e fim da session

---

## 🧩 Exemplo de código — Obtendo todas as quote sessions da semana

```python
days = {
    market_info_pb2.SUNDAY: "Domingo",
    market_info_pb2.MONDAY: "Segunda-feira",
    market_info_pb2.TUESDAY: "Terça-feira",
    market_info_pb2.WEDNESDAY: "Quarta-feira",
    market_info_pb2.THURSDAY: "Quinta-feira",
    market_info_pb2.FRIDAY: "Sexta-feira",
    market_info_pb2.SATURDAY: "Sábado"
}

print("Quote Sessions do EURUSD:")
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
        print(f"  {day_name:10s} Sem session")
```

Neste exemplo, a **primeira quote session (`session_index = 0`)** é solicitada para cada dia da semana.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Iterando pelos dias da semana

```python
for day_enum, day_name in days.items():
```

O código percorre sequencialmente todos os dias da semana.

* `day_enum` é usado ao chamar a API
* `day_name` é usado apenas para a saída formatada

Cada dia é processado de forma independente.

---

### 2️⃣ Solicitando a quote session

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Nesta etapa, uma chamada assíncrona é executada.

O método responde à pergunta:

> *Existe uma quote session com índice 0 para este símbolo neste dia?*

Se a session existir:

* Um objeto com o horário de início e fim é retornado

Se não houver session:

* O servidor retorna um erro
* O controle passa para o `except`

---

### 3️⃣ Formato do horário da session

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

O horário de início e fim da session é retornado como **número de segundos desde o começo do dia**.

A conversão para o formato `HH:MM` é realizada inteiramente do lado do código do usuário.

A API retorna apenas os valores de tempo crus.

---

### 4️⃣ Exibindo as informações da session

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Se a session existir:

* O dia da semana é exibido
* O intervalo de cotação é exibido

Esta é uma representação puramente visual dos dados.

---

### 5️⃣ Tratando a ausência de session

```python
except Exception:
    print(f"  {day_name:10s} Sem session")
```

Se não houver quote session com índice `0` para o dia informado:

* A exception é capturada
* A mensagem `Sem session` é exibida

A ausência de uma session é tratada como uma situação normal.

---

## Resumo

Neste exemplo, `symbol_info_session_quote()` é usado para obter informações sobre as quote sessions de um símbolo de trading.

O método retorna o horário de início e fim de uma session para o dia da semana e o índice especificados, e toda a lógica de iteração pelos dias, formatação do horário e tratamento de sessions ausentes permanece do lado do código do usuário.
