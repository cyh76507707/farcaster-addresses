import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { fids } = await request.json()

        if (!fids) {
            return NextResponse.json(
                { error: 'FIDs are required' },
                { status: 400 }
            )
        }

        // Split FIDs by newlines and filter out empty lines and non-numeric values
        const fidList = fids
            .split('\n')
            .map((fid: string) => fid.trim())
            .filter((fid: string) => fid.length > 0 && /^\d+$/.test(fid))

        if (fidList.length === 0) {
            return NextResponse.json(
                { error: 'No valid FIDs provided' },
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

        const profileLinks: string[] = []

        // Try bulk endpoint first, fallback to individual lookups
        try {
            console.log('Attempting bulk lookup for FIDs:', fidList)

            // Use bulk endpoint for efficiency
            const fidsParam = fidList.join(',')
            const response = await fetch(
                `https://api.neynar.com/v2/farcaster/user/bulk?fids=${encodeURIComponent(fidsParam)}`,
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
            // console.log('Bulk response data:', JSON.stringify(data, null, 2))

            // Process each FID in the order they were provided
            for (const fid of fidList) {
                // The bulk API returns users array. We need to find the user with the matching FID.
                // Neynar API v2 response structure for bulk users usually has `users` array.
                // fids are numbers in the response, so we compare accordingly.
                const user = data.users?.find((u: any) => u.fid === Number(fid))

                if (user && user.username) {
                    profileLinks.push(`https://warpcast.com/${user.username}`)
                } else {
                    profileLinks.push('')
                }
            }
        } catch (error) {
            console.error('Error in bulk lookup, falling back to individual lookups:', error)

            // Fallback to individual lookups
            // Note: Neynar might not have a simple "by_fid" endpoint that is vastly different, 
            // but usually bulk is safer. If bulk fails, we can try one by one or return error.
            // Actually v2/farcaster/user/bulk is the standard way. 
            // Individual lookup suggests v2/farcaster/user/bulk?fids=1 which is the same endpoint just one item.
            // So falling back to "individual" here effectively means calling the same endpoint one by one
            // which might help if one specific FID is causing issues (unlikely) or if param length is too long.

            for (const fid of fidList) {
                try {
                    const response = await fetch(
                        `https://api.neynar.com/v2/farcaster/user/bulk?fids=${encodeURIComponent(fid)}`,
                        {
                            headers: {
                                'x-api-key': apiKey,
                                'Content-Type': 'application/json',
                            },
                        }
                    )

                    if (!response.ok) {
                        profileLinks.push('')
                        continue
                    }

                    const data = await response.json()
                    const user = data.users?.[0]

                    if (user && user.username) {
                        profileLinks.push(`https://warpcast.com/${user.username}`)
                    } else {
                        profileLinks.push('')
                    }
                } catch (error) {
                    console.error(`Error looking up FID ${fid}:`, error)
                    profileLinks.push('')
                }
            }
        }

        return NextResponse.json({ profileLinks })
    } catch (error) {
        console.error('Error in lookup-profiles API:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
