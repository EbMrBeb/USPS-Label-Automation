# USPS Label Automation

Automated USPS Click-N-Ship label creation with Google Sheets integration for order management and inventory tracking.

## Features

✨ **Automated Label Creation** - Browser automation creates USPS labels via Click-N-Ship  
📊 **Google Sheets Integration** - Pull orders and manage inventory from your spreadsheet  
🔒 **Secure Credentials** - Encrypted local storage for USPS credentials  
💰 **Cost Optimization** - Automatically selects the cheapest shipping option  
📦 **Inventory Management** - Auto-deducts shipped items from inventory  
🎨 **Modern UI** - Beautiful glassmorphism design with dark mode  

## Quick Start

### 1. Install Dependencies

```bash
cd usps-label-automation
npm install
```

### 2. Configure Google Sheets

The application is pre-configured to use your Google Sheet:
- **Sheet ID**: `1gzGomiwgwdk924qa-bBUfUD0776e0qwGbCkVjXIOgFE`
- **Orders Tab**: "Orders"
- **Inventory Tab**: "Inventory"

Make sure the Google Sheet is publicly accessible or set up a service account with access.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Configure Settings

1. Click **Settings** in the top right
2. Enter your USPS Click-N-Ship credentials
3. Click **Save Credentials**

## Usage

### Creating a Shipping Label

1. **View Pending Orders** - The dashboard shows all orders without tracking numbers
2. **Click "Create Label"** on any order card
3. **Enter Package Weight** in pounds (e.g., "2.5")
4. **Wait for Automation** - Watch as the app:
   - Logs into USPS
   - Fills shipping information
   - Selects the cheapest option
   - Generates the label
   - Updates Google Sheets
   - Deducts from inventory
5. **Label Complete** - Order is marked with tracking number

## Project Structure

```
usps-label-automation/
├── app/
│   ├── api/
│   │   ├── sheets/
│   │   │   └── pending-orders/    # Fetch orders from Google Sheets
│   │   └── usps/
│   │       └── create-label/      # USPS automation endpoint
│   ├── settings/                   # Settings page
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Main dashboard
│   └── globals.css                 # Global styles
├── components/
│   ├── OrderList.tsx              # Orders grid
│   ├── OrderCard.tsx              # Individual order card
│   ├── WeightPrompt.tsx           # Weight input modal
│   └── ShippingProgress.tsx       # Progress tracker
├── lib/
│   ├── types.ts                   # TypeScript definitions
│   ├── googleSheets.ts            # Google Sheets API
│   ├── uspsAutomation.ts          # Puppeteer automation
│   └── credentialsStore.ts        # Encrypted storage
└── package.json
```

## Technology Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Puppeteer** - Browser automation
- **Google Sheets API** - Data integration
- **Crypto-JS** - Credentials encryption

## Google Sheets Format

### Orders Sheet
| Order Number | Product | Address | Tracking Number | Status |
|-------------|---------|---------|-----------------|--------|
| #6360 | 1 \| Product Name | Name<br>Street<br>City, ST ZIP | | Pending |

### Inventory Sheet
| Product | Quantity |
|---------|----------|
| Product Name | 10 |

## USPS Browser Automation

The app uses Puppeteer to automate the USPS Click-N-Ship website:
- **Visible by default** - You can watch the automation process
- **Smart selectors** - Adapts to website changes
- **Error screenshots** - Captures errors for debugging
- **Cheapest option** - Compares prices and selects the best deal

## Security

- **Credentials Encryption** - AES-256 encryption with browser fingerprinting
- **Local Storage Only** - No credentials sent to external servers
- **HTTPS Required** - Use HTTPS in production

## Troubleshooting

### Orders Not Loading
- Check that the Google Sheet is publicly accessible
- Verify the Sheet ID in `lib/googleSheets.ts`
- Ensure the "Orders" and "Inventory" tabs exist

### USPS Automation Fails
- Verify your USPS credentials in Settings
- Check that the USPS website structure hasn't changed
- Review error screenshots in the project root

### Browser Not Launching
- Ensure Chrome/Chromium is installed
- Check Puppeteer installation: `npm install puppeteer`

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Notes

⚠️ **USPS Website Changes** - The automation relies on USPS Click-N-Ship's website structure. If USPS updates their site, the selectors in `lib/uspsAutomation.ts` may need adjustment.

⚠️ **Google Authentication** - Currently configured for publicly accessible sheets. For production, implement proper Google OAuth or service account authentication.

⚠️ **Product Matching** - Inventory updates use fuzzy matching. Ensure product names are consistent between Orders and Inventory sheets.

## Future Enhancements

- [ ] Google OAuth implementation
- [ ] Batch label creation
- [ ] Label printing integration
- [ ] Email notifications
- [ ] Shipping history tracking
- [ ] Export functionality

## License

MIT

---

Built with ❤️ for streamlined shipping workflows
