// Type definitions for vietqr 1.2.0 (written against the JavaScript source in index.js and lib/).

/** One record of the bank list: `lib/banks.json`, a snapshot of https://api.vietqr.io/v2/banks. */
export interface Bank {
    id: number;
    /** Full Vietnamese name, e.g. "Ngân hàng TMCP Công thương Việt Nam". */
    name: string;
    /** Bank code, e.g. "ICB". */
    code: string;
    /** 6-digit BIN (acquirer id) used in the VietQR payload, e.g. "970415". */
    bin: string;
    /** Short name, e.g. "VietinBank". */
    shortName: string;
    /** Logo URL on cdn.vietqr.io. */
    logo: string;
    transferSupported: number;
    lookupSupported: number | null;
    short_name: string;
    support: number | null;
    isTransfer: number;
    swift_code: string | null;
    /** Returned by the live API (`getBanks()`), not in the shipped snapshot. */
    logoSvg?: string;
    /** Returned by the live API (`getBanks()`), not in the shipped snapshot. */
    roundLogo?: string | null;
    /** Returned by the live API (`getBanks()`), not in the shipped snapshot. */
    roundLogoSvg?: string | null;
}

/** Bank list shipped with the package (static, no network request). */
export const BANKS: Bank[];

/**
 * Finds a bank of `BANKS` by BIN, code or short name. Case, spaces, `-` and `_` are ignored
 * ("970415", "ICB", "vietinbank" all match). Returns `undefined` when nothing matches.
 */
export function findBank(id: string | number | null | undefined): Bank | undefined;

export interface QRTextInput {
    /** 6-digit BIN of the bank. */
    acqId: string;
    /** A string, not a number: a number would drop leading zeros ("0011..." becomes "11..."). */
    accountNo: string;
    /** Digits only. Empty / omitted: a QR without an amount. */
    amount?: string | number;
    /** Transfer description. */
    addInfo?: string;
}

/**
 * Builds the EMVCo / NAPAS 247 payload string (CRC included). Inputs are not validated or cleaned:
 * pass a 6-digit `acqId`, and keep every value ASCII and shorter than 100 characters
 * (`generateQR()` does that cleaning).
 */
export function genQRText(input: QRTextInput): string;

/**
 * Image format of `qrDataURL`. Case-insensitive, a leading dot is accepted ('.jpg'). Any other value
 * gives a PNG; 'jpg' falls back to PNG where JPEG cannot be encoded (browser without <canvas>).
 */
export type QRMedia = 'png' | 'jpg' | 'jpeg' | 'svg' | '.png' | '.jpg' | '.jpeg' | '.svg';

/** Root themes listed in the Quick Link docs. Only 'qr_only' (and 'text') are drawn offline. */
export type QRTemplate = 'compact2' | 'compact' | 'qr_only' | 'print' | 'loax';

export interface GenerateQRInput {
    /** Letters and digits, 3 to 25 characters. */
    accountNo: string | number;
    /**
     * Required by the API rules and validated (5 to 50 letters or spaces after removing tones, digits and
     * special characters), although it is not written into the QR code.
     */
    accountName: string;
    /** 6-digit BIN, or a bank code / short name known to `findBank()` (e.g. "ICB"). */
    acqId: string | number;
    /** Tones and special characters are removed. */
    addInfo?: string;
    /** Digits only, at most 13. 0 / empty: a QR without an amount. */
    amount?: string | number;
    /** 'text': payload only (`qrDataURL` is null). Other templates than 'qr_only' give a plain QR. Default 'qr_only'. */
    template?: QRTemplate | 'text' | (string & {});
    /** Same as `template` (old name), used when `template` is not given. */
    format?: QRTemplate | 'text' | (string & {});
    /** Default 'png'. */
    media?: QRMedia | (string & {});
}

export interface GenerateQRData {
    /** BIN actually used (a bank code given as `acqId` is resolved to its BIN). */
    acqId: string;
    /** Cleaned account name (upper case, no tones, digits or special characters). */
    accountName: string;
    /** EMVCo payload, as built by `genQRText()`. */
    qrCode: string;
    /** `data:image/...;base64,...` of a plain QR code; null when `template` is 'text'. */
    qrDataURL: string | null;
}

export interface GenerateQRSuccess {
    code: '00';
    desc: string;
    data: GenerateQRData;
}

/**
 * Validation error, same codes and messages as api.vietqr.io:
 * '01' empty body, '11' / '12' / '13' missing accountNo / acqId / accountName,
 * '21' / '22' / '23' / '24' invalid accountNo / acqId / accountName / amount.
 */
export interface GenerateQRFailure {
    code: '01' | '11' | '12' | '13' | '21' | '22' | '23' | '24';
    desc: string;
    data?: undefined;
}

export type GenerateQRResult = GenerateQRSuccess | GenerateQRFailure;

/** Offline replacement for POST https://api.vietqr.io/v2/generate: validates, cleans and draws the QR. */
export function generateQR(body: GenerateQRInput): Promise<GenerateQRResult>;

/** Shape of the axios response returned by earlier versions, kept so `res.data.data.qrDataURL` keeps working. */
export interface LegacyResponse<T> {
    data: T;
    status: 200;
    statusText: 'OK';
    headers: Record<string, never>;
    config: Record<string, never>;
}

export interface VietQROptions {
    /** No longer needed; accepted and ignored (one-time warning). */
    clientID?: string;
    /** No longer needed; accepted and ignored (one-time warning). */
    apiKey?: string;
}

export interface QRCodeOptions {
    /** BIN, bank code or short name. */
    bank?: string | number;
    accountName?: string;
    accountNumber?: string | number;
    amount?: string | number;
    memo?: string;
    media?: QRMedia | (string & {});
}

export interface Template {
    name: string;
    template: QRTemplate;
    /** Image size in pixels, e.g. "540x640". */
    size: string;
    /** Quick Link of a demo image. */
    demo: string;
}

export interface QuickLinkOptions {
    bank?: string | number;
    accountName?: string;
    accountNumber?: string | number;
    amount?: string | number;
    memo?: string;
    /** Default 'qr_only'. */
    template?: QRTemplate | (string & {});
    /** '.jpg' or '.svg'; anything else gives '.png'. */
    media?: '' | '.png' | '.jpg' | '.svg' | (string & {});
}

export class VietQR {
    constructor(options?: VietQROptions);

    clientID: string;
    apiKey: string;
    /** 'https://api.vietqr.io' */
    apiUrl: string;

    /** Kept for the old API; keys are never required, always true. */
    checkKey(): boolean;

    /** Kept for the old API; does nothing. */
    sendMessage(...args: unknown[]): void;

    /** Offline: the Quick Link root themes, in the old /v2/template response shape. */
    getTemplate(): Promise<{ code: '00'; desc: string; data: Template[] }>;

    /**
     * Live list from https://api.vietqr.io/v2/banks; when it cannot be reached within 2 s (or answers
     * with an error) the list shipped with the package (`BANKS`) is returned in the same shape.
     */
    getBanks(): Promise<{ code: '00'; desc: string; data: Bank[] }>;

    /**
     * Generated offline as a plain QR code (template images: `genQuickLink()`). Resolves to the
     * thrown `Error` instead of rejecting when generation fails (e.g. a payload too long for a QR code).
     */
    genQRCodeBase64(options: QRCodeOptions & { template?: QRTemplate | 'text' | (string & {}) }): Promise<LegacyResponse<GenerateQRResult> | Error>;

    /** Same as `genQRCodeBase64()`, with `format` instead of `template`. */
    genQRCodeBase64V1(options: QRCodeOptions & { format?: QRTemplate | 'text' | (string & {}) }): Promise<LegacyResponse<GenerateQRResult> | Error>;

    /** `https://img.vietqr.io/image/<bank>-<account>-<template>.<ext>?amount=...&addInfo=...&accountName=...` */
    genQuickLink(options: QuickLinkOptions): string;

    /** Retired: no request is made, resolves to an `Error` (one-time warning). */
    createPaymentGateway(...args: unknown[]): Promise<Error>;
}
