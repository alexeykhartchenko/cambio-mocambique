import { collection, addDoc, query, where, orderBy, limit, getDocs, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './firebaseConfig';

export const auditService = {
  logAction: async (action, entityType, entityId, userId, changes = null, ipAddress = null) => {
    try {
      await addDoc(collection(db, 'audit_logs'), {
        action,
        entity_type: entityType,
        entity_id: entityId,
        user_id: userId,
        changes: changes || {},
        timestamp: serverTimestamp(),
        ip_address: ipAddress || 'unknown'
      });
      return { success: true };
    } catch (error) {
      console.error('Erro ao registrar log de auditoria:', error);
      return { success: false, error: error.message };
    }
  },

  getAuditLogs: async (filters = {}, limitCount = 100) => {
    try {
      let q = query(collection(db, 'audit_logs'));

      if (filters.userId) {
        q = query(q, where('user_id', '==', filters.userId));
      }
      if (filters.action) {
        q = query(q, where('action', '==', filters.action));
      }
      if (filters.entityType) {
        q = query(q, where('entity_type', '==', filters.entityType));
      }

      q = query(q, orderBy('timestamp', 'desc'), limit(limitCount));

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp instanceof Timestamp
          ? doc.data().timestamp.toDate()
          : new Date(doc.data().timestamp)
      }));
    } catch (error) {
      console.error('Erro ao buscar logs de auditoria:', error);
      return [];
    }
  },

  getRecentLogs: async (hours = 24) => {
    try {
      const startDate = new Date();
      startDate.setHours(startDate.getHours() - hours);

      const q = query(
        collection(db, 'audit_logs'),
        where('timestamp', '>=', startDate),
        orderBy('timestamp', 'desc'),
        limit(50)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp instanceof Timestamp
          ? doc.data().timestamp.toDate()
          : new Date(doc.data().timestamp)
      }));
    } catch (error) {
      console.error('Erro ao buscar logs recentes:', error);
      return [];
    }
  }
};
