---
name: cambio-mocambique
description: Plano completo do Sistema de Gestao de Cambios para o Mercado Mocambicano. Use quando estiver trabalhando em qualquer funcionalidade, arquitetura, banco de dados, API, frontend, backend, Cloud Functions, configuracao Firebase, taxas de cambio, ou qualquer tarefa relacionada ao sistema de cambio. Inclui estrutura do Firestore, APIs de taxas, seguranca, cronograma e consideracoes locais.
---

# Plano do Sistema de Gestao de Cambios - Mercado Mocambicano

## 1. APIs de Taxas de Cambio Recomendadas

### API Principal: ExchangeRate-API
- Suporta MZN (Metical Mocambicano)
- Plano Gratuito: 1.500 requisicoes/mes, atualizacao diaria
- Plano Pro: $10/mes - 30.000 requisicoes, atualizacao a cada hora
- 165 moedas suportadas incluindo todas as relevantes para Mocambique
- Documentacao: https://www.exchangerate-api.com/docs/overview

### APIs Alternativas (backup):
- Open Exchange Rates - Suporta MZN, plano gratuito basico
- CurrencyAPI - $7.99/mes, 15.000 requisicoes, atualizacao a cada minuto
- FreeCurrencyAPI - 100% gratuita, mas apenas 32 moedas

## 2. Arquitetura Tecnologica

### Backend & Banco de Dados (Firebase)
- Firestore - Banco de dados NoSQL em tempo real
- Firebase Authentication - Gestao de usuarios e permissoes
- Cloud Functions - Automacao de tarefas (atualizacao de taxas, alertas)
- Cloud Scheduler - Agendamento de atualizacoes automaticas
- Firebase Hosting - Hospedagem do frontend

### Frontend
- React.js ou Vue.js - Framework SPA
- Tailwind CSS - Estilizacao rapida
- Chart.js ou Recharts - Graficos e dashboards
- PWA - Progressive Web App para acesso mobile

### Ferramentas Gratuitas/Baratas
- Firebase Spark Plan - Gratuito ate limites generosos
- GitHub - Controle de versao
- Vercel/Netlify - Hosting alternativo gratuito
- Cloudflare - CDN e seguranca (plano gratuito)

## 3. Moedas Prioritarias para Mocambique

### Moedas Principais:
- MZN - Metical Mocambicano (moeda base local)
- USD - Dolar Americano (mais importante comercialmente)
- ZAR - Rand Sul-Africano (critico por fronteira terrestre)
- EUR - Euro
- BRL - Real Brasileiro (crescente importancia)
- GBP - Libra Esterlina

### Moedas Regionais Africanas:
- AOA - Kwanza Angolano
- ZMW - Kwacha Zambiano
- TZS - Shilling Tanzaniano
- MWK - Kwacha Malawiano
- NAD - Dolar Namibiano
- BWP - Pula de Botswana

## 4. Estrutura do Banco de Dados (Firestore)

### Colecoes Principais:

```
exchange_rates
  - rate_id (auto)
  - base_currency (string)
  - target_currency (string)
  - rate (number)
  - source (string: 'api' | 'manual')
  - api_provider (string: 'exchangerate-api' | 'manual')
  - effective_date (timestamp)
  - created_at (timestamp)
  - created_by (string - user_id)
  - is_active (boolean)
```

```
currencies
  - code (string - PK)
  - name (string)
  - symbol (string)
  - country (string)
  - is_active (boolean)
  - decimal_places (number)
  - priority (number - ordenacao)
```

```
users
  - user_id (PK)
  - email (string)
  - name (string)
  - role (string: 'admin' | 'operator' | 'viewer')
  - is_active (boolean)
  - created_at (timestamp)
  - last_login (timestamp)
```

```
audit_logs
  - log_id (auto)
  - action (string: 'rate_created' | 'rate_updated' | 'user_login')
  - entity_type (string: 'exchange_rate' | 'user')
  - entity_id (string)
  - user_id (string)
  - changes (map - antes/depois)
  - timestamp (timestamp)
  - ip_address (string)
```

```
alerts
  - alert_id (auto)
  - currency_pair (string: 'USD-MZN')
  - condition (string: 'above' | 'below')
  - threshold (number)
  - is_active (boolean)
  - created_by (string)
  - created_at (timestamp)
  - notified_at (timestamp)
```

