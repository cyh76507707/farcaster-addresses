'use client'

import { useState } from 'react'
import { Copy, Loader2 } from 'lucide-react'

export default function Home() {
  const [usernames, setUsernames] = useState('')
  const [addresses, setAddresses] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usernames.trim()) return

    setLoading(true)
    setError('')
    setAddresses('')

    try {
      const response = await fetch('/api/lookup-addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usernames: usernames.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch addresses')
      }

      setAddresses(data.addresses.join('\n'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    if (!addresses) return
    
    try {
      await navigator.clipboard.writeText(addresses)
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Farcaster Addresses
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Get primary wallet addresses for Farcaster usernames
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="usernames" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Farcaster Usernames
                </label>
                <textarea
                  id="usernames"
                  value={usernames}
                  onChange={(e) => setUsernames(e.target.value)}
                  placeholder="Enter Farcaster usernames (one per line)&#10;Example:&#10;dwr&#10;vitalik&#10;farcaster"
                  className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !usernames.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                    Looking up addresses...
                  </>
                ) : (
                  'Get Addresses'
                )}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            {addresses && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Primary Wallet Addresses
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center text-sm text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                </div>
                <textarea
                  value={addresses}
                  readOnly
                  className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-50 dark:bg-gray-700 dark:text-white font-mono text-sm"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 