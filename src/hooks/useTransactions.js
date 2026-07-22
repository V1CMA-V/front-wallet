// react custom hook file

import { useCallback, useState } from 'react'
import Toast from 'react-native-toast-message'
import { API_URL } from '../constants/api'

// const API_URL = "https://wallet-api-cxqp.onrender.com/api";
// const API_URL = "http://localhost:5001/api";

export const useTransactions = (userId) => {
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  // useCallback is used for performance reasons, it will memoize the function
  const fetchTransactions = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/transactions/${userId}`)
      const data = await response.json()
      setTransactions(data)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    }
  }, [userId])

  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/transactions/summary/${userId}`)
      const data = await response.json()
      setSummary(data)
    } catch (error) {
      console.error('Error fetching summary:', error)
    }
  }, [userId])

  const loadData = useCallback(async () => {
    if (!userId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      // can be run in parallel
      await Promise.all([fetchTransactions(), fetchSummary()])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [fetchTransactions, fetchSummary, userId])

  const deleteTransaction = async (id) => {
    try {
      const response = await fetch(`${API_URL}/transactions/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete transaction')

      // Refresh data after deletion
      loadData()
      Toast.show({
        type: 'success',
        text1: 'Transacción eliminada',
        text2: 'El movimiento se borró correctamente.',
      })
    } catch (error) {
      console.error('Error deleting transaction:', error)
      Toast.show({
        type: 'error',
        text1: 'No se pudo eliminar',
        text2: error.message,
      })
    }
  }

  return { transactions, summary, isLoading, loadData, deleteTransaction }
}
