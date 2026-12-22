/* build.js — regenerates all state pages, support pages, sitemap.xml and robots.txt.
   Run:  node build.js   (after editing states-data.js or the settings below) */
const fs = require("fs"), vm = require("vm"), path = require("path");

/* ---- Settings: edit these two lines, then run node build.js ---- */
const SITE_URL = "https://abdullah-shafiq-git.github.io";
const CONTACT_EMAIL = "chabdullah0703@gmail.com";
const SITE_NAME = "Lease Agreement Generator 2027";
const UPDATED = "2026-12-20", UPDATED_TXT = "December 20, 2026";

const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const wr = (f, t) => fs.writeFileSync(path.join(__dirname, f), t);
const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clean = t => t.replace(/_{3,}/g, "(completed in the lease)");

const ctx = {}; vm.createContext(ctx);
vm.runInContext(rd("states-data.js"), ctx);
const STATES = vm.runInContext("STATES", ctx), ALL = vm.runInContext("ALL_STATES", ctx);

const tx = rd("texas-lease-agreement.html");
const HEADER = tx.match(/<a class="skip"[\s\S]*?<\/header>/)[0];
const TOOL = tx.match(/<section class="layout"[\s\S]*?<\/dialog>/)[0];
const SCRIPTS = '<script src="states-data.js"></script>\n<script src="generator.js?v=3"></script>';
const DISC = "Disclaimer: We are not a law firm and do not provide legal advice. These templates are provided for informational and document-formatting purposes only. Consult a licensed attorney in your state for legal advice.";
const FOOTER = `<footer class="site-footer"><div class="wrap"><p class="disclaimer">${DISC}</p>
<nav class="foot-nav" aria-label="Site pages"><a href="index.html">All 50 states</a><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy-policy.html">Privacy Policy</a><a href="terms-of-service.html">Terms of Service</a><a href="disclaimer.html">Disclaimer</a></nav>
<p>&copy; 2027 ${SITE_NAME}</p></div></footer>`;

function head(o) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(o.title)}</title>
<meta name="description" content="${E(o.desc)}">
${o.noindex ? '<meta name="robots" content="noindex, follow">\n' : ""}<link rel="canonical" href="${SITE_URL}/${o.file}">
<meta property="og:type" content="website">
<meta property="og:title" content="${E(o.title)}">
<meta property="og:description" content="${E(o.desc)}">
<meta property="og:url" content="${SITE_URL}/${o.file}">
<meta name="theme-color" content="#111111">
<link rel="stylesheet" href="styles.css?v=6">
${o.ld ? '<script type="application/ld+json">' + JSON.stringify(o.ld).replace(/</g, "\\u003c") + "</script>\n" : ""}</head>`;
}

/* ---------- State pages ---------- */
const POPULAR = ["texas", "california", "florida", "new-york", "illinois"];
function statePage(st) {
  const n = st.name, full = STATES[st.slug], file = st.slug + "-lease-agreement.html";
  const title = `Free 2027 ${n} Residential Lease Agreement Generator (PDF)`;
  const desc = full
    ? `Make a free 2027 ${n} residential lease agreement in minutes. Includes ${n} deposit, late fee, eviction notice and disclosure rules. Live preview and PDF download.`
    : `Free 2027 ${n} residential lease agreement generator with live preview and PDF download. Uses general lease terms; verify ${n} rules before signing.`;
  const app = { "@type": "WebApplication", name: `${n} Residential Lease Agreement Generator 2027`, url: `${SITE_URL}/${file}`, applicationCategory: "BusinessApplication", operatingSystem: "Any (web browser)", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: `Generate a ${n} residential lease agreement and save it as a PDF.` };
  const related = POPULAR.filter(s => s !== st.slug).slice(0, 4).map(s => `<a href="${s}-lease-agreement.html">${STATES[s].name} lease agreement</a>`).join(", ");
  const links = `<p>Also see: ${related}, or <a href="index.html">all 50 states</a>.</p>`;
  let guide, ld = app;
  if (full) {
    const faq = [
      [`What is the maximum security deposit in ${n}?`, `${full.securityDepositLimit} ${full.depositReturnDays}`],
      [`How much notice is needed to evict a ${n} tenant for unpaid rent?`, full.evictionNoticeNonPayment],
      [`Can a ${n} landlord charge a late fee?`, full.lateFeeRule],
      [`How much notice must a ${n} landlord give before entering a rental?`, full.entryNoticeHours]
    ];
    ld = { "@context": "https://schema.org", "@graph": [app, { "@type": "FAQPage", mainEntity: faq.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] };
    guide = `<article class="guide">
