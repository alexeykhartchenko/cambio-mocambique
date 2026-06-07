import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { exchangeRateService } from '../services/exchangeRateService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const ExchangeRateContext = createContext(null);

export const ExchangeRateProvider = ({ children }) => {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const { user } = useAuth();

  const loadLatestRates = useCallback(async () => {
    try {
      setLoading(true);
      const latestRates = await exchangeRateService.getLatestRates();
      setRates(latestRates);
      if (latestRates.length > 0) {
        setLastUpdate(latestRates[0].effective_date);
      }
    } catch (error) {
      console.error('Erro ao carregar taxas:', error);
      toast.error('Erro ao carregar taxas de câmbio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);

    const ratesQuery = query(
      collection(db, 'exchange_rates'),
      where('base_currency', '==', 'MZN'),
      where('is_active', '==', true)
    );

    const unsubscribe = onSnapshot(
      ratesQuery,
      (querySnapshot) => {
        const allRates = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            effective_date: data.effective_date instanceof Timestamp
              ? data.effective_date.toDate()
              : new Date(data.effective_date)
          };
        });

        allRates.sort((a, b) => b.effective_date - a.effective_date);

        const latestRates = [];
        const seen = new Set();

        for (const rate of allRates) {
          if (!seen.has(rate.target_currency)) {
            seen.add(rate.target_currency);
            latestRates.push(rate);
          }
        }

        setRates(latestRates);
        if (latestRates.length > 0) {
          setLastUpdate(latestRates[0].effective_date);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Erro ao sincronizar taxas:', error);
        toast.error('Erro ao sincronizar taxas de câmbio em tempo real');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addManualRate = async (baseCurrency, targetCurrency, buyRate, sellRate) => {
    try {
      const result = await exchangeRateService.addManualRate(
        baseCurrency,
        targetCurrency,
        buyRate,
        sellRate,
        user.uid
      );

      if (result.success) {
        toast.success('Taxa adicionada com sucesso');
        await loadLatestRates();
        return result;
      } else {
        toast.error('Erro ao adicionar taxa: ' + result.error);
        return result;
      }
    } catch (error) {
      toast.error('Erro ao adicionar taxa');
      return { success: false, error: error.message };
    }
  };

  const getRate = (baseCurrency, targetCurrency) => {
    return rates.find(
      r => r.base_currency === baseCurrency && r.target_currency === targetCurrency
    );
  };

  const convert = (amount, fromCurrency, toCurrency, type = 'buy') => {
    if (fromCurrency === toCurrency) return amount;

    const rate = getRate(fromCurrency, toCurrency);
    if (rate) {
      const rateValue = type === 'buy' ? rate.buy_rate : rate.sell_rate;
      return amount * rateValue;
    }

    const reverseRate = getRate(toCurrency, fromCurrency);
    if (reverseRate) {
      const rateValue = type === 'buy' ? reverseRate.sell_rate : reverseRate.buy_rate;
      return amount / rateValue;
    }

    return null;
  };

  const value = {
    rates,
    loading,
    lastUpdate,
    addManualRate,
    getRate,
    convert,
    reloadRates: loadLatestRates
  };

  return <ExchangeRateContext.Provider value={value}>{children}</ExchangeRateContext.Provider>;
};

export const useExchangeRates = () => {
  const context = useContext(ExchangeRateContext);
  if (!context) {
    throw new Error('useExchangeRates deve ser usado dentro de ExchangeRateProvider');
  }
  return context;
};
