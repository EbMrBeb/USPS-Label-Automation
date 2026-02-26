import type { Order, InventoryItem, ProductLine } from './types';

const SHEET_ID = '1gzGomiwgwdk924qa-bBUfUD0776e0qwGbCkVjXIOgFE';

// Parse CSV data
// Parse address from the Address column
// Format:
// Name
// Street Address
// [Optional: Apt/Suite]
// ZIP City, State
// United States
function parseAddress(addressText: string): {
    recipientName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
} {
    const lines = addressText.split('\n').map(l => l.trim()).filter(l => l);

    if (lines.length < 3) {
        throw new Error('Invalid address format');
    }

    // Remove "United States" if present (usually last line)
    const filteredLines = lines.filter(line => line !== 'United States');

    // First line is recipient name
    const recipientName = filteredLines[0];

    // Find the line with city, state, ZIP - format: "ZIP City, State" or "City, State ZIP"
    let cityStateZipLine = '';
    let cityStateZipIndex = -1;

    for (let i = filteredLines.length - 1; i >= 0; i--) {
        const line = filteredLines[i];
        // Try format: "ZIP City, State" (e.g., "77005 Houston, TX")
        const match1 = line.match(/^(\d{5}(-\d{4})?)\s+(.+),\s*([A-Z]{2})$/);
        // Try format: "City, State ZIP" (e.g., "Houston, TX 77005")
        const match2 = line.match(/^(.+),\s*([A-Z]{2})\s+(\d{5}(-\d{4})?)$/);

        if (match1 || match2) {
            cityStateZipLine = line;
            cityStateZipIndex = i;
            break;
        }
    }

    if (!cityStateZipLine) {
        throw new Error('Invalid city/state/ZIP format');
    }

    // Parse city, state, ZIP
    let city, state, zipCode;
    const match1 = cityStateZipLine.match(/^(\d{5}(-\d{4})?)\s+(.+),\s*([A-Z]{2})$/);
    const match2 = cityStateZipLine.match(/^(.+),\s*([A-Z]{2})\s+(\d{5}(-\d{4})?)$/);

    if (match1) {
        zipCode = match1[1];
        city = match1[3].trim();
        state = match1[4];
    } else if (match2) {
        city = match2[1].trim();
        state = match2[2];
        zipCode = match2[3];
    } else {
        throw new Error('Invalid city/state/ZIP format');
    }

    // Middle lines are address (between name and city/state/zip)
    const addressLines = filteredLines.slice(1, cityStateZipIndex);
    const addressLine1 = addressLines[0] || '';
    const addressLine2 = addressLines.length > 1 ? addressLines.slice(1).join(' ') : undefined;

    return { recipientName, addressLine1, addressLine2, city, state, zipCode };
}

// Parse product lines
// Supports formats:
// - "1.) Product Name (weight)" 
// - "1 | Product Name"
function parseProducts(productText: string): ProductLine[] {
    if (!productText) return [];

    const lines = productText.split('\n').map(l => l.trim()).filter(l => l);
    const products: ProductLine[] = [];

    for (const line of lines) {
        // Format 1: "1.) Product Name (weight)" or "1.) Product Name"
        let match = line.match(/^(\d+)\.\)\s*(.+)$/);
        if (match) {
            const quantity = parseInt(match[1]);
            let productName = match[2].trim();
            // Remove weight info in parentheses at the end (e.g., "(76g)")
            productName = productName.replace(/\s*\([0-9]+g\)\s*$/, '').trim();
            // Remove trailing comma
            productName = productName.replace(/,\s*$/, '').trim();
            products.push({ quantity, productName });
            continue;
        }

        // Format 2: "quantity | product name"
        match = line.match(/^(\d+)\s*\|\s*(.+)$/);
        if (match) {
            const quantity = parseInt(match[1]);
            const productName = match[2].trim();
            products.push({ quantity, productName });
        }
    }

    return products;
}