<h2>${n} landlord-tenant guide for 2027</h2>
<p>${n} residential leases are governed by ${E(full.governingLaw)}. Use the summary below to check your lease before you sign. <span class="updated">Last updated ${UPDATED_TXT}.</span></p>
<h3>Security deposit limits and return deadlines</h3><p>${E(full.securityDepositLimit)} ${E(full.depositReturnDays)}</p>
<h3>Eviction notice for non-payment</h3><p>${E(full.evictionNoticeNonPayment)}</p>
<h3>Late fees and landlord entry</h3><ul><li>${E(full.lateFeeRule)}</li><li>${E(full.entryNoticeHours)}</li></ul>
<h3>Required disclosures</h3><p>The generator adds these ${n} items to your lease. It also adds the federal lead-based paint disclosure for any home built before 1978.</p><ul>${full.mandatoryDisclosures.map(d => `<li>${E(clean(d))}</li>`).join("")}</ul>
<div class="faq"><h3>${n} lease FAQ</h3>${faq.map((q, i) => `<details${i ? "" : " open"}><summary>${E(q[0])}</summary><p>${E(q[1])}</p></details>`).join("")}</div>
${links}</article>`;
  } else {
    guide = `<article class="guide">
<h2>${n} landlord-tenant guide for 2027</h2>
<p>This ${n} generator currently uses general residential lease terms. ${n}-specific deposit limits, notice periods, late fee caps and required disclosures are being added. Before you sign, check ${n}'s landlord-tenant statutes or ask a licensed attorney. <span class="updated">Last updated ${UPDATED_TXT}.</span></p>
<h3>What your generated lease covers</h3><ul><li>Parties, property, term, rent, late fees and security deposit</li><li>Utilities, pets, use of the property, maintenance and landlord entry</li><li>Default and notice, insurance, governing law and signatures</li></ul>
<h3>Federal lead-based paint disclosure</h3><p>Enter the year the home was built. For any home built before 1978, the lease adds the federal lead-based paint disclosure that applies in every state.</p>
${links}</article>`;
  }
  const html = `${head({ title, desc, file, ld, noindex: !full })}
<body data-state="${st.slug}">
${HEADER}
<main class="wrap">
<div class="hero"><h1>${E(title)}</h1><p>Fill in the form and your ${n} lease builds on the right. Print a free watermarked draft or unlock the clean final PDF.</p></div>
${TOOL}
${guide}
</main>
${FOOTER}
${SCRIPTS}
</body>
</html>
`;
  wr(file, html);
}
ALL.filter(s => s.slug !== "texas").forEach(statePage);

/* ---------- Support pages ---------- */
const mail = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;
const upd = `<p class="updated">Last updated ${UPDATED_TXT}.</p>`;
const PAGES = [
  { file: "about.html", title: "About Lease Agreement Generator 2027", desc: "Learn how our free state-specific residential lease generator works, what it covers, and how we keep state rules current.",
    body: `<h1>About this lease generator</h1>${upd}
<p>${SITE_NAME} helps landlords and tenants create a clear, state-specific residential lease agreement without paying for a template service. Each state page builds the lease around that state's deposit rules, notice periods, late fee limits and required disclosures.</p>
<h2>How it works</h2><ol><li>Pick your state, or open your state's page.</li><li>Enter the parties, property, dates, rent and deposit. The lease updates as you type.</li><li>Save a free watermarked draft as PDF, or unlock the clean final PDF.</li></ol>
<h2>Your data stays with you</h2><p>Everything you type is processed in your browser. We do not receive or store your lease details. See our <a href="privacy-policy.html">Privacy Policy</a>.</p>
<h2>Accuracy and updates</h2><p>Landlord-tenant law changes often. We list the statute behind each rule where we can, and we update state pages as laws change. Full rules are published for Texas, California, Florida, New York and Illinois, and more states are being added. Spotted something out of date? Please <a href="contact.html">tell us</a>.</p>
<p>We are not a law firm and do not give legal advice. Read our <a href="disclaimer.html">Disclaimer</a>.</p>` },
  { file: "contact.html", title: "Contact Us | Lease Agreement Generator 2027", desc: "Contact us about corrections to state lease rules, license key help, or general questions.",
    body: `<h1>Contact us</h1>${upd}
<p>Email us at ${mail}. We read every message and reply as soon as we can.</p>
<h2>Good reasons to write</h2><ul><li><strong>License key help:</strong> include the email or receipt number from your purchase.</li><li><strong>Corrections:</strong> tell us the state, the rule, and a link to the statute or official source.</li><li><strong>Requests:</strong> suggest a state or a clause you would like to see.</li></ul>
<p>We cannot give legal advice or review your lease. For legal questions, contact a licensed attorney in your state.</p>` },
  { file: "privacy-policy.html", title: "Privacy Policy | Lease Agreement Generator 2027", desc: "How this site handles your information: lease details stay in your browser, no cookies, and what third parties may see.",
    body: `<h1>Privacy Policy</h1>${upd}
