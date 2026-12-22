/* generator.js — live lease builder + freemium print-to-PDF engine. Requires states-data.js */
(function () {
  "use strict";

  /* ---- Configuration ---- */
  var CHECKOUT_URL = "https://chabdullah1.gumroad.com/l/lease-unlock";
  var PRODUCT_ID = "yoFA0HArMdwPZyOBYH7ekg==";
  var STORE_KEY = "lease2027-license-ok"; // new key: old test unlocks are ignored

  var $ = function (id) { return document.getElementById(id); };
  var unlocked = false;
  try { unlocked = localStorage.getItem(STORE_KEY) === "1"; } catch (e) {}

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function blank(v) {
    v = (v || "").trim();
    return v ? "<strong>" + esc(v) + "</strong>" : '<span class="blank">&nbsp;</span>';
  }
  function money(v) {
    var n = parseFloat(v);
    if (isNaN(n)) return '<span class="blank">&nbsp;</span>';
    return "<strong>$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "</strong>";
  }
  function fmtDate(v) {
    if (!v) return '<span class="blank">&nbsp;</span>';
    var p = v.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return "<strong>" + d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) + "</strong>";
  }
  function ordinal(n) {
    var s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  function stateInfo(slug) {
    if (STATES[slug]) return STATES[slug];
    var base = ALL_STATES.filter(function (s) { return s.slug === slug; })[0] || { name: "Selected State", slug: slug, code: "" };
    return {
      name: base.name, slug: base.slug, code: base.code, generic: true,
      securityDepositLimit: "Check your state's statute for any limit.",
      depositReturnDays: "Within the period required by state law.",
      evictionNoticeNonPayment: "As required by state law.",
      lateFeeRule: "Any late fee must be reasonable and permitted by state law.",
      entryNoticeHours: "Reasonable notice as required by state law (24 hours is customary).",
      governingLaw: "the residential landlord-tenant laws of " + base.name,
      mandatoryDisclosures: ["State-specific disclosures for " + base.name + " are being added. Review your state's landlord-tenant statutes and attach any required notices before signing."]
    };
  }

  function values() {
    var o = {};
    ["state", "landlord", "landlordAddr", "tenants", "property", "yearBuilt", "start", "end", "rent", "dueDay", "lateFee", "deposit", "pets", "petNotes", "utilities"].forEach(function (id) {
      o[id] = $(id) ? $(id).value : "";
    });
    return o;
  }

  function build(v) {
    var s = stateInfo(v.state), n = 0, h = "";
    function sec(title, body) { n++; h += "<h3>" + n + ". " + title + "</h3>" + body; }
    var due = parseInt(v.dueDay, 10);
    var dueTxt = due >= 1 && due <= 31 ? "<strong>" + ordinal(due) + "</strong>" : '<span class="blank">&nbsp;</span>';
    var year = parseInt(v.yearBuilt, 10);
    var pre78 = year > 0 && year < 1978;

    h += '<h2 class="lease-title">Residential Lease Agreement</h2>';
    h += '<p class="lease-sub">State of ' + esc(s.name) + " &mdash; 2027 Edition</p>";

    sec("Parties", "<p>This Lease is made between Landlord, " + blank(v.landlord) + ", of " + blank(v.landlordAddr) + ", and Tenant(s), " + blank(v.tenants) + '. All adult Tenants are jointly and severally liable under this Lease.</p>');
    sec("Property", "<p>Landlord rents to Tenant the residential dwelling located at " + blank(v.property) + " (the &ldquo;Premises&rdquo;)" + (year ? ", built in <strong>" + year + "</strong>" : "") + ", for use as a private residence only.</p>");
    sec("Term", "<p>The Lease begins on " + fmtDate(v.start) + " and ends on " + fmtDate(v.end) + ". Unless the parties agree in writing to renew, Tenant must vacate and return all keys by the end date. Holding over without Landlord's written consent is a month-to-month tenancy at the same rent, terminable on the notice required by " + esc(s.name) + " law.</p>");
    sec("Rent", "<p>Tenant will pay monthly rent of " + money(v.rent) + " on or before the " + dueTxt + " day of each month, without demand or deduction except as allowed by law. Rent is payable to Landlord at the address above or by another method Landlord approves in writing. Returned or dishonored payments may require payment by certified funds.</p>");
    var lf = parseFloat(v.lateFee);
    sec("Late Fees", "<p>" + (lf > 0 ? "If rent is not received by the deadline allowed by law, Tenant will pay a late fee of " + money(v.lateFee) + "." : "Any late fee must be stated in a signed amendment to this Lease.") + " <em>State rule:</em> " + esc(s.lateFeeRule) + "</p>");
    sec("Security Deposit", "<p>Tenant has paid a security deposit of " + money(v.deposit) + ", held to secure Tenant's performance. Landlord may apply it to unpaid rent, damage beyond normal wear and tear, and other lawful charges. <em>State limit:</em> " + esc(s.securityDepositLimit) + " <em>Return:</em> " + esc(s.depositReturnDays) + "</p>");
    sec("Utilities", "<p>" + esc(v.utilities) + " Tenant will keep any utility in Tenant's name in service through the end of the Lease.</p>");
    var petMap = {
      none: "No pets are allowed on the Premises without Landlord's prior written consent. This does not apply to assistance animals required by fair housing law.",
      approved: "Pets are allowed only if approved in writing. Tenant is responsible for all pet damage, noise, and waste, and for any pet deposit or fee stated below.",
      allowed: "Household pets are allowed, subject to local ordinances. Tenant is responsible for all pet damage, noise, and waste, and for any pet deposit or fee stated below."
    };
    sec("Pets", "<p>" + esc(petMap[v.pets] || petMap.none) + "</p>" + (v.petNotes.trim() ? "<p>Pet terms: " + blank(v.petNotes) + "</p>" : "") + "<p>Assistance animals and service animals are governed by fair housing law and are not pets.</p>");
    sec("Use and Occupancy", "<p>Only the Tenant(s) named above may live in the Premises. Tenant will not sublet or assign this Lease, run a business that disturbs neighbors, engage in unlawful activity, or create a nuisance. Tenant will comply with building and community rules and with all laws.</p>");
    sec("Maintenance and Repairs", "<p>Tenant will keep the Premises clean and sanitary, promptly report needed repairs in writing, and pay for damage caused by Tenant, household members, or guests. Landlord will keep the Premises fit for habitation and make repairs as required by " + esc(s.governingLaw) + ". Tenant will not alter, paint, or change locks without written consent.</p>");
    sec("Landlord's Entry", "<p>Landlord may enter to inspect, repair, show the Premises, or in an emergency. <em>State notice rule:</em> " + esc(s.entryNoticeHours) + "</p>");
    sec("Default and Notice", "<p>If Tenant fails to pay rent or breaches this Lease, Landlord may end the tenancy and seek possession and damages through the courts only. <em>Nonpayment notice rule:</em> " + esc(s.evictionNoticeNonPayment) + " Landlord will not use self-help eviction.</p>");
    sec("Insurance and Liability", "<p>Landlord's insurance does not cover Tenant's belongings. Tenant is encouraged to carry renter's insurance. Landlord is not liable for loss or injury except as caused by Landlord's negligence or as required by law.</p>");

    var disc = "<p><span class=\"check\">&#10003;</span> Required for " + esc(s.name) + ":</p><ul>" + s.mandatoryDisclosures.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>";
    if (pre78) {
      disc += "<p><strong>Federal Lead-Based Paint Disclosure (built before 1978).</strong> " + esc(FEDERAL_LEAD.warning) + "</p>" +
        "<p>Landlord's disclosure (initial one): ____ Landlord knows of lead-based paint and/or hazards in the housing (explain): ______________________. ____ Landlord has no knowledge of lead-based paint or hazards. ____ Landlord has provided all available records and reports. ____ Tenant has received the EPA pamphlet <em>Protect Your Family From Lead in Your Home</em>. ____ Tenant has had the opportunity to review these disclosures.</p>";
    }
    sec("Mandatory Disclosures", disc);
    sec("Governing Law", "<p>This Lease is governed by " + esc(s.governingLaw) + ". If any provision is unenforceable, the rest remains in effect.</p>");
    sec("Entire Agreement", "<p>This Lease is the entire agreement of the parties and may be changed only in a writing signed by Landlord and Tenant. Tenant acknowledges receiving a copy and has read and understood it.</p>");

    h += '<div class="sig"><div>Landlord signature &amp; date<br>' + esc(v.landlord) + "</div><div>Tenant signature &amp; date<br>" + esc(v.tenants) + "</div><div>Tenant signature &amp; date</div><div>Witness / notary (if required)</div></div>";
    h += '<p style="font-size:9pt;margin-top:1.2rem">Disclaimer: We are not a law firm and do not provide legal advice. These templates are provided for informational and document-formatting purposes only. Consult a licensed attorney in your state for legal advice.</p>';
    return h;
  }

  function renderBadge(slug) {
    var s = stateInfo(slug);
    $("stateBadge").innerHTML = '<span class="badge">' + esc(s.name) + ' law</span><ul>' +
      "<li><b>Deposit:</b> " + esc(s.securityDepositLimit) + "</li>" +
      "<li><b>Return:</b> " + esc(s.depositReturnDays) + "</li>" +
      "<li><b>Nonpayment notice:</b> " + esc(s.evictionNoticeNonPayment) + "</li>" +
      "<li><b>Entry:</b> " + esc(s.entryNoticeHours) + "</li></ul>" +
      (s.generic ? "<p class=\"hint\">Full rules for this state are being added. The lease uses general clauses.</p>" : "");
  }

  function render() {
    var v = values();
    $("leasePreview").innerHTML = build(v);
    var yr = parseInt(v.yearBuilt, 10);
    $("leadNote").hidden = !(yr > 0 && yr < 1978);
    $("preview").classList.toggle("is-draft", !unlocked);
    document.body.classList.toggle("draft", !unlocked);
  }

  function updateButtons() {
    $("unlockBtn").textContent = unlocked ? "Print Clean Final PDF" : "Unlock Clean Final PDF ($9)";
  }

  function printPdf(draft) {
    var s = stateInfo($("state").value), oldTitle = document.title;
    document.title = s.name.replace(/ /g, "-") + "-Residential-Lease-Agreement-2027" + (draft ? "-DRAFT" : "");
    document.body.classList.toggle("draft", draft);
    var done = function () {
      document.title = oldTitle;
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }

  // Asks Gumroad whether this license key belongs to our product and is still paid.
  function verifyLicense(key) {
    var body = new URLSearchParams({ product_id: PRODUCT_ID, license_key: key, increment_uses_count: "false" });
    return fetch("https://api.gumroad.com/v2/licenses/verify", { method: "POST", body: body })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var p = data.purchase || {};
        return data.success === true && !p.refunded && !p.chargebacked && !p.disputed;
      });
  }

  function init() {
    var sel = $("state");
    ALL_STATES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.slug;
      o.textContent = s.name + (STATES[s.slug] ? "" : " (general terms)");
      sel.appendChild(o);
    });
    var locked = document.body.getAttribute("data-state");
    sel.value = locked || "texas";
    if (locked) { sel.disabled = true; $("changeState").hidden = false; }

    $("leaseForm").addEventListener("input", render);
    sel.addEventListener("change", function () { renderBadge(sel.value); render(); });
    $("leaseForm").addEventListener("submit", function (e) { e.preventDefault(); });

    $("draftBtn").addEventListener("click", function () { render(); printPdf(true); });
    $("unlockBtn").addEventListener("click", function () {
      if (unlocked) { render(); printPdf(false); return; }
      $("unlockMsg").textContent = ""; $("unlockMsg").className = "msg";
      window.open(CHECKOUT_URL, "_blank", "noopener");
      $("unlockModal").showModal();
      $("unlockCode").focus();
    });
    $("checkoutLink").href = CHECKOUT_URL;
    $("closeModal").addEventListener("click", function () { $("unlockModal").close(); });
    $("redeemBtn").addEventListener("click", function () {
      var code = $("unlockCode").value.trim(), msg = $("unlockMsg");
      if (!code) { msg.className = "msg err"; msg.textContent = "Enter the license key from your Gumroad receipt."; return; }
      msg.className = "msg"; msg.textContent = "Checking your key...";
      verifyLicense(code).then(function (valid) {
        if (!valid) {
          msg.className = "msg err"; msg.textContent = "That license key is not valid. Check your receipt and try again."; return;
        }
        unlocked = true;
        try { localStorage.setItem(STORE_KEY, "1"); } catch (e) {}
        msg.className = "msg ok"; msg.textContent = "Unlocked. Opening the clean PDF.";
        updateButtons(); render();
        $("unlockModal").close();
        printPdf(false);
      }).catch(function () {
        msg.className = "msg err"; msg.textContent = "Could not reach Gumroad. Check your internet and try again.";
      });
    });

    renderBadge(sel.value);
    updateButtons();
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