```
api_configurations
  - config_id (auto)
  - provider (string)
  - api_key (encrypted string)
  - is_primary (boolean)
  - is_active (boolean)
  - rate_limit (number)
  - last_used (timestamp)
  - monthly_usage (number)
```

```
exchange_operations (opcional - para registrar operacoes)
  - operation_id (auto)
  - operation_type (string: 'buy' | 'sell')
  - base_currency (string)
  - target_currency (string)
  - amount (number)
  - rate_used (number)
  - total_amount (number)
  - operator_id (string)
  - client_info (map)
  - status (string: 'pending' | 'completed' | 'cancelled')
  - created_at (timestamp)
  - notes (string)
```

## 5. Funcionalidades do Sistema

### 5.1 Gestao de Taxas de Cambio
- Atualizacao Automatica: Cloud Functions buscam taxas da API a cada hora (plano Pro)
- Fallback Automatico: Se API principal falhar, usa API secundaria
- Input Manual: Operadores podem inserir/atualizar taxas manualmente
- Validacao: Alertas se taxa manual divergir >5% da taxa da API
- Historico Completo: Todas as alteracoes sao registradas com timestamp

### 5.2 Dashboard Administrativo
- Visao Geral: Taxas atuais das principais moedas
- Graficos: Evolucao historica (7, 30, 90 dias)
- Alertas Visuais: Indicadores de variacao significativa
- Status do Sistema: Saude das APIs, ultimo update
- Acoes Rapidas: Botoes para atualizar taxas manualmente

### 5.3 Gestao de Usuarios e Permissoes
- Admin: Acesso total, gerencia usuarios e configuracoes
- Operador: Pode inserir/editar taxas, visualizar relatorios
- Visualizador: Apenas consulta taxas e relatorios
- Logs de Auditoria: Todas as acoes sao registradas

### 5.4 Sistema de Alertas
- Alertas de Variacao: Notifica quando taxa varia >X% em Y horas
- Alertas de Limite: Notifica quando taxa atinge valor pre-definido
- Notificacoes: Email e/ou push notification
- Configuravel: Cada usuario pode definir seus proprios alertas

### 5.5 API para Integracao (opcional)
- Endpoints REST: Para integracao com outros sistemas
- Autenticacao: API keys com permissoes especificas
- Rate Limiting: Controle de uso para evitar abusos
- Documentacao: Swagger/OpenAPI

### 5.6 Relatorios e Exportacao
- Relatorios de Taxas: Por periodo, por moeda, por fonte
- Relatorios de Auditoria: Quem alterou o que e quando
- Exportacao: CSV, Excel, PDF
- Agendamento: Relatorios automaticos por email

## 6. Fluxo de Atualizacao de Taxas

```
Cloud Scheduler (a cada hora)
    |
    v
Cloud Function: fetchExchangeRates()
    |
    v
Tenta API Primaria (ExchangeRate-API)
    |
    +-- Sucesso? ---Sim--> Salva no Firestore
    |                       - exchange_rates
    |                       - audit_logs
    |                           |
    Nao                         v
    |                    Verifica Alertas
    v                    (se taxa variou >X%)
Tenta API Backup               |
(Open Exchange)                v
    |                    Envia Notificacoes
    +-- Sucesso?              (se aplicavel)
     Sim --> Salva no Firestore
     Nao --> Log Erro + Alerta Admin
```

## 7. Estrutura do Projeto

```
cambio-mocambique/
+-- functions/                    # Firebase Cloud Functions
|   +-- src/
|   |   +-- index.ts
|   |   +-- exchangeRates/
|   |   |   +-- fetchRates.ts
|   |   |   +-- providers/
|   |   |   |   +-- exchangeRateApi.ts
|   |   |   |   +-- openExchangeRates.ts
|   |   |   +-- validators.ts
|   |   +-- alerts/
|   |   |   +-- checkAlerts.ts
|   |   |   +-- notifications.ts
|   |   +-- scheduler/
|   |   |   +-- scheduledJobs.ts
|   |   +-- utils/
|   |       +-- firebase.ts
|   |       +-- logger.ts
|   +-- package.json
|   +-- tsconfig.json
|
+-- web/                          # Frontend (React/Vue)
|   +-- src/
|   |   +-- components/
|   |   |   +-- Dashboard/
|   |   |   +-- ExchangeRates/
|   |   |   +-- Users/
|   |   |   +-- Alerts/
|   |   |   +-- Reports/
|   |   +-- pages/
|   |   +-- services/
|   |   |   +-- firebase.ts
|   |   |   +-- exchangeRates.ts
|   |   |   +-- auth.ts
|   |   +-- hooks/
|   |   +-- utils/
|   |   +-- types/
|   +-- public/
|   +-- package.json
|   +-- vite.config.ts
|
+-- firestore.rules               # Regras de seguranca
+-- firestore.indexes.json        # Indices do Firestore
+-- firebase.json                 # Configuracao Firebase
+-- .firebaserc                   # Projetos Firebase
+-- README.md
```

