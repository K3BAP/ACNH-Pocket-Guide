// expo-in-app-purchases has no web implementation and crashes on import,
// so on web purchases are simply unavailable.
export const IAPResponseCode = { OK: 0, USER_CANCELED: 1, ERROR: 2, DEFERRED: 3 };
export async function connectAsync() {}
export async function disconnectAsync() {}
export async function getProductsAsync() { return { responseCode: IAPResponseCode.ERROR, results: [] }; }
export async function getPurchaseHistoryAsync() { return { responseCode: IAPResponseCode.OK, results: [] }; }
export async function purchaseItemAsync() {}
export async function finishTransactionAsync() {}
export function setPurchaseListener() {}