<p>This policy explains what information ${SITE_NAME} (&ldquo;we&rdquo;, &ldquo;the site&rdquo;) handles when you use it.</p>
<h2>Lease details you enter</h2><p>The names, addresses, dates and amounts you type into the generator are processed only in your browser to build and print your lease. We have no server that receives them, and we do not store or sell them.</p>
<h2>Browser storage</h2><p>After you unlock the clean PDF, your browser saves a small flag in local storage so you do not have to enter your license key again. You can clear it any time by clearing site data in your browser.</p>
<h2>Cookies and analytics</h2><p>The site does not set cookies of its own. If we add analytics or advertising in the future, we will update this page and describe the cookies they use.</p>
<h2>Payments</h2><p>The license key is sold through a third-party checkout provider. Payment details are handled by that provider and never reach us. Their privacy policy applies to your purchase.</p>
<h2>Hosting</h2><p>The site is hosted on GitHub Pages. Like most hosts, GitHub may log technical data such as IP address and browser type when you visit.</p>
<h2>Emails you send us</h2><p>If you contact us, we use your email address and message only to reply and to improve the site.</p>
<h2>Children</h2><p>The site is meant for adults and is not directed to children under 13.</p>
<h2>Your choices</h2><p>To ask about or request deletion of any information you sent us, write to ${mail}.</p>
<h2>Changes</h2><p>We may update this policy. The date at the top shows the latest version.</p>` },
  { file: "terms-of-service.html", title: "Terms of Service | Lease Agreement Generator 2027", desc: "Terms for using the lease generator: no legal advice, how purchases work, and limits of liability.",
    body: `<h1>Terms of Service</h1>${upd}
<p>By using ${SITE_NAME} you agree to these terms.</p>
<h2>Informational use only</h2><p>The site provides document-formatting tools and general information. It is not legal advice, and using it does not create an attorney-client relationship. We are not a law firm.</p>
<h2>Your responsibility</h2><p>You are responsible for the accuracy of what you enter, for checking that your lease follows the laws that apply to you (including local ordinances), and for having it reviewed by a licensed attorney when needed.</p>
<h2>Purchases</h2><p>The license key removes the watermark from PDFs you create. It is a digital product delivered by our checkout provider. Refund requests are handled case by case; write to ${mail} with your receipt. Keys may not be shared or resold.</p>
<h2>Ownership</h2><p>The site design, code and text belong to us. Leases you generate are yours to use for your own rentals.</p>
<h2>No warranty</h2><p>The site and templates are provided &ldquo;as is&rdquo; without warranties of any kind. State laws change, and we do not promise that every rule is complete or current.</p>
<h2>Limit of liability</h2><p>To the fullest extent the law allows, we are not liable for losses arising from your use of the site or any lease created with it.</p>
<h2>Changes and contact</h2><p>We may update these terms. Questions: ${mail}.</p>` },
  { file: "disclaimer.html", title: "Legal Disclaimer | Lease Agreement Generator 2027", desc: "We are not a law firm and do not provide legal advice. Read how to use these lease templates safely.",
    body: `<h1>Disclaimer</h1>${upd}
<p><strong>${DISC}</strong></p>
<h2>What this means</h2><ul><li>Templates and state summaries are general information, not advice for your situation.</li><li>Laws change and differ by city and county. A rule on this site may be out of date or may not cover local ordinances such as rent control.</li><li>Using the site does not create an attorney-client relationship.</li><li>Review your final lease with a licensed attorney in your state before you sign.</li></ul>
<p>External links are provided for convenience; we are not responsible for their content. See also our <a href="terms-of-service.html">Terms of Service</a>.</p>` }
];
PAGES.forEach(p => {
  wr(p.file, `${head({ title: p.title, desc: p.desc, file: p.file })}
<body>
${HEADER.replace('href="#generator">Skip to the generator', 'href="#main">Skip to content')}
<main class="wrap" id="main">
<article class="guide static">${p.body}</article>
</main>
${FOOTER}
</body>
</html>
`);
});

wr("404.html", `${head({ title: "Page not found | Lease Agreement Generator 2027", desc: "This page could not be found.", file: "404.html", noindex: true })}
<body>
${HEADER.replace('href="#generator">Skip to the generator', 'href="#main">Skip to content')}
<main class="wrap" id="main"><article class="guide static"><h1>Page not found</h1><p>That page does not exist. Go to the <a href="index.html">lease generator home page</a> or choose your state below.</p>
<ul class="state-grid">${ALL.map(s => `<li><a href="${s.slug}-lease-agreement.html">${s.name}</a></li>`).join("")}</ul></article></main>
${FOOTER}
</body>
</html>
`);

/* ---------- Refresh index + Texas (footer, domain) ---------- */
["index.html", "texas-lease-agreement.html"].forEach(f => {
  wr(f, rd(f).replace(/<footer[\s\S]*?<\/footer>/, FOOTER).replace(/https:\/\/YOUR-DOMAIN\.com/g, SITE_URL));
});

/* ---------- sitemap.xml + robots.txt (indexable pages only) ---------- */
const urls = ["", ...ALL.filter(s => STATES[s.slug]).map(s => s.slug + "-lease-agreement.html"), ...PAGES.map(p => p.file)];
wr("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u, i) => `  <url><loc>${SITE_URL}/${u}</loc><lastmod>${UPDATED}</lastmod><changefreq>monthly</changefreq><priority>${i === 0 ? "1.0" : i <= 5 ? "0.8" : "0.4"}</priority></url>`).join("\n") + "\n</urlset>\n");
wr("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log("Built", ALL.length - 1, "state pages,", PAGES.length, "support pages, sitemap with", urls.length, "URLs.");
