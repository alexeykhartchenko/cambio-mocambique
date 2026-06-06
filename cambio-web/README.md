# Sistema de Gestão de Câmbios - Moçambique

Sistema completo de gestão de câmbios focado no mercado moçambicano, desenvolvido com React, Firebase e integração com APIs de taxas de câmbio.

## 🚀 Funcionalidades

### Principais
- **Dashboard Interativo**: Visualização em tempo real das taxas de câmbio
- **Gestão de Taxas**: Atualização automática via API e input manual
- **Múltiplas Moedas**: Suporte para MZN, USD, ZAR, EUR, BRL, GBP e moedas regionais africanas
- **Sistema de Alertas**: Notificações quando taxas atingem limites pré-definidos
- **Gestão de Usuários**: Controle de acesso com diferentes níveis de permissão
- **Logs de Auditoria**: Histórico completo de todas as ações no sistema
- **Gráficos e Relatórios**: Visualização gráfica da evolução das taxas

### Funcionalidades Técnicas
- **Atualização Automática**: Cloud Functions atualizam taxas a cada hora
- **API de Backup**: Fallback automático para API secundária
- **Autenticação Segura**: Firebase Authentication
- **Banco de Dados em Tempo Real**: Firestore com sincronização automática
- **Design Responsivo**: Interface adaptável para desktop e mobile
- **PWA Ready**: Progressivo Web App para instalação em dispositivos móveis

## 📋 Pré-requisitos

- Node.js 18+ e npm
- Conta no Firebase (plano gratuito Spark é suficiente para começar)
- Chave de API do ExchangeRate-API (gratuita)
- Opcionalmente: Chave do CurrencyAPI para backup

## 🔧 Instalação

### 1. Clone o repositório

```bash
git clone <seu-repositorio>
cd cambio-web
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Crie um novo projeto
3. Ative **Authentication** (Email/Password)
4. Ative **Firestore Database** (modo produção ou teste)
5. Vá em **Configurações do Projeto** > **Seus apps** > Adicione um app Web
6. Copie as configurações do Firebase

### 4. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:

```env
# Firebase
REACT_APP_FIREBASE_API_KEY=sua_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=seu-projeto-id
REACT_APP_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
REACT_APP_FIREBASE_APP_ID=seu_app_id

# Exchange Rate API (https://www.exchangerate-api.com/)
REACT_APP_EXCHANGE_RATE_API_KEY=sua_chave_exchangerate_api

# Backup API (https://currencyapi.com/) - Opcional
REACT_APP_BACKUP_API_KEY=sua_chave_currencyapi
```

### 5. Configure as regras do Firestore

No Firebase Console, vá em **Firestore Database** > **Regras** e cole o conteúdo do arquivo `firestore.rules`.

### 6. Execute o projeto

```bash
npm start
```

O aplicativo estará disponível em `http://localhost:3000`

## 🏗️ Estrutura do Projeto

```
cambio-web/
├── functions/              # Cloud Functions (backend)
│   ├── index.js           # Funções agendadas e triggers
│   └── package.json
├── src/
│   ├── components/        # Componentes React
│   │   ├── Layout/       # Layout principal
│   │   └── common/       # Componentes reutilizáveis
│   ├── contexts/         # Contextos React (Auth, ExchangeRates)
│   ├── pages/            # Páginas do aplicativo
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ExchangeRates.jsx
│   │   ├── Users.jsx
│   │   ├── Alerts.jsx
│   │   ├── Audit.jsx
│   │   └── Settings.jsx
│   ├── services/         # Serviços (Firebase, APIs)
│   ├── types/            # Tipos e enums
│   ├── utils/            # Funções utilitárias
│   ├── App.js            # Componente principal com rotas
│   └── index.js          # Ponto de entrada
├── firebase.json         # Configuração do Firebase
├── firestore.rules       # Regras de segurança do Firestore
├── tailwind.config.js    # Configuração do Tailwind CSS
└── package.json
```

## 👥 Papéis de Usuário

