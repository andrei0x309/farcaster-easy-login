// @ts-nocheck

import buffer from 'buffer';

function getBytes(value: string | Uint8Array): Uint8Array {
    if (value instanceof Uint8Array) {
        return value;
    }

    if (typeof value === "string" && value.match(/^0x([0-9a-f][0-9a-f])*$/i)) {
        const result = new Uint8Array((value.length - 2) / 2);
        let offset = 2;
        for (let i = 0; i < result.length; i++) {
            result[i] = parseInt(value.substring(offset, offset + 2), 16);
            offset += 2;
        }
        return result;
    }
    throw new Error("invalid bytes");
}

function serialize(object: any) {
    if (typeof object === 'number' && isNaN(object)) {
        throw new Error('NaN is not allowed');
    }

    if (typeof object === 'number' && !isFinite(object)) {
        throw new Error('Infinity is not allowed');
    }

    if (object === null || typeof object !== 'object') {
        return JSON.stringify(object);
    }

    if (object.toJSON instanceof Function) {
        return serialize(object.toJSON());
    }

    if (Array.isArray(object)) {
        const values: any = object.reduce((t, cv, ci) => {
            const comma = ci === 0 ? '' : ',';
            const value = cv === undefined || typeof cv === 'symbol' ? null : cv;
            return `${t}${comma}${serialize(value)}`;
        }, '');
        return `[${values}]`;
    }

    const values: any = Object.keys(object).sort().reduce((t, cv) => {
        if (object[cv] === undefined || typeof object[cv] === 'symbol') {
            return t;
        }
        const comma = t.length === 0 ? '' : ',';
        return `${t}${comma}${serialize(cv)}:${serialize(object[cv])}`;
    }, '');
    return `{${values}}`;
}

function createFCMessage(data: any) {
    return { message: serialize(data) };
}

function generateNonce(): string {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateDeviceId(): string {
    if (typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const ethGetAddress = async () => {
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        return {
            success: true,
            data: accounts[0]
        };
    } catch (e) {
        return {
            success: false,
            error: e
        };
    }
};

async function ethSignMessage(address: string, data: string) {
    try {
        const sig = await window.ethereum.request({
            method: 'personal_sign',
            params: [data, address]
        });
        return {
            success: true,
            data: sig
        };
    } catch (e) {
        return {
            success: false,
            error: e
        };
    }
}

const NO_WALLET = 'NO_WALLET';
const SIG_DENIED = 'SIG_DENIED';
const NO_AUTH_TOKEN = 'NO_AUTH_TOKEN';
const AUTH_SUCCESS = 'AUTH_SUCCESS';

type T_IDDB_VALUE = {
    secret: string;
    expiresAt: number;
};

const EIP_191_PREFIX = "eip191:";
const FARCASTER_XYZ_API = 'https://farcaster.xyz/~api/v2';

const hasEthWallet = () => {
    return !!window?.ethereum?.request;
};

type T_RESULT_GEN_AUTH_TOKEN = {
    success: boolean;
    data: typeof SIG_DENIED | typeof NO_AUTH_TOKEN | typeof AUTH_SUCCESS | typeof NO_WALLET;
};

const generateApiToken = async (): Promise<T_RESULT_GEN_AUTH_TOKEN> => {
    try {
        const timestamp = Date.now();
        const expiresAt = timestamp + 86400000000;

        const authRequest = {
            method: "generateToken",
            params: {
                timestamp,
                expiresAt,
                handoff: "mobile_qr",
                nonce: generateNonce(),
            },
        };

        const msgToSign = createFCMessage(authRequest);

        const { success, data } = await ethGetAddress();
        if (!success) {
            return { success: false, data: NO_WALLET };
        }

        const address = data as string;
        const { success: sigSuccess, data: sig } = await ethSignMessage(address, msgToSign.message);

        if (!sigSuccess) {
            return { success: false, data: SIG_DENIED };
        }

        const sigBase64 = buffer.from(getBytes(sig)).toString('base64');
        const cusAuth = EIP_191_PREFIX + sigBase64;

        const req = await fetch(`${FARCASTER_XYZ_API}/onboarding-state`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "fc-device-id": generateDeviceId(),
                Authorization: `Bearer ${cusAuth}`,
            },
            body: JSON.stringify({ authRequest }),
        });

        if (req.ok) {
            const data = await req.json();
            const tokenObj = data?.result?.token;

            if (tokenObj?.secret) {
                await addFCAuthToken({
                    secret: tokenObj.secret,
                    expiresAt: tokenObj.expiresAt ?? expiresAt,
                });
                return { success: true, data: AUTH_SUCCESS };
            }
            return { success: false, data: NO_AUTH_TOKEN };
        }
        return { success: false, data: NO_AUTH_TOKEN };
    } catch (error) {
        console.error('Failed to generate api token', error);
        return { success: false, data: NO_AUTH_TOKEN };
    }
};

const addFCAuthToken = async (value: T_IDDB_VALUE): Promise<unknown> => {
    const dbName = 'localforage';
    const storeName = 'keyvaluepairs';
    const key = 'auth-token';
    const version = 2;
    let resolve = (a = false) => {};
    const result = new Promise((res) => {
        resolve = res;
    });

    try {
        const dbRequest = indexedDB.open(dbName, version);

        dbRequest.onupgradeneeded = (event: any) => {
            const db = event.target.result;
            db.createObjectStore(storeName);
        };

        dbRequest.onsuccess = () => {
            const db = dbRequest.result;
            const transaction = db.transaction(storeName, "readwrite");
            const store = transaction.objectStore(storeName);

            const request = store.put(value, key);

            request.onsuccess = (event: any) => {
                console.log("Successfully added data:", event.target.result);
                resolve?.();
            };

            request.onerror = (event: any) => {
                console.error("Error adding data:", event.target.error);
                resolve?.();
            };
        };

        dbRequest.onerror = (event: any) => {
            console.error("Error adding data:", event.target.error);
            resolve?.();
        };
    } catch (error) {
        console.error("Error accessing IndexedDB:", error);
        resolve?.();
    }
    return result;
};

window.addEventListener('message', async (event) => {
    if (event.source !== window) {
        return;
    }

    if (event.data.type && event.data.type === 'farcaster-login') {
        if (!hasEthWallet()) {
            window.postMessage({ type: NO_WALLET }, '*');
        } else {
            const result = await generateApiToken();
            window.postMessage({ type: result.data }, '*');
            if (result.success) {
                window.location.reload();
            }
        }
    }
});
