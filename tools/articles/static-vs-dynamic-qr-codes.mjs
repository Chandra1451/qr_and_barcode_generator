// Guide: static and dynamic QR codes. Text approved by the owner 2026-12-29.
// Facts: projects/universalcodemaker/80_growth/sources/static-vs-dynamic-qr-codes.md
const QRCG = 'https://docs.the-qrcode-generator.com/en/articles/13009388-what-happens-to-qr-codes-when-my-subscription-or-trial-expires-and-can-i-reactivate-them';
const GA_TAGS = 'https://support.google.com/analytics/answer/10917952';
const CHECKED = '2026-12-29';
const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

export default {
  slug: 'static-vs-dynamic-qr-codes',
  name: 'Static and dynamic QR codes',
  badge: 'QR code guide',
  queryParam: 'wizard=url',
  metaTitle: 'Static vs Dynamic QR Codes: Do QR Codes Expire?',
  metaDescription: 'What static and dynamic QR codes are, which ones can stop working, whether you can change a printed code, and how to tell which kind you have.',
  datePublished: '2026-12-29',
  dateModified: '2026-12-29',
  h1: 'Static vs dynamic QR codes, and whether they expire',
  lead: 'A static QR code holds your link or text itself. A dynamic one holds a short link that belongs to a QR code service, and the service sends people on to your page. That one difference decides whether the code can be edited, counted or switched off. Universal Code Maker makes static codes only, so this page also says when you would be better off with a dynamic one.',
  sources: [
    { name: 'Deloitte QR help: static and dynamic QR codes', url: 'https://qr.deloitte.com/help/en/article/static-versus-dynamic-qr-codes', checked: CHECKED },
    { name: 'The QR Code Generator help: what happens to codes when a trial or subscription ends', url: QRCG, checked: CHECKED },
    { name: 'Bitly: static and dynamic QR codes (Bitly sells dynamic codes)', url: 'https://bitly.com/blog/static-vs-dynamic-qr-codes/', checked: CHECKED },
    { name: 'DENSO WAVE: QR Code FAQ', url: 'https://www.qrcode.com/en/faq.html', checked: CHECKED },
    { name: 'Google Analytics help: campaign tags in links', url: GA_TAGS, checked: CHECKED },
  ],
  relatedSlugs: ['wifi-qr-code-generator', 'vcard-qr-code-generator', 'google-maps-location-qr-code-generator', 'plain-text-qr-code-generator', 'google-reviews-qr-code-generator', 'whatsapp-qr-code-generator'],
  ctas: [
    { href: '../index.html?wizard=url', label: 'Make a static QR code' },
    { href: '../barcode-scanner.html', label: 'Check a code you have' },
  ],
  sections: [
    { id: 'expire', h2: 'Do QR codes expire?', html: `
        <p>A static code has no expiry date, because there is no service in the middle to switch it off. It can still stop being useful: if the page it opens is moved or deleted, the code leads nowhere.</p>
        <p>A dynamic code works for as long as the service behind it keeps the short link running, and that often depends on a trial or a paid plan. The rules differ between services. ${ext(QRCG, 'The QR Code Generator')}, for example, says dynamic codes become inactive when a subscription expires, and that they work again after you upgrade.</p>` },
    { id: 'difference', h2: 'The difference side by side', html: `
        <div class="article-table-wrap" role="region" aria-labelledby="difference-title" tabindex="0"><table class="article-table">
          <thead><tr><th scope="col">What to compare</th><th scope="col">Static</th><th scope="col">Dynamic</th></tr></thead>
          <tbody>
            <tr><th scope="row">What is in the code</th><td>Your link, text, Wi-Fi details or contact</td><td>A short link owned by the service</td></tr>
            <tr><th scope="row">Change it after printing</th><td>No</td><td>Yes, the service lets you change where it leads</td></tr>
            <tr><th scope="row">Scan counts</th><td>None from the code itself</td><td>Usually, because each scan passes through the service</td></tr>
            <tr><th scope="row">What it relies on</th><td>The page or number it points to</td><td>That page, and the service and your plan with it</td></tr>
            <tr><th scope="row">Works without internet</th><td>Yes, for text, contacts and Wi-Fi details</td><td>No, the short link has to load first</td></tr>
            <tr><th scope="row">Size of the pattern</th><td>Grows with the length of your link</td><td>Stays small, because the link is short</td></tr>
          </tbody>
        </table></div>` },
    { id: 'when-dynamic', h2: 'When a dynamic code is the better choice', html: `
        <ul>
          <li>The code goes on something you can't reprint cheaply, such as packaging or a sign, and the link may change.</li>
          <li>You need scan counts for each poster, shop or campaign.</li>
          <li>You want the same code to lead somewhere new later, such as a ticket page that opens on a set date.</li>
          <li>Your link is very long, the code has to be small, and you have no shorter address of your own.</li>
        </ul>
        <p>We don't make dynamic codes. If one of these is your situation, use a service that does, and check these points before you print:</p>
        <ul>
          <li>What happens to printed codes when the trial or plan ends?</li>
          <li>Can you use your own web address for the short link, so you can move to another service later?</li>
          <li>What does the service record about the people who scan?</li>
        </ul>` },
    { id: 'when-static', h2: 'When a static code is enough', html: `
        <p>Use a static code for <a href="./wifi-qr-code-generator.html">Wi-Fi details</a>, a <a href="./vcard-qr-code-generator.html">contact card</a>, <a href="./plain-text-qr-code-generator.html">plain text</a>, or a page whose address you control and expect to keep. There is no account to look after, and nobody but you decides how long it lasts.</p>` },
    { id: 'change', h2: 'Can you change a QR code after printing?', html: `
        <p>Not a static one. The pattern is the content, so a different link means a different pattern and a new print. You can change what people find, though:</p>
        <ul>
          <li><strong>Edit the page.</strong> Keep the address the same and update what is on it. This suits menus, price lists and event details.</li>
          <li><strong>Redirect from your own site.</strong> Print a code for an address you own, such as example.com/menu, and have your website forward it wherever you like. You can change that later without a QR service.</li>
        </ul>
        <p>With a dynamic code, you change the destination in your account with the service that made it.</p>` },
    { id: 'which-kind', h2: 'How to tell which kind you have', html: `
        <ol>
          <li>Open our <a href="../barcode-scanner.html">barcode and QR scanner</a> and scan the code or choose a photo of it. It shows what is stored in the code before you open anything, and the picture isn't uploaded.</li>
          <li>If you see your own full link, or text, Wi-Fi or contact details, the code is static.</li>
          <li>If you see a short link you don't recognise that ends up on your page, the code goes through another service. It is probably dynamic.</li>
        </ol>
        <p>This isn't proof in every case. Someone may have typed a short link into a static code, and some services run dynamic codes on the customer's own web address. If you still have the account the code was made with, check there.</p>` },
    { id: 'make', h2: 'Make a static QR code', html: `
        <p>The <a href="../index.html?wizard=url">studio</a> makes static codes for links, Wi-Fi, contacts and more. It is free to use, with no sign-up. Before you print, open the link once more to check it, then scan a printed copy with a phone.</p>` },
  ],
  faqs: [
    { q: 'Is there such a thing as a permanent QR code?', a: 'The closest is a static code that points to an address you own. The code has no expiry date, but you have to keep the page online.' },
    { q: 'Can I turn a static code into a dynamic one?', a: 'Not the printed code. You would make a new code with a dynamic service and print that. If the old code opens a page on your own website, you can redirect that page instead.' },
    { q: 'Can I count scans of a static code?', a: `Not the scans themselves. You can count visits: add ${ext(GA_TAGS, 'campaign tags')} to the link before making the code, and look for them in your website's analytics. The tags make the link longer, so the pattern gets denser.` },
  ],
};
