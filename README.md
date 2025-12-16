# Farcaster Addresses

A simple tool to get primary wallet addresses for Farcaster usernames using the Neynar API.

## Features

- Input multiple Farcaster usernames (one per line)
- Get primary wallet addresses for each username
- Copy results to clipboard with one click
- Clean, modern UI with dark mode support

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory and add your Neynar API key:
```
NEYNAR_API_KEY=your_api_key_here
```

You can get a free API key from [Neynar](https://neynar.com/).

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Enter Farcaster usernames in the input field (one per line)
2. Click "Get Addresses" to fetch the primary wallet addresses
3. Use the "Copy" button to copy the results to your clipboard

## Security Notes

⚠️ **Important**: Never commit your actual API key to version control. The `.env.local` file is automatically ignored by Git to prevent accidental exposure of sensitive information.

## API

The tool uses the Neynar API endpoint `/v2/farcaster/user/by_username` to fetch user information and extract the primary wallet address from the verified addresses.

## Technologies

- Next.js 14
- TypeScript
- Tailwind CSS
- Lucide React (for icons)
