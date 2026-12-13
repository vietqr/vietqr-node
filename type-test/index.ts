// Compile-only checks of index.d.ts (`tsc -p type-test`); nothing here is run.
// `..` resolves through the "types" field of package.json, as it does for users of the package.
import { VietQR, generateQR, genQRText, BANKS, findBank } from '..';
import type { Bank, GenerateQRResult, LegacyResponse } from '..';

async function check(): Promise<void> {
    const first: Bank = BANKS[0];
    const bin: string = first.bin;
    const swift: string | null = first.swift_code;

    const found = findBank('ICB');
    // @ts-expect-error findBank() can return undefined
    found.bin;
    if (found) {
        const name: string = found.shortName;
    }

    const payload: string = genQRText({ acqId: '970415', accountNo: '113366668888', amount: 790000, addInfo: 'thanh toan' });
    genQRText({ acqId: '970415', accountNo: '113366668888' });
    // @ts-expect-error accountNo is required
    genQRText({ acqId: '970415' });

    const res: GenerateQRResult = await generateQR({ accountNo: '113366668888', accountName: 'NGUYEN VAN A', acqId: 'ICB', media: 'svg' });
    if (res.code === '00') {
        const qr: string = res.data.qrCode;
        const url: string | null = res.data.qrDataURL;
    } else {
        const code: '01' | '11' | '12' | '13' | '21' | '22' | '23' | '24' = res.code;
        const message: string = res.desc;
        // @ts-expect-error a failure has no data
        res.data.qrCode;
    }
    // @ts-expect-error accountName is required by generateQR()
    generateQR({ accountNo: '113366668888', acqId: '970415' });

    const vietQR = new VietQR();
    new VietQR({ clientID: 'old', apiKey: 'old' });
    const ok: boolean = vietQR.checkKey();

    const banks = await vietQR.getBanks();
    const list: Bank[] = banks.data;
    const svg: string | undefined = banks.data[0].logoSvg;

    const templates = await vietQR.getTemplate();
    const size: string = templates.data[0].size;

    const legacy = await vietQR.genQRCodeBase64({
        bank: '970415',
        accountName: 'QUY VAC XIN PHONG CHONG COVID',
        accountNumber: '113366668888',
        amount: '79000',
        memo: 'Ung Ho Quy Vac Xin',
        template: 'qr_only',
    });
    if (!(legacy instanceof Error)) {
        const checked: LegacyResponse<GenerateQRResult> = legacy;
        if (legacy.data.code === '00') {
            const dataURL: string | null = legacy.data.data.qrDataURL;
        }
    }
    await vietQR.genQRCodeBase64V1({ bank: 'vcb', accountNumber: '0011002299881', format: 'compact', media: 'jpg' });

    const link: string = vietQR.genQuickLink({ bank: 'vietinbank', accountNumber: '113366668888', template: 'compact2', media: '.svg' });
    vietQR.genQuickLink({ bank: 'vietinbank', accountNumber: '113366668888', template: 'my_custom_template' });

    const gateway: Error = await vietQR.createPaymentGateway({ amount: 1 });
}

check;
