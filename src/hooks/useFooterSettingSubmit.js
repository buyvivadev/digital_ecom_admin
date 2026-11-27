import { useEffect, useState } from 'react'
import axios from 'axios'

const API = '/api/settings/store/customization'

export const useFooterSetting = () => {
  const [loading, setLoading] = useState(false)
  const [footer, setFooter] = useState({})
  const [error, setError] = useState(null)

  // GET footer
  const fetchFooter = async () => {
    try {
      setLoading(true)
      const res = await axios.get(API)
      setFooter(res.data?.footer || {})
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // UPDATE footer
  const updateFooter = async (data) => {
    try {
      setLoading(true)

      const res = await axios.put(API, {
        setting: {
          footer: data,
        },
      })

      setFooter(res.data?.data?.setting?.footer || data)

      return res.data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFooter()
  }, [])

  return {
    footer,
    setFooter,
    loading,
    error,
    fetchFooter,
    updateFooter,
  }
}
