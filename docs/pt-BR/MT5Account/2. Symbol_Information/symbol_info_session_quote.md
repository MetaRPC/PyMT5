# Obter Horários da Session de Cotação do Símbolo

> **Solicitação:** recupera os horários de início e fim da session de cotação de um símbolo.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_session_quote(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoSessionQuote` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera os horários de início e fim da session de cotação de um símbolo em um dia específico da semana.
* **Por que você precisa.** Saber quando você pode receber cotações de preço dos símbolos e entender o horário de mercado.
* **Quando usar.** Use para verificar a disponibilidade de cotações do símbolo, planejar agendas de trading automatizado e validar os horários de abertura do mercado.

---

## 🎯 Propósito

Use-o para consultar os horários da session de cotação:

* Obter o horário da session de cotação do símbolo para cada dia
* Verificar quando as atualizações de preço estão disponíveis
* Validar os horários de abertura/fechamento do mercado
* Planejar agendas de monitoramento de cotações
* Entender as pausas da session
* Coordenar com as sessions de trading

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Assinatura do método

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

**Mensagem de solicitação:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Mensagem de resposta:**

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

## 🔽 Entrada

| Parâmetro       | Tipo                      | Descrição                    |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (obrigatório)       | Nome do símbolo              |
| `day_of_week`   | `DayOfWeek` (enum)        | Dia da semana (SUNDAY, MONDAY, etc.) |
| `session_index` | `int` (obrigatório)       | Índice da session (geralmente 0 para a session principal) |
| `deadline`    | `datetime` (opcional)     | Deadline para a chamada gRPC (datetime em UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação |

---

## ⬆️ Saída

| Campo   | Tipo        | Tipo Python | Descrição             |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Horário de início da session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Horário de fim da session (google.protobuf.Timestamp)   |

**Valor de retorno:** O método retorna um objeto `SymbolInfoSessionQuoteData` com os campos Timestamp `from` e `to`.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, use as constantes diretamente do módulo market_info.

### `DayOfWeek`

Definido em `mt5-term-api-market-info.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SUNDAY` | 0 | Domingo |
| `MONDAY` | 1 | Segunda-feira |
| `TUESDAY` | 2 | Terça-feira |
| `WEDNESDAY` | 3 | Quarta-feira |
| `THURSDAY` | 4 | Quinta-feira |
| `FRIDAY` | 5 | Sexta-feira |
| `SATURDAY` | 6 | Sábado |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha a session de cotação de segunda-feira
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Formato do Timestamp:** Os campos `from` e `to` são objetos `google.protobuf.Timestamp` com os atributos `seconds` e `nanos`.
* **Interpretação do horário:** Os horários representam segundos a partir da meia-noite (00:00) para o dia especificado.
* **Índice da session:** A maioria dos símbolos tem uma session principal (índice 0). Alguns podem ter múltiplas sessions (pausas para almoço, etc.).
* **Múltiplas sessions:** Se um símbolo tiver várias sessions de cotação por dia, use valores diferentes de session_index (0, 1, 2...).
* **Fuso horário:** Os horários estão no fuso horário do servidor do broker, não em UTC.
* **Sem session:** Se uma session não existir, o método pode retornar um erro ou timestamps zerados.

---

## 🔗 Exemplos de uso

### 1) Obter a session de cotação de segunda-feira

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha a session de cotação de segunda-feira
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session de Cotação de Segunda-feira:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Obter todas as sessions de cotação da semana

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Domingo",
    market_info_pb2.MONDAY: "Segunda-feira",
    market_info_pb2.TUESDAY: "Terça-feira",
    market_info_pb2.WEDNESDAY: "Quarta-feira",
    market_info_pb2.THURSDAY: "Quinta-feira",
    market_info_pb2.FRIDAY: "Sexta-feira",
    market_info_pb2.SATURDAY: "Sábado"
}

print("Sessions de Cotação de EURUSD:")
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
        print(f"  {day_name:10s} Sem session")
```

### 3) Converter o timestamp em horário legível

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Converte um Timestamp protobuf em datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Obtenha a session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Converta para objetos time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Session de cotação: {from_time} - {to_time}")
# Saída: Session de cotação: 00:00:00 - 23:59:59
```

### 4) Verificar se o símbolo tem session de cotação em um dia específico

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Verifica se o símbolo tem session de cotação no dia especificado"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Verifique se a session tem horários válidos (não zerados)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Uso
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD tem cotações no sábado")
else:
    print("EURUSD NÃO tem cotações no sábado")
```

### 5) Obter a session com timeout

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
    print(f"Session recuperada com sucesso")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 6) Verificar múltiplas sessions (pausas para almoço)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Obtém todas as sessions de cotação de um símbolo em um dia específico"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Máx. 10 sessions
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Verifique se a session é válida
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

# Uso
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Encontradas {len(sessions)} session(s) de cotação:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Veja também

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Obtém os horários da session de trading
* [symbol_info_integer](./symbol_info_integer.md) - Obtém outras propriedades integer do símbolo
* [symbol_info_double](./symbol_info_double.md) - Obtém propriedades double do símbolo