// Fetch sheet data from public Google Sheets (using JSON output for reliability)
export async function fetchSheetData(sheetName: string): Promise<{ rows: string[][], text: string }> {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch sheet: ${response.statusText}`);
        }

        const text = await response.text();

        // Remove the JSONP wrapper: /*O_o*/ google.visualization.Query.setResponse({...});
        const jsonMatch = text.match(/google\.visualization\.Query\.setResponse\((.*)\);/);

        if (!jsonMatch || !jsonMatch[1]) {
            throw new Error('Failed to parse Google Sheets JSON response');
        }

        const data = JSON.parse(jsonMatch[1]);

        if (!data.table || !data.table.rows) {
            return { rows: [], text };
        }

        // Map rows to string[][]
        const rows: string[][] = data.table.rows.map((row: any) => {
            if (!row || !row.c) return [];
            return row.c.map((cell: any) => {
                if (!cell) return '';
                // cell.v is the value, cell.f is the formatted value. Prefer v converted to string, or f if v is missing.
                return cell.v !== null && cell.v !== undefined ? String(cell.v) : '';
            });
        });

        return { rows, text };
    } catch (error) {
        console.error(`Error fetching sheet ${sheetName}:`, error);
        throw new Error(`Failed to fetch ${sheetName} sheet. Make sure the Google Sheet is set to "Anyone with the link can view".`);
    }
}

// Get pending orders (Status = "Open")
export async function getPendingOrders(): Promise<Order[]> {
    try {
        const { rows } = await fetchSheetData('Orders');
        const orders: Order[] = [];

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const orderNumber = row[0];
            const productText = row[1];
            const addressText = row[2];
            const trackingNumber = row[3];
            const status = row[4];

            // Only include orders with status "Open"
            if (status && status.toLowerCase() === 'open' && orderNumber) {
                try {
                    const products = parseProducts(productText);
                    const addressInfo = parseAddress(addressText);

                    orders.push({
                        orderNumber,
                        products,
                        ...addressInfo,
                        trackingNumber,
                        status,
                        sheetRow: i + 2, // +2 because we start at row 2 (after header)
                    });
                } catch (error) {
                    console.error(`Failed to parse order ${orderNumber}:`, error);
                }
            }
        }

        return orders;
    } catch (error) {
        console.error('Error fetching pending orders:', error);
        throw error;
    }
}

// Get completed orders (Status = "Completed")
export async function getCompletedOrders(): Promise<Order[]> {
    try {
        const { rows } = await fetchSheetData('Orders');
        const orders: Order[] = [];

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const orderNumber = row[0];
            const productText = row[1];
            const addressText = row[2];
            const trackingNumber = row[3];
            const status = row[4];

            // Only include orders with status "Completed"
            if (status && status.toLowerCase() === 'completed' && orderNumber) {
                try {
                    const products = parseProducts(productText);
                    const addressInfo = parseAddress(addressText);

                    orders.push({
                        orderNumber,
                        products,
                        ...addressInfo,
                        trackingNumber,
                        status,
                        sheetRow: i + 2,
                    });
                } catch (error) {
                    console.error(`Failed to parse order ${orderNumber}:`, error);
                }
            }
        }

        return orders;
    } catch (error) {
        console.error('Error fetching completed orders:', error);
        throw error;
    }
}

// Note: The following functions (updateTrackingNumber, getInventory, updateInventory)
// cannot work with the public CSV approach as it's read-only.
// These would need to use the Google Sheets API with proper authentication.
// For now, they will throw errors indicating this limitation.

export async function updateTrackingNumber(
    orderNumber: string,
    trackingNumber: string,
    sheetRow: number
): Promise<void> {
    throw new Error('Updating Google Sheets requires API authentication. Please set up a service account or use Google Sheets API with credentials.');
}

export async function getInventory(): Promise<InventoryItem[]> {
    try {
        const { rows } = await fetchSheetData('Inventory');
        const inventory: InventoryItem[] = [];

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const productName = row[0];
            const quantity = parseInt(row[1]) || 0;

            if (productName) {
                inventory.push({
                    productName,
                    quantity,
                    sheetRow: i + 2,
                });
            }
        }

        return inventory;
    } catch (error) {
        console.error('Error fetching inventory:', error);
        throw error;
    }
}

export async function updateInventory(products: ProductLine[]): Promise<void> {
    throw new Error('Updating Google Sheets requires API authentication. Please set up a service account or use Google Sheets API with credentials.');
}