### Admin (Administrador)
- Acesso total ao sistema
- Gerenciar usuários
- Configurar APIs e parâmetros do sistema
- Visualizar logs de auditoria
- Todas as permissões de operador

### Operator (Operador)
- Adicionar e editar taxas de câmbio manualmente
- Atualizar taxas via API
- Gerenciar alertas
- Visualizar todas as taxas e relatórios

### Viewer (Visualizador)
- Visualizar taxas de câmbio
- Visualizar dashboard e gráficos
- Acesso somente leitura

## 🌍 Moedas Suportadas

### Principais
- **MZN** - Metical Moçambicano (moeda base)
- **USD** - Dólar Americano
- **ZAR** - Rand Sul-Africano
- **EUR** - Euro
- **BRL** - Real Brasileiro
- **GBP** - Libra Esterlina

### Regionais Africanas
- **AOA** - Kwanza Angolano
- **ZMW** - Kwacha Zambiano
- **TZS** - Shilling Tanzaniano
- **MWK** - Kwacha Malawiano
- **NAD** - Dólar Namibiano
- **BWP** - Pula de Botswana

## 🔌 APIs de Taxas de Câmbio

### API Principal: ExchangeRate-API
- **Site**: https://www.exchangerate-api.com/
- **Plano Gratuito**: 1.500 requisições/mês
- **Atualização**: Diária
- **Suporta MZN**: ✅

### API de Backup: CurrencyAPI
- **Site**: https://currencyapi.com/
- **Plano Gratuito**: 300 requisições/mês
- **Atualização**: A cada minuto
- **Suporta MZN**: ✅

## 🚀 Deploy

### Deploy no Firebase Hosting

1. Instale o Firebase CLI:

```bash
npm install -g firebase-tools
```

2. Faça login no Firebase:

```bash
firebase login
```

3. Inicialize o projeto:

```bash
firebase init
```

4. Build do projeto:

```bash
npm run build
```

5. Deploy:

```bash
firebase deploy
```

### Deploy das Cloud Functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

## 🔒 Segurança

- **Regras do Firestore**: Configure conforme `firestore.rules`
- **Variáveis de Ambiente**: Nunca commit o arquivo `.env`
- **API Keys**: Mantenha suas chaves de API seguras
- **HTTPS**: Sempre use HTTPS em produção
- **Autenticação**: Firebase Authentication com email/senha

## 📊 Custos Estimados

### Cenário 1: Gratuito (MVP)
- Firebase Spark: $0/mês
- ExchangeRate-API Free: $0/mês
- **Total: $0/mês**

### Cenário 2: Produção (Baixo Volume)
- Firebase Blaze: ~$5-10/mês
- ExchangeRate-API Pro: $10/mês
- **Total: ~$15-20/mês**

### Cenário 3: Crescimento (Alto Volume)
- Firebase Blaze: ~$20-50/mês
- ExchangeRate-API Business: $30/mês
- **Total: ~$50-80/mês**

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 19, React Router, Chart.js
- **Estilização**: Tailwind CSS
- **Backend**: Firebase (Firestore, Authentication, Cloud Functions)
- **Ícones**: Lucide React
- **Notificações**: React Hot Toast
- **Datas**: date-fns

## 📝 Scripts Disponíveis

```bash
npm start          # Inicia o servidor de desenvolvimento
npm run build      # Gera o build de produção
npm test           # Executa os testes
npm run eject      # Ejeta o Create React App (irreversível)
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

## 📞 Suporte

Para dúvidas e suporte:
- Abra uma issue no GitHub
- Entre em contato com a equipe de desenvolvimento

## 🗺️ Roadmap

- [ ] App mobile (React Native)
- [ ] Integração com sistemas de pagamento
- [ ] Relatórios avançados em PDF
- [ ] API pública para integração
- [ ] Suporte a mais moedas africanas
- [ ] Notificações push
- [ ] Modo offline (PWA)

---

Desenvolvido com ❤️ para o mercado moçambicano
