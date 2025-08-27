import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { usernames } = await request.json()

    if (!usernames) {
      return NextResponse.json(
        { error: 'Usernames are required' },
        { status: 400 }
      )
    }

    // Split usernames by newlines and filter out empty lines
    const usernameList = usernames
      .split('\n')
      .map((username: string) => username.trim())
      .filter((username: string) => username.length > 0)

    if (usernameList.length === 0) {
      return NextResponse.json(
        { error: 'No valid usernames provided' },
        { status: 400 }
      )
    }

    // Get API key from environment variable
    const apiKey = process.env.NEYNAR_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Neynar API key not configured' },
        { status: 500 }
      )
    }

    const addresses: string[] = []

    // Try bulk endpoint first, fallback to individual lookups
    try {
      console.log('Attempting bulk lookup for usernames:', usernameList)
      
      // Use bulk endpoint for efficiency
      const usernamesParam = usernameList.join(',')
      const response = await fetch(
        `https://api.neynar.com/v2/farcaster/user/bulk-by-username?usernames=${encodeURIComponent(usernamesParam)}`,
        {
          headers: {
            'x-api-key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      )

      console.log('Bulk response status:', response.status)

      if (!response.ok) {
        console.log('Bulk request failed, falling back to individual lookups')
        throw new Error(`Bulk request failed: ${response.status}`)
      }

      const data = await response.json()
      console.log('Bulk response data:', JSON.stringify(data, null, 2))

      // Process each username in the order they were provided
      for (const username of usernameList) {
        const user = data.users?.find((u: any) => u.username === username)
        
        if (user && user.verified_addresses?.primary?.eth_address) {
          // Get the primary Ethereum wallet address
          const primaryAddress = user.verified_addresses.primary.eth_address
          addresses.push(primaryAddress)
        } else {
          addresses.push('')
        }
      }
    } catch (error) {
      console.error('Error in bulk lookup, falling back to individual lookups:', error)
      
      // Fallback to individual lookups
      for (const username of usernameList) {
        try {
          const response = await fetch(
            `https://api.neynar.com/v2/farcaster/user/by_username?username=${encodeURIComponent(username)}`,
            {
              headers: {
                'x-api-key': apiKey,
                'Content-Type': 'application/json',
              },
            }
          )

          if (!response.ok) {
            addresses.push('')
            continue
          }

          const data = await response.json()

          if (!data.user || !data.user.verified_addresses?.primary?.eth_address) {
            addresses.push('')
            continue
          }

          // Get the primary Ethereum wallet address
          const primaryAddress = data.user.verified_addresses.primary.eth_address || ''
          addresses.push(primaryAddress)
        } catch (error) {
          console.error(`Error looking up username ${username}:`, error)
          addresses.push('')
        }
      }
    }

    return NextResponse.json({ addresses })
  } catch (error) {
    console.error('Error in lookup-addresses API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 