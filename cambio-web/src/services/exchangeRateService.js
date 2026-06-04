import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { EXCHANGE_RATE_API, APP_CONFIG } from './firebase';
import { RateSource } from '../types/enums';

export const exchangeRateService = {
  fetchFromAPI: async (baseCurrency = 'USD') => {
    try {
      const response = await fetch(`${EXCHANGE_RATE_API.baseUrl}/${baseCurrency}`);
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      return {
        success: true,
        rates: data.rates,
        base: data.base,
        date: data.date,
        source: 'exchangerate-api'
      };
    } catch (error) {
      console.error('Erro ao buscar taxas da API:', error);
      return { success: false, error: error.message };
    }
  },

  fetchFromBackupAPI: async (baseCurrency = 'USD') => {
    try {
      const response = await fetch(
        `${EXCHANGE_RATE_API.backupUrl}?apikey=${EXCHANGE_RATE_API.backupApiKey}&base_currency=${baseCurrency}`
      );
      if (!response.ok) throw new Error('Backup API request failed');
      const data = await response.json();
      return {
        success: true,
        rates: data.data,
        base: baseCurrency,
        source: 'currencyapi'
      };
    } catch (error) {
      console.error('Erro ao buscar taxas da API backup:', error);
      return { success: false, error: error.message };
    }
  },

  addManualRate: async (baseCurrency, targetCurrency, rate, userId) => {
    try {
      const rateData = {
        base_currency: baseCurrency,
        target_currency: targetCurrency,
        rate: parseFloat(rate),
        source: RateSource.MANUAL,
        api_provider: 'manual',
        effective_date: new Date().toISOString().split('T')[0],
        created_at: serverTimestamp(),
        created_by: userId,
        is_active: true
      };

      const docRef = await addDoc(collection(db, 'exchange_rates'), rateData);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar taxa manual:', error);
      return { success: false, error: error.message };
    }
  },

  addAPIRate: async (baseCurrency, targetCurrency, rate, provider) => {
    try {
      const rateData = {
        base_currency: baseCurrency,
        target_currency: targetCurrency,
        rate: parseFloat(rate),
        source: RateSource.API,
        api_provider: provider,
        effective_date: new Date().toISOString().split('T')[0],
        created_at: serverTimestamp(),
        created_by: 'system',
        is_active: true
      };

      const docRef = await addDoc(collection(db, 'exchange_rates'), rateData);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao adicionar taxa da API:', error);
      return { success: false, error: error.message };
    }
  },

  getLatestRates: async (baseCurrency = APP_CONFIG.baseCurrency) => {
    try {
      const q = query(
        collection(db, 'exchange_rates'),
        where('base_currency', '==', baseCurrency),
        where('is_active', '==', true),
        orderBy('effective_date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const ratesMap = new Map();

      querySnapshot.forEach(doc => {
        const data = doc.data();
        if (!ratesMap.has(data.target_currency)) {
          ratesMap.set(data.target_currency, {
            id: doc.id,
            ...data,
            effective_date: data.effective_date instanceof Timestamp
              ? data.effective_date.toDate()
              : new Date(data.effective_date)
          });
        }
      });

      return Array.from(ratesMap.values());
    } catch (error) {
      console.error('Erro ao buscar taxas mais recentes:', error);
      return [];
    }
  },

  getRateHistory: async (baseCurrency, targetCurrency, days = 30) => {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const q = query(
        collection(db, 'exchange_rates'),
        where('base_currency', '==', baseCurrency),
        where('target_currency', '==', targetCurrency),
        where('effective_date', '>=', startDate.toISOString().split('T')[0]),
        orderBy('effective_date', 'asc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        effective_date: doc.data().effective_date instanceof Timestamp
          ? doc.data().effective_date.toDate()
          : new Date(doc.data().effective_date)
      }));
    } catch (error) {
      console.error('Erro ao buscar histórico de taxas:', error);
      return [];
    }
  },

  updateRate: async (rateId, updates, userId) => {
    try {
      await updateDoc(doc(db, 'exchange_rates', rateId), {
        ...updates,
        updated_at: serverTimestamp(),
        updated_by: userId
      });
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar taxa:', error);
      return { success: false, error: error.message };
    }
  },

  deactivateRate: async (rateId) => {
    try {
      await updateDoc(doc(db, 'exchange_rates', rateId), {
        is_active: false,
        deactivated_at: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Erro ao desativar taxa:', error);
      return { success: false, error: error.message };
    }
  }
};
