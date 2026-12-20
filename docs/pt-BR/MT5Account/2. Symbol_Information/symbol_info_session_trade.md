# Obter Horários da Session de Trading do Símbolo

> **Solicitação:** recupera os horários de início e fim da session de trading de um símbolo.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_session_trade(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoSessionTrade` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera os horários de início e fim da session de trading de um símbolo em um dia específico da semana.
* **Por que você precisa.** Saber quando você pode enviar trades dos símbolos e entender os horários de trading versus os horários de cotação.
* **Quando usar.** Use para verificar quando o trading é permitido, validar os horários de envio de ordens e planejar agendas de trading automatizado.

---

## 🎯 Propósito

Use-o para consultar os horários da session de trading:

* Obter o horário da session de trading do símbolo para cada dia
* Verificar quando o envio de ordens é permitido
* Validar os horários de trading versus os horários de cotação
* Planejar agendas de trading automatizado
* Entender as pausas da session
* Coordenar com o horário de mercado

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Assinatura do método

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

**Mensagem de solicitação:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Mensagem de resposta:**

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

**Valor de retorno:** O método retorna um objeto `SymbolInfoSessionTradeData` com os campos Timestamp `from` e `to`.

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

# Obtenha a session de trading de segunda-feira
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Horário de trading: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Formato do Timestamp:** Os campos `from` e `to` são objetos `google.protobuf.Timestamp` com os atributos `seconds` e `nanos`.
* **Interpretação do horário:** Os horários representam segundos a partir da meia-noite (00:00) para o dia especificado.
* **Índice da session:** A maioria dos símbolos tem uma session principal (índice 0). Alguns podem ter múltiplas sessions (pausas para almoço, etc.).
* **Múltiplas sessions:** Se um símbolo tiver várias sessions de trading por dia, use valores diferentes de session_index (0, 1, 2...).
* **Fuso horário:** Os horários estão no fuso horário do servidor do broker, não em UTC.
* **Sem session:** Se uma session não existir, o método pode retornar um erro ou timestamps zerados.
* **Sessions de trading vs de cotação:** As sessions de trading (quando as ordens podem ser enviadas) podem diferir das sessions de cotação (quando os preços são atualizados). Use ambos os métodos para entender a agenda completa do mercado.

---

## 🔗 Exemplos de uso

### 1) Obter a session de trading de segunda-feira

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha a session de trading de segunda-feira
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session de Trading de Segunda-feira:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Obter todas as sessions de trading da semana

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

print("Sessions de Trading de EURUSD:")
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
        print(f"  {day_name:10s} Sem session")
```

### 3) Comparar sessions de trading vs de cotação

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenha a session de trading
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Obtenha a session de cotação
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sessions de Segunda-feira de XAUUSD:")
print(f"  Trade: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Quote: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  As sessions de trading e de cotação são diferentes!")
```

### 4) Verificar se o trading é permitido agora

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Verifica se o trading é permitido no horário atual"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Segunda=1 em datetime, Segunda=1 no enum
    if day_of_week == 7:  # Domingo
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Horário atual em segundos a partir da meia-noite
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Verifique se está dentro da session de trading
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Uso
if await is_trading_allowed(account, "EURUSD"):
    print("O trading está PERMITIDO")
else:
    print("O trading está FECHADO")
```

### 5) Obter todas as sessions de um dia (múltiplas sessions)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Obtém todas as sessions de trading de um símbolo em um dia específico"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Máx. 10 sessions
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Encontradas {len(sessions)} session(s) de trading:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Session {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Obter a session com timeout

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
    print(f"Session recuperada com sucesso")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

---

## 📚 Veja também

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Obtém os horários da session de cotação
* [symbol_info_integer](./symbol_info_integer.md) - Obtém outras propriedades integer do símbolo
* [symbol_info_double](./symbol_info_double.md) - Obtém propriedades double do símbolo
