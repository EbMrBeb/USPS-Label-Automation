// Order from Google Sheets
export interface Order {
    orderNumber: string;
    products: ProductLine[];
    recipientName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    trackingNumber?: string;
    status: string;
    sheetRow: number; // Row number in the sheet for updating
}

// Product line from order
export interface ProductLine {
    quantity: number;
    productName: string;
}

// Inventory item from Google Sheets
export interface InventoryItem {
    productName: string;
    quantity: number;
    sheetRow: number; // Row number in the sheet for updating
}

// USPS credentials
export interface USPSCredentials {
    username: string;
    password: string;
}

// Settings
export interface AppSettings {
    uspsCredentials?: USPSCredentials;
    googleSheetId: string;
    ordersTabName: string;
    inventoryTabName: string;
    showBrowser: boolean;
    autoDeductInventory: boolean;
}

// Product dimensions
export interface Dimensions {
    length: number;
    width: number;
    height: number;
}

// Result from USPS label creation
export interface LabelCreationResult {
    success: boolean;
    trackingNumber?: string;
    labelUrl?: string;
    error?: string;
    screenshotPath?: string;
    status?: 'COMPLETED' | '2FA_REQUIRED' | 'IN_PROGRESS';
}

export type AutomationStep =
    | 'IDLE'
    | 'INITIALIZING'
    | 'LAUNCHING_BROWSER'
    | 'LOGGING_IN'
    | 'WAITING_FOR_MANUAL_LOGIN'
    | 'HANDLING_2FA'
    | 'NAVIGATING_CNS'
    | 'FILLING_ADDRESS'
    | 'GETTING_RATES'
    | 'ADDING_TO_CART'
    | 'COMPLETED'
    | 'FAILED';

export interface AutomationStatusResponse {
    success?: boolean;
    orderId?: string;
    step: AutomationStep;
    details?: string;
    error?: string;
    timestamp?: number;
}

// Shipping request
export interface ShippingRequest {
    order: Order;
    weight: string; // In pounds/ounces
    dimensions: Dimensions;
    credentials?: USPSCredentials;
}
