import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { RateSource } from '../types/enums';

export const formatCurrency = (value) => {
  if (!value) return '';
  const numValue = typeof value === 'string' ? parseFloat(value.replace(',', '.')) : value;
  if (isNaN(numValue)) return '';
  return numValue.toFixed(2).replace('.', ',');
};

export const parseCurrency = (value) => {
  if (!value) return 0;
  const numValue = typeof value === 'string' ? parseFloat(value.replace(',', '.')) : value;
  return isNaN(numValue) ? 0 : numValue;
};

export const CURRENCIES = [
  { code: 'USD', name: 'Dólar Americano', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'Libra Esterlina', flag: '🇬🇧' },
  { code: 'ZAR', name: 'Rand Sul-Africano', flag: '🇿🇦' },
  { code: 'BRL', name: 'Real Brasileiro', flag: '🇧🇷' },
  { code: 'AOA', name: 'Kwanza Angolano', flag: '🇦🇴' },
  { code: 'ZMW', name: 'Kwacha Zambiano', flag: '🇿🇲' },
  { code: 'TZS', name: 'Shilling Tanzaniano', flag: '🇹🇿' },
  { code: 'MWK', name: 'Kwacha Malawiano', flag: '🇲🇼' },
  { code: 'NAD', name: 'Dólar Namibiano', flag: '🇳🇦' },
  { code: 'BWP', name: 'Pula de Botswana', flag: '🇧🇼' },
  { code: 'CNY', name: 'Yuan Chinês', flag: '🇨🇳' },
  { code: 'JPY', name: 'Iene Japonês', flag: '🇯🇵' },
  { code: 'CHF', name: 'Franco Suíço', flag: '🇨🇭' },
  { code: 'CAD', name: 'Dólar Canadense', flag: '🇨🇦' },
  { code: 'AUD', name: 'Dólar Australiano', flag: '🇦🇺' },
  { code: 'INR', name: 'Rupia Indiana', flag: '🇮🇳' },
  { code: 'RUB', name: 'Rublo Russo', flag: '🇷🇺' },
  { code: 'TRY', name: 'Lira Turca', flag: '🇹🇷' },
  { code: 'AED', name: 'Dirham dos Emirados', flag: '🇦🇪' },
  { code: 'SAR', name: 'Rial Saudita', flag: '🇸🇦' },
  { code: 'QAR', name: 'Rial Catariano', flag: '🇶🇦' },
  { code: 'KWD', name: 'Dinar Kuwaitiano', flag: '🇰🇼' },
  { code: 'EGP', name: 'Libra Egípcia', flag: '🇪🇬' },
  { code: 'NGN', name: 'Naira Nigeriana', flag: '🇳🇬' },
  { code: 'GHS', name: 'Cedi Ganês', flag: '🇬🇭' },
  { code: 'KES', name: 'Shilling Queniano', flag: '🇰🇪' },
  { code: 'UGX', name: 'Shilling Ugandense', flag: '🇺🇬' },
  { code: 'MZN', name: 'Metical Moçambicano', flag: '🇲🇿' },
  { code: 'SZL', name: 'Lilangeni Suazi', flag: '🇸🇿' },
  { code: 'LSL', name: 'Loti do Lesoto', flag: '🇱🇸' },
  { code: 'ZWL', name: 'Dólar do Zimbábue', flag: '🇿🇼' },
  { code: 'MGA', name: 'Ariary Malgaxe', flag: '🇲🇬' },
  { code: 'MUR', name: 'Rupia Mauriciana', flag: '🇲🇺' },
  { code: 'SCR', name: 'Rupia de Seicheles', flag: '🇸🇨' },
  { code: 'XAF', name: 'Franco CFA (África Central)', flag: '🌍' },
  { code: 'XOF', name: 'Franco CFA (África Ocidental)', flag: '🌍' }
];

export const exchangeRateService = {
  addManualRate: async (baseCurrency, targetCurrency, buyRate, sellRate, userId) => {
    try {
      const existingRates = await exchangeRateService.getRatesByPair(baseCurrency, targetCurrency);
      
      for (const rate of existingRates) {
        await exchangeRateService.deactivateRate(rate.id);
      }

      const rateData = {
        base_currency: baseCurrency,
        target_currency: targetCurrency,
        buy_rate: parseFloat(buyRate),
        sell_rate: parseFloat(sellRate),
        source: RateSource.MANUAL,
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

  getRatesByPair: async (baseCurrency, targetCurrency) => {
    try {
      const q = query(
        collection(db, 'exchange_rates'),
        where('base_currency', '==', baseCurrency),
        where('target_currency', '==', targetCurrency),
        where('is_active', '==', true)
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
      console.error('Erro ao buscar taxas por par:', error);
      return [];
    }
  },

  getLatestRates: async (baseCurrency = 'MZN') => {
    try {
      const q = query(
        collection(db, 'exchange_rates'),
        where('base_currency', '==', baseCurrency),
        where('is_active', '==', true)
      );

      const querySnapshot = await getDocs(q);
      const ratesMap = new Map();
      const allRates = [];

      querySnapshot.forEach(doc => {
        const data = doc.data();
        allRates.push({
          id: doc.id,
          ...data,
          effective_date: data.effective_date instanceof Timestamp
            ? data.effective_date.toDate()
            : new Date(data.effective_date)
        });
      });

      allRates.sort((a, b) => b.effective_date - a.effective_date);

      for (const rate of allRates) {
        if (!ratesMap.has(rate.target_currency)) {
          ratesMap.set(rate.target_currency, rate);
        }
      }

      return Array.from(ratesMap.values());
    } catch (error) {
      console.error('Erro ao buscar taxas mais recentes:', error);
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