## 8. Regras de Seguranca (Firestore)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAuthenticated() {
      return request.auth != null;
    }

    function isAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    function isOperatorOrAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'operator'];
    }

    match /exchange_rates/{rateId} {
      allow read: if true;
      allow write: if isOperatorOrAdmin();
    }

    match /currencies/{currencyCode} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow write: if isAdmin();
    }

    match /audit_logs/{logId} {
      allow read: if isAdmin();
      allow write: if false;
    }

    match /alerts/{alertId} {
      allow read, write: if isAuthenticated() &&
        resource.data.created_by == request.auth.uid || isAdmin();
    }

    match /api_configurations/{configId} {
      allow read, write: if isAdmin();
    }
  }
}
```

## 9. Custos Estimados

### Cenario 1: Plano Gratuito (Firebase Spark + ExchangeRate-API Free)
- Firebase: $0/mes (ate 1GB storage, 50K leituras/dia, 20K escritas/dia)
- ExchangeRate-API: $0/mes (1.500 requisicoes/mes)
- Total: $0/mes (suficiente para MVP e baixo volume)

### Cenario 2: Plano Basico (producao com volume moderado)
- Firebase Blaze: ~$5-10/mes (pay-as-you-go)
- ExchangeRate-API Pro: $10/mes (30K requisicoes, updates/hora)
- Dominio: ~$10-15/ano
- Total: ~$15-25/mes

### Cenario 3: Plano Crescimento (alto volume)
- Firebase Blaze: ~$20-50/mes
- ExchangeRate-API Business: $30/mes (125K requisicoes, updates/5min)
- Total: ~$50-80/mes

## 10. Cronograma de Implementacao

### Fase 1: MVP (2-3 semanas)
- Configuracao do Firebase
- Estrutura basica do banco de dados
- Autenticacao de usuarios
- Integracao com ExchangeRate-API
- Dashboard basico com taxas atuais
- Input manual de taxas

### Fase 2: Funcionalidades Core (2 semanas)
- Sistema de alertas
- Logs de auditoria
- Graficos historicos
- Gestao de usuarios e permissoes
- Atualizacoes automaticas (Cloud Functions)

### Fase 3: Refinamento (1-2 semanas)
- Relatorios e exportacao
- Notificacoes por email
- Otimizacao de performance
- Testes e correcoes
- Documentacao

### Fase 4: Extras (opcional)
- API publica para integracao
- App mobile (React Native)
- Registro de operacoes de cambio
- Integracao com sistemas externos

## 11. Consideracoes Especiais para Mocambique

### Aspectos Locais:
- Idioma: Interface em Portugues
- Fuso Horario: CAT (Central Africa Time, UTC+2)
- Formato de Dados: DD/MM/YYYY, virgula como separador decimal
- Moeda Base: MZN como moeda principal nas visualizacoes
- Conectividade: Otimizar para conexoes lentas (PWA, cache agressivo)

### Regulamentacao:
- Banco de Mocambique: Verificar regulamentacoes sobre sistemas de cambio
- LGPD Mocambicana: Lei de Protecao de Dados Pessoais
- Conformidade: Garantir que o sistema atende requisitos legais locais

### Particularidades do Mercado:
- Mercado Paralelo: Considerar que existem taxas oficiais e paralelas
- Volatilidade: MZN pode ter alta volatilidade - alertas sao cruciais
- ZAR Importancia: Rand sul-africano e quase tao importante quanto USD
- Cash Dominance: Muitas operacoes sao em dinheiro - considerar isso no design

## 12. Proximos Passos

1. Criar projeto Firebase e configurar ambiente
2. Registrar conta no ExchangeRate-API (plano gratuito para comecar)
3. Configurar repositorio Git com estrutura do projeto
4. Implementar autenticacao e gestao de usuarios
5. Desenvolver integracao com API de taxas
6. Criar dashboard basico
7. Testar com usuarios reais e iterar
