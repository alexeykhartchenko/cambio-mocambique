import { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
    loadLatestRates();
  }, [loadLatestRates]);

  const addManualRate = async (baseCurrency, targetCurrency, rate) => {
    try {
      const result = await exchangeRateService.addManualRate(
        baseCurrency,
        targetCurrency,
        rate,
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

  const fetchAndUpdateFromAPI = async () => {
    try {
      setLoading(true);
      toast.loading('Buscando taxas da API...', { id: 'api-fetch' });

      const apiResult = await exchangeRateService.fetchFromAPI('USD');

      if (apiResult.success) {
        const currencies = ['MZN', 'ZAR', 'EUR', 'BRL', 'GBP'];
        let addedCount = 0;

        for (const currency of currencies) {
          if (apiResult.rates[currency]) {
            const result = await exchangeRateService.addAPIRate(
              'USD',
              currency,
              apiResult.rates[currency],
              apiResult.source
            );
            if (result.success) addedCount++;
          }
        }

        toast.success(`${addedCount} taxas atualizadas da API`, { id: 'api-fetch' });
        await loadLatestRates();
        return { success: true, count: addedCount };
      } else {
        const backupResult = await exchangeRateService.fetchFromBackupAPI('USD');
        if (backupResult.success) {
          toast.success('Usando API de backup', { id: 'api-fetch' });
          await loadLatestRates();
          return { success: true, count: 0 };
        } else {
          toast.error('Erro ao buscar taxas da API', { id: 'api-fetch' });
          return { success: false, error: 'Ambas APIs falharam' };
        }
      }
    } catch (error) {
      toast.error('Erro ao atualizar taxas', { id: 'api-fetch' });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const getRate = (baseCurrency, targetCurrency) => {
    return rates.find(
      r => r.base_currency === baseCurrency && r.target_currency === targetCurrency
    );
  };

  const convert = (amount, fromCurrency, toCurrency) => {
    if (fromCurrency === toCurrency) return amount;

    const rate = getRate(fromCurrency, toCurrency);
    if (rate) {
      return amount * rate.rate;
    }

    const reverseRate = getRate(toCurrency, fromCurrency);
    if (reverseRate) {
      return amount / reverseRate.rate;
    }

    return null;
  };

  const value = {
    rates,
    loading,
    lastUpdate,
    addManualRate,
    fetchAndUpdateFromAPI,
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
