# **App Name**: TipBits

## Core Features:

- Wallet Creation: Create a new embedded wallet using Turnkey Embedded Wallet SDK on login.
- Balance Display: Fetch and display the current sBTC balance of the user's wallet.
- Tip Sending: Send sBTC tips to other users via their wallet address using Turnkey SDK.
- Transaction History: Fetch and render the user's transaction history (sent and received tips).
- Tip Page Generation: Generate a unique tip page for each user where others can send them tips.
- Copy to Clipboard: Enable copying wallet addresses and tip links to the clipboard with a tooltip confirmation.

## Style Guidelines:

- Primary color: Bitcoin gold (#F7931A) for a warm and inviting feel, representing the value of Bitcoin.
- Background color: Very light gray (#FAFAFA) to provide a clean and modern backdrop that doesn't distract from the content.
- Accent color: Soft purple (#A399FF), an analogous color to the gold, creating a professional look, drawing from the Stacks theme but modified in brightness and saturation to ensure that it provides good contrast and remains an accent.
- Body and headline font: 'Poppins' (sans-serif) for a geometric, contemporary, precise feel, per the user's request. Note: currently only Google Fonts are supported.
- Use Lucide icons (Wallet, Send, Copy, Coins) for a consistent and recognizable visual language, per the user's request.
- Cards: Employ soft purple borders and subtle shadows to create depth and separation between content sections, maintaining a clean and organized layout.
- Incorporate subtle animations like a fade-in for wallet info, a glow animation on balance updates, and a confetti animation upon successful tip sending to enhance user experience.