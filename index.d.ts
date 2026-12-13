// Type declarations for vietqr.

export interface Bank {
    id: number;
    name: string;
    code: string;
    bin: string;
    shortName: string;
    logo: string;
    transferSupported: number;
    lookupSupported: number;
    [key: string]: unknown;
}

export interface Template {
    name: string;
    template: string;
    size: string;
    demo: string;
}

export interface ApiResponse<T> {
    code: string;
    desc: string;
    data?: T;
}

export interface GenerateData {
    acqId: string;
    accountName: string;
    /** EMVCo / NAPAS 247 QR text. */
    qrCode: string;
    /** Data URL of the plain QR image, null when the template is 'text'. */
    qrDataURL: string | null;
}

export type Media = 'png' | 'jpg' | 'svg';

export interface GenerateBody {
    accountNo: string | number;
    accountName: string;
    /** 6-digit BIN, bank code or short name (for example '970415', 'ICB', 'vietinbank'). */
    acqId: string | number;
    /** Transfer description, at most 95 characters after cleaning. */
    addInfo?: string;
    amount?: string | number;
    /** 'qr_only' (default) or 'text' (no image). Other templates are drawn as a plain QR. */
    template?: string;
    format?: string;
    media?: Media;
}

export interface QRTextInput {
    /** 6-digit BIN. */
    acqId: string | number;
    accountNo: string | number;
    amount?: string | number;
    /** ASCII only, at most 95 characters. */
    addInfo?: string;
}

/** Offline replacement for POST /v2/generate: code '00' on success, otherwise an error code without data. */
export function generateQR(body: GenerateBody): Promise<ApiResponse<GenerateData>>;

/** Builds the QR text. Throws a TypeError / RangeError for input that cannot be encoded. */
export function genQRText(input: QRTextInput): string;

/** Looks a bank up by BIN, code or short name. */
export function findBank(id: string | number | null | undefined): Bank | undefined;

export const BANKS: Bank[];

export interface VietQROptions {
    /** No longer needed, ignored. */
    clientID?: string;
    /** No longer needed, ignored. */
    apiKey?: string;
}

export interface QRCodeOptions {
    bank: string | number;
    accountName: string;
    accountNumber: string | number;
    amount?: string | number;
    memo?: string;
    template?: string;
    media?: Media;
}

export interface QRCodeV1Options extends Omit<QRCodeOptions, 'template'> {
    format?: string;
}

export interface QuickLinkOptions {
    bank: string | number;
    accountNumber: string | number;
    accountName?: string;
    amount?: string | number;
    memo?: string;
    template?: string;
    media?: '.png' | '.jpg' | '.svg' | '';
}

/** Shape of the axios response returned by earlier versions. */
export interface GenerateResponse {
    data: ApiResponse<GenerateData>;
    status: number;
    statusText: string;
    headers: Record<string, string>;
    config: Record<string, unknown>;
}

export class VietQR {
    constructor(options?: VietQROptions);
    clientID: string;
    apiKey: string;
    apiUrl: string;
    checkKey(): boolean;
    sendMessage(): void;
    getTemplate(): Promise<ApiResponse<Template[]>>;
    getBanks(): Promise<ApiResponse<Bank[]>>;
    genQRCodeBase64(options: QRCodeOptions): Promise<GenerateResponse>;
    genQRCodeBase64V1(options: QRCodeV1Options): Promise<GenerateResponse>;
    genQuickLink(options: QuickLinkOptions): string;
    /** Retired: resolves to an Error without making a request. */
    createPaymentGateway(...args: unknown[]): Promise<Error>;
}
