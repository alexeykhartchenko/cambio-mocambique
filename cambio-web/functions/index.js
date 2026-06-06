const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.firestore();

const EXCHANGE_RATE_API_URL = 'https://api.exchangerate-api.com/v4/latest';
const BACKUP_API_URL = 'https://api.currencyapi.com/v3/latest';

exports.scheduledExchangeRateUpdate = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    console.log('Iniciando atualização programada de taxas de câmbio...');

    try {
      const fetch = require('node-fetch');
      
      const response = await fetch(`${EXCHANGE_RATE_API_URL}/USD`);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      const rates = data.rates;
      const baseCurrency = data.base;
      const date = data.date;

      const targetCurrencies = ['MZN', 'ZAR', 'EUR', 'BRL', 'GBP', 'AOA', 'ZMW', 'TZS'];
      
      let successCount = 0;
      let errorCount = 0;

      for (const targetCurrency of targetCurrencies) {
        if (rates[targetCurrency]) {
          try {
            await db.collection('exchange_rates').add({
              base_currency: baseCurrency,
              target_currency: targetCurrency,
              rate: parseFloat(rates[targetCurrency]),
              source: 'api',
              api_provider: 'exchangerate-api',
              effective_date: date,
              created_at: admin.firestore.FieldValue.serverTimestamp(),
              created_by: 'system',
              is_active: true
            });
            successCount++;
            console.log(`Taxa ${baseCurrency}/${targetCurrency} salva com sucesso: ${rates[targetCurrency]}`);
          } catch (error) {
            errorCount++;
            console.error(`Erro ao salvar taxa ${baseCurrency}/${targetCurrency}:`, error);
          }
        }
      }

      console.log(`Atualização concluída: ${successCount} taxas salvas, ${errorCount} erros`);

      await checkAlerts();

      return null;
    } catch (error) {
      console.error('Erro na atualização programada:', error);
      
      try {
        await fetchBackupAPI();
      } catch (backupError) {
        console.error('Erro na API de backup:', backupError);
      }
      
      return null;
    }
  });

async function fetchBackupAPI() {
  const functions = require('firebase-functions');
  const apiKey = functions.config().currencyapi?.key;
  
  if (!apiKey) {
    console.log('API key da CurrencyAPI não configurada');
    return;
  }

  const fetch = require('node-fetch');
  const response = await fetch(
    `${BACKUP_API_URL}?apikey=${apiKey}&base_currency=USD`
  );
  
  if (!response.ok) {
    throw new Error(`Backup API request failed with status ${response.status}`);
  }
  
  const data = await response.json();
  
  const targetCurrencies = ['MZN', 'ZAR', 'EUR', 'BRL', 'GBP'];
  
  for (const currency of targetCurrencies) {
    if (data.data && data.data[currency]) {
      await db.collection('exchange_rates').add({
        base_currency: 'USD',
        target_currency: currency,
        rate: parseFloat(data.data[currency].value),
        source: 'api',
        api_provider: 'currencyapi',
        effective_date: new Date().toISOString().split('T')[0],
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        created_by: 'system',
        is_active: true
      });
    }
  }
}

async function checkAlerts() {
  try {
    const alertsSnapshot = await db.collection('alerts')
      .where('is_active', '==', true)
      .get();

    if (alertsSnapshot.empty) {
      console.log('Nenhum alerta ativo para verificar');
      return;
    }

    const latestRatesSnapshot = await db.collection('exchange_rates')
      .where('is_active', '==', true)
      .orderBy('effective_date', 'desc')
      .get();

    const ratesMap = new Map();
    latestRatesSnapshot.forEach(doc => {
      const data = doc.data();
      const key = `${data.base_currency}-${data.target_currency}`;
      if (!ratesMap.has(key)) {
        ratesMap.set(key, data.rate);
      }
    });

    for (const alertDoc of alertsSnapshot.docs) {
      const alert = alertDoc.data();
      const currentRate = ratesMap.get(alert.currency_pair);

      if (currentRate) {
        let shouldNotify = false;

        if (alert.condition === 'above' && currentRate > alert.threshold) {
          shouldNotify = true;
        } else if (alert.condition === 'below' && currentRate < alert.threshold) {
          shouldNotify = true;
        }

        if (shouldNotify) {
          console.log(`Alerta disparado: ${alert.currency_pair} ${alert.condition} ${alert.threshold} (atual: ${currentRate})`);
          
          await db.collection('notifications').add({
            alert_id: alertDoc.id,
            currency_pair: alert.currency_pair,
            condition: alert.condition,
            threshold: alert.threshold,
            current_rate: currentRate,
            created_at: admin.firestore.FieldValue.serverTimestamp(),
            read: false,
            user_id: alert.created_by
          });
        }
      }
    }
  } catch (error) {
    console.error('Erro ao verificar alertas:', error);
  }
}

exports.onExchangeRateCreate = functions.firestore
  .document('exchange_rates/{rateId}')
  .onCreate(async (snap, context) => {
    const rateData = snap.data();
    
    try {
      await db.collection('audit_logs').add({
        action: 'rate_created',
        entity_type: 'exchange_rate',
        entity_id: snap.id,
        user_id: rateData.created_by,
        changes: {
          base_currency: rateData.base_currency,
          target_currency: rateData.target_currency,
          rate: rateData.rate,
          source: rateData.source
        },
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        ip_address: 'system'
      });
    } catch (error) {
      console.error('Erro ao criar log de auditoria:', error);
    }
    
    return null;
  });

exports.onExchangeRateUpdate = functions.firestore
  .document('exchange_rates/{rateId}')
  .onUpdate(async (change, context) => {
    const beforeData = change.before.data();
    const afterData = change.after.data();
    
    if (beforeData.rate !== afterData.rate) {
      try {
        await db.collection('audit_logs').add({
          action: 'rate_updated',
          entity_type: 'exchange_rate',
          entity_id: change.after.id,
          user_id: afterData.updated_by || 'system',
          changes: {
            before: { rate: beforeData.rate },
            after: { rate: afterData.rate }
          },
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          ip_address: 'system'
        });
      } catch (error) {
        console.error('Erro ao criar log de auditoria:', error);
      }
    }
    
    return null;
  });
