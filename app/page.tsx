'use client'

import { useState } from 'react'
import { Copy, Loader2 } from 'lucide-react'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'address' | 'profile'>('address')

  // Address Lookup State
  const [usernames, setUsernames] = useState('')
  const [addresses, setAddresses] = useState('')
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressError, setAddressError] = useState('')

  // Profile Lookup State
  const [fids, setFids] = useState('')
  const [profileLinks, setProfileLinks] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usernames.trim()) return

    setAddressLoading(true)
    setAddressError('')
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
      setAddressError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setAddressLoading(false)
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fids.trim()) return

    setProfileLoading(true)
    setProfileError('')
    setProfileLinks('')

    try {
      const response = await fetch('/api/lookup-profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fids: fids.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch profile links')
      }

      setProfileLinks(data.profileLinks.join('\n'))
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setProfileLoading(false)
    }
  }

  const copyValuesToClipboard = async (text: string) => {
    if (!text) return

    try {
      await navigator.clipboard.writeText(text)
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
              Farcaster Tools
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Useful utilities for Farcaster
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700">
              <button
                className={`flex-1 py-4 px-6 text-sm font-medium text-center transition-colors duration-200 ${activeTab === 'address'
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50 dark:bg-gray-700/50 dark:text-purple-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                onClick={() => setActiveTab('address')}
              >
                Start Address From Usernames
              </button>
              <button
                className={`flex-1 py-4 px-6 text-sm font-medium text-center transition-colors duration-200 ${activeTab === 'profile'
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50 dark:bg-gray-700/50 dark:text-purple-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                onClick={() => setActiveTab('profile')}
              >
                Farcaster Profile From FIDs
              </button>
            </div>

            <div className="p-6">
              {activeTab === 'address' ? (
                /* Address Lookup Form */
                <>
                  <div className="mb-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      Get primary wallet addresses for Farcaster usernames
                    </p>
                    <form onSubmit={handleAddressSubmit} className="space-y-4">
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
                          disabled={addressLoading}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={addressLoading || !usernames.trim()}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center"
                      >
                        {addressLoading ? (
                          <>
                            <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                            Looking up addresses...
                          </>
                        ) : (
                          'Get Addresses'
                        )}
                      </button>
                    </form>

                    {addressError && (
                      <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                        <p className="text-red-600 dark:text-red-400 text-sm">{addressError}</p>
                      </div>
                    )}

                    {addresses && (
                      <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Primary Wallet Addresses
                          </label>
                          <button
                            onClick={() => copyValuesToClipboard(addresses)}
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
                </>
              ) : (
                /* Profile Link Lookup Form */
                <>
                  <div className="mb-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                      Get Farcaster profile links for Farcaster IDs (FIDs)
                    </p>
                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="fids" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Farcaster IDs (FIDs)
                        </label>
                        <textarea
                          id="fids"
                          value={fids}
                          onChange={(e) => setFids(e.target.value)}
                          placeholder="Enter Farcaster IDs (one per line)&#10;Example:&#10;3&#10;5650&#10;123456"
                          className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                          disabled={profileLoading}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={profileLoading || !fids.trim()}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center"
                      >
                        {profileLoading ? (
                          <>
                            <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                            Looking up profiles...
                          </>
                        ) : (
                          'Get Profile Links'
                        )}
                      </button>
                    </form>

                    {profileError && (
                      <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                        <p className="text-red-600 dark:text-red-400 text-sm">{profileError}</p>
                      </div>
                    )}

                    {profileLinks && (
                      <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Farcaster Profile Links
                          </label>
                          <button
                            onClick={() => copyValuesToClipboard(profileLinks)}
                            className="flex items-center text-sm text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors"
                          >
                            <Copy className="h-4 w-4 mr-1" />
                            Copy
                          </button>
                        </div>
                        <textarea
                          value={profileLinks}
                          readOnly
                          className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-50 dark:bg-gray-700 dark:text-white font-mono text-sm"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
