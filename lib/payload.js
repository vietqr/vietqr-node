// Builds the EMVCo / NAPAS 247 VietQR payload string.

// EMVCo data objects carry a 2-digit length, so a value is at most 99 characters, and the QR text is
// ASCII only: anything else would be written with a wrong length / checksum and banks reject the code.
const MAX_VALUE_LENGTH = 99;
// Field 62 wraps the description in sub-field 08 (4 characters of header), leaving 95 for the text.
const MAX_ADD_INFO_LENGTH = MAX_VALUE_LENGTH - 4;

function leaf(id, content) {
    content = String(content);
    if (content.length > MAX_VALUE_LENGTH) {
        throw new RangeError(`[vietqr] field ${id} is ${content.length} characters long, the maximum is ${MAX_VALUE_LENGTH}`);
    }
    if (!/^[\x20-\x7e]*$/.test(content)) {
        throw new TypeError(`[vietqr] field ${id} must only contain printable ASCII characters`);
    }
    return id + String(content.length).padStart(2, '0') + content;
}

const CRC_TABLE = (() => {
    const table = [];
    for (let n = 0; n < 256; n++) {
        let crc = 0;
        let c = n << 8;
        for (let i = 0; i < 8; i++) {
            crc = ((crc ^ c) & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
            c <<= 1;
        }
        table.push(crc & 0xffff);
    }
    return table;
})();

function crc16(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
        crc = ((crc << 8) ^ CRC_TABLE[((crc >> 8) ^ str.charCodeAt(i)) & 0xff]) & 0xffff;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Low-level builder: values are written as given. It throws instead of returning a QR text that no
// banking app can read (acqId that is not a 6-digit BIN, non-ASCII text, value longer than 99 characters).
// Use generateQR() for cleaned input (Vietnamese tones removed, bank code resolved to its BIN).
function genQRText({ acqId, accountNo, amount, addInfo } = {}) {
    if (!/^\d{6}$/.test(String(acqId))) {
        throw new TypeError('[vietqr] acqId must be a 6-digit BIN, use findBank(code).bin to look it up');
    }
    if (accountNo === undefined || accountNo === null || String(accountNo) === '') {
        throw new TypeError('[vietqr] accountNo is required');
    }
    let content = '';
    content += leaf('00', '01');
    content += leaf('01', amount ? '12' : '11');
    content += leaf('38',
        leaf('00', 'A000000727') +
        leaf('01', leaf('00', acqId) + leaf('01', accountNo)) +
        leaf('02', 'QRIBFTTA'));
    content += leaf('53', '704');
    if (amount) content += leaf('54', amount);
    content += leaf('58', 'VN');
    if (addInfo) content += leaf('62', leaf('08', addInfo));
    content += '6304';
    return content + crc16(content);
}

module.exports = { genQRText, crc16, MAX_ADD_INFO_LENGTH };
