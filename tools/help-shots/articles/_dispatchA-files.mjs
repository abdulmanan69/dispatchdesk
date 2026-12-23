// Makes fictional load paperwork (rate con, BOL, POD) as PDFs in the scratch folder. Fictional companies only.
import { createRequire } from 'node:module';
const require = createRequire('D:/dispatch/e2e/package.json');
const { chromium } = require('@playwright/test');
const out = process.argv[2];
const page = async (title, lines) => `<html><body style="font: 13px/1.5 Arial, sans-serif; margin: 48px; color: #111"><h2 style="margin:0 0 12px">${title}</h2><pre style="font: 13px/1.6 Arial, sans-serif; white-space: pre-wrap">${lines}</pre></body></html>`;
const RC = `Lone Star Freight Brokerage
4417 Caliche Yard Rd, Dallas, TX 75212
MC# 2104417  Phone: (214) 555-0142  Email: carla@lonestarfreight.test
RATE CONFIRMATION
Load #: LSF-3655

Pickup 1
Trinity Foods DC
5100 Blue Mound Rd
Fort Worth, TX 76106
12/28/2026 08:00 - 12:00
PO# 664410  PU# T20931

Delivery
Redbud Grocery Warehouse
2900 S Council Rd
Oklahoma City, OK 73128
12/29/2026 07:00 - 11:00
Appt# 51877

Equipment: Dry Van 53'
Commodity: Packaged food
Weight: 38,000 lbs
Miles: 205
Line Haul: $620.00
Total Carrier Pay: $620.00
Detention: $50/hr after 2 hours free
TONU: $150
Lumper: reimbursed with receipt
Payment terms: Net 30`;
const BOL = `Shipper: Trinity Foods DC, 5100 Blue Mound Rd, Fort Worth, TX 76106
Consignee: Redbud Grocery Warehouse, 2900 S Council Rd, Oklahoma City, OK 73128
Carrier: Bluebonnet Freightways
BOL number: 884120   Load #: LSF-3655
22 pallets packaged food, 38,000 lbs. Seal 0047731.
Shipper signature: J. Alvarez   Driver signature: R. Coleman   Date: 12/28/2026`;
const POD = `Delivered to: Redbud Grocery Warehouse, Oklahoma City, OK
Load #: LSF-3655   BOL number: 884120
22 pallets received in good order. No shortages, no damage.
Received by: M. Tran   Date: 12/29/2026   Time: 08:40`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [file, title, text] of [['rate-confirmation-LSF-3655.pdf', '', RC], ['BOL-884120.pdf', 'BILL OF LADING', BOL], ['POD-LSF-3655-signed.pdf', 'PROOF OF DELIVERY', POD], ['scan-0412.pdf', 'LUMPER RECEIPT', 'Redbud Grocery Warehouse\nUnloading fee: $85.00\nLoad #: LSF-3655\nPaid by: carrier, to be reimbursed']]) {
  await p.setContent(await page(title, text)); await p.pdf({ path: `${out}/${file}`, format: 'Letter' }); console.log('wrote', file);
}
await b.close();
