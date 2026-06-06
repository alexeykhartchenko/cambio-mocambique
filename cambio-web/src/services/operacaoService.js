import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';

const sortByDateDesc = (a, b) => {
  const dateA = a.created_at instanceof Date ? a.created_at.getTime() : 0;
  const dateB = b.created_at instanceof Date ? b.created_at.getTime() : 0;
  return dateB - dateA;
};

const mapDoc = (doc) => {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    created_at: data.created_at instanceof Timestamp
      ? data.created_at.toDate()
      : data.created_at instanceof Date
        ? data.created_at
        : new Date(data.created_at || 0)
  };
};

export const operacaoService = {
  create: async ({ operationType, baseCurrency, targetCurrency, amount, rateUsed, totalAmount, clientName, clientDocument, notes, userId, userName }) => {
    try {
      const data = {
        operation_type: operationType,
        base_currency: baseCurrency,
        target_currency: targetCurrency,
        amount: parseFloat(amount),
        rate_used: parseFloat(rateUsed),
        total_amount: parseFloat(totalAmount),
        client_name: clientName || '',
        client_document: clientDocument || '',
        notes: notes || '',
        operator_id: userId,
        operator_name: userName || '',
        status: 'completed',
        created_at: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'exchange_operations'), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Erro ao registar operação:', error);
      return { success: false, error: error.message };
    }
  },

  getAll: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'exchange_operations'));
      return snapshot.docs.map(mapDoc).sort(sortByDateDesc);
    } catch (error) {
      console.error('Erro ao buscar operações:', error);
      return [];
    }
  },

  getByOperator: async (userId) => {
    try {
      const q = query(
        collection(db, 'exchange_operations'),
        where('operator_id', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(mapDoc).sort(sortByDateDesc);
    } catch (error) {
      console.error('Erro ao buscar operações do operador:', error);
      return [];
    }
  }
};
