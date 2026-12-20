/* states-data.js — shared state rules for the lease engine.
   Schema per state (add new states to STATES keyed by slug):
   { name, slug, code, securityDepositLimit, depositReturnDays, evictionNoticeNonPayment,
     lateFeeRule, entryNoticeHours, governingLaw, mandatoryDisclosures: [string, ...] }
   Rules change; verify against current statutes before relying on them. */

var FEDERAL_LEAD = {
  warning: "Housing built before 1978 may contain lead-based paint. Lead from paint, paint chips, and dust can pose health hazards if not managed properly. Lead exposure is especially harmful to young children and pregnant women. Before renting pre-1978 housing, landlords must disclose the presence of known lead-based paint and/or lead-based paint hazards in the dwelling. Tenants must also receive a federally approved pamphlet on lead poisoning prevention."
};

/* All 50 states (name, slug, USPS code) — used for the selector and link grid. */
var ALL_STATES = "Alabama:AL,Alaska:AK,Arizona:AZ,Arkansas:AR,California:CA,Colorado:CO,Connecticut:CT,Delaware:DE,Florida:FL,Georgia:GA,Hawaii:HI,Idaho:ID,Illinois:IL,Indiana:IN,Iowa:IA,Kansas:KS,Kentucky:KY,Louisiana:LA,Maine:ME,Maryland:MD,Massachusetts:MA,Michigan:MI,Minnesota:MN,Mississippi:MS,Missouri:MO,Montana:MT,Nebraska:NE,Nevada:NV,New Hampshire:NH,New Jersey:NJ,New Mexico:NM,New York:NY,North Carolina:NC,North Dakota:ND,Ohio:OH,Oklahoma:OK,Oregon:OR,Pennsylvania:PA,Rhode Island:RI,South Carolina:SC,South Dakota:SD,Tennessee:TN,Texas:TX,Utah:UT,Vermont:VT,Virginia:VA,Washington:WA,West Virginia:WV,Wisconsin:WI,Wyoming:WY"
  .split(",").map(function (p) {
    var a = p.split(":");
    return { name: a[0], code: a[1], slug: a[0].toLowerCase().replace(/ /g, "-") };
  });

/* Complete entries. Append further states below in batches using the same schema. */
var STATES = {
  texas: {
    name: "Texas", slug: "texas", code: "TX",
    securityDepositLimit: "No statutory cap on the amount.",
    depositReturnDays: "30 days after the tenant surrenders the premises, with an itemized list of deductions (Tex. Prop. Code §92.103). The tenant must give a written forwarding address.",
    evictionNoticeNonPayment: "3 days' written notice to vacate before filing an eviction suit, unless the lease sets a different period (Tex. Prop. Code §24.005).",
    lateFeeRule: "A late fee may be charged only if the written lease provides for it, only after rent is unpaid 2 full days past the due date, and it must be reasonable. A fee of 12% of monthly rent (buildings of 4 units or fewer) or 10% (more than 4 units) is presumed reasonable (§92.019).",
    entryNoticeHours: "No statutory minimum; the lease should state the notice period. 24 hours is customary.",
    governingLaw: "Texas Property Code, Chapter 92 (Residential Tenancies) and Chapter 24",
    mandatoryDisclosures: [
      "Flood Disclosure (§92.0135): Landlord discloses whether the dwelling is located in a 100-year floodplain and whether it has flooded in the last five years. Landlord's answer: ______________________.",
      "Parking and Towing Rules (§92.0131): Landlord's written parking rules are attached or stated in this Lease, and any vehicle towing is subject to the Texas Occupations Code.",
      "Emergency Contact (§92.020): Landlord provides a telephone number, answered or monitored 24 hours a day, for reporting emergencies and repair needs.",
      "Tenant Remedies Notice (§92.056): Tenant's right to repair-and-deduct and other remedies are governed by Subchapter B of Chapter 92 and are not waived by this Lease.",
      "Security Devices (Subchapter D): Landlord will provide required door and window locks, keyed deadbolts, and peepholes, and will rekey within 7 days after a tenant turnover.",
      "Smoke Alarms (Subchapter F): Landlord will install and test smoke alarms; Tenant will replace batteries as needed and may not disable an alarm.",
      "Ownership and Management (§92.201): On request, Landlord will disclose the record owner of the property and the name and address of the management company."
    ]
  },
  california: {
    name: "California", slug: "california", code: "CA",
    securityDepositLimit: "One month's rent for most landlords (Cal. Civ. Code §1950.5, effective July 1, 2024). Small landlords (natural persons or LLCs owning no more than two properties with four or fewer units total) may charge up to two months' rent.",
    depositReturnDays: "21 days after the tenant vacates, with an itemized statement and receipts for deductions over $125.",
    evictionNoticeNonPayment: "3-day notice to pay rent or quit, excluding Saturdays, Sundays and court holidays (Cal. Code Civ. Proc. §1161(2)).",
    lateFeeRule: "Late fees must be stated in the lease and must be a reasonable estimate of the landlord's actual damages (Cal. Civ. Code §1671). Local rent-control rules may add limits.",
    entryNoticeHours: "24 hours' written notice, except in an emergency or when the tenant agrees (Cal. Civ. Code §1954).",
    governingLaw: "California Civil Code §§1940–1954.05 and 1950.5, and Code of Civil Procedure §1161",
    mandatoryDisclosures: [
      "Megan's Law Notice (Civ. Code §2079.10a): Information about registered sex offenders is available to the public at www.meganslaw.ca.gov.",
      "Mold Disclosure (Health & Safety Code §26147): Landlord will disclose any known mold exceeding permissible exposure limits or that poses a health threat.",
      "Bed Bug Disclosure (Civ. Code §1954.603): Landlord provides written information about bed bugs and how to report them.",
      "Pest Control Notice (Civ. Code §1940.8): Landlord will give the required notice before applying pesticides.",
      "Smoking Policy (Civ. Code §1947.5): The smoking policy for the property is: ______________________.",
      "Tenant Protection Act Notice (Civ. Code §1946.2 and §1947.12): If the unit is covered by statewide just-cause eviction and rent-cap rules, the required notice is attached. If exempt, the exemption is stated here: ______________________.",
      "Demolition Permit, Ordnance Location and Flood Hazard disclosures: Landlord discloses any known pending demolition permit, former military ordnance within one mile, and flood-zone status where applicable."
    ]
  },
  florida: {
    name: "Florida", slug: "florida", code: "FL",
    securityDepositLimit: "No statutory cap on the amount.",
    depositReturnDays: "15 days if there is no claim on the deposit; if the landlord intends to claim any part, written notice by certified mail within 30 days (Fla. Stat. §83.49).",
    evictionNoticeNonPayment: "3-day notice to pay or vacate, excluding Saturdays, Sundays and legal holidays (Fla. Stat. §83.56(3)).",
    lateFeeRule: "No statutory cap; a late fee must be stated in the written lease and should be reasonable.",
    entryNoticeHours: "At least 12 hours' notice is presumed reasonable; the tenant may not unreasonably withhold consent (Fla. Stat. §83.53).",
    governingLaw: "Florida Residential Landlord and Tenant Act, Fla. Stat. Chapter 83, Part II",
    mandatoryDisclosures: [
      "Security Deposit Disclosure (§83.49(2)): Landlord will hold the deposit in a Florida banking institution, in a non-interest-bearing or interest-bearing account, and will disclose the institution's name and address: ______________________.",
      "Radon Gas Notice (§404.056): Radon is a naturally occurring radioactive gas that, when accumulated in a building in sufficient quantities, may present health risks to persons who are exposed to it over time. Levels of radon that exceed federal and state guidelines have been found in buildings in Florida. Additional information regarding radon and radon testing may be obtained from your county health department.",
      "Landlord Contact (§83.50): Landlord's name and address, or the name and address of the person authorized to receive notices and demands, appear on page one of this Lease.",
      "Flood Disclosure (§83.50(2)): For leases longer than one year, Landlord discloses whether Landlord knows of flood damage to the dwelling and whether flood insurance claims or federal flood assistance have been received: ______________________.",
      "Utilities and Fees: Any utility, service, or administrative charge payable by Tenant is stated in this Lease."
    ]
  },
  "new-york": {
    name: "New York", slug: "new-york", code: "NY",
    securityDepositLimit: "One month's rent (N.Y. Gen. Oblig. Law §7-108, HSTPA 2019).",
    depositReturnDays: "14 days after the tenant vacates, with an itemized statement of any deductions.",
    evictionNoticeNonPayment: "14-day written demand for rent before a nonpayment proceeding may begin (N.Y. RPAPL §711).",
    lateFeeRule: "A late fee may not be charged until rent is 5 days late and may not exceed the lesser of $50 or 5% of the monthly rent (N.Y. Real Prop. Law §238-a).",
    entryNoticeHours: "No statewide minimum; reasonable notice. 24 hours is customary and is required for some New York City entries.",
    governingLaw: "New York Real Property Law, General Obligations Law §7-108, and RPAPL Article 7",
    mandatoryDisclosures: [
      "Flood History Disclosure (Real Prop. Law §231-b): Landlord discloses whether the premises or building has been subject to flooding in the last five years: ______________________.",
      "Bed Bug History (New York City): For NYC units, Landlord discloses the building's bed bug infestation history for the preceding year.",
      "Window Guards (New York City): Landlord will install window guards on request and for units where a child 10 or younger lives.",
      "Sprinkler System Disclosure: Landlord discloses whether the unit has a maintained sprinkler system: ______________________.",
      "Rent Stabilization and Rent-Regulation Notice: If the unit is rent regulated, the registered legal rent and the required rider are attached.",
      "Smoking Policy: Landlord's smoking policy for the building is: ______________________."
    ]
  },
  illinois: {
    name: "Illinois", slug: "illinois", code: "IL",
    securityDepositLimit: "No statewide cap. Chicago and Cook County ordinances add rules for deposits and interest.",
    depositReturnDays: "Itemized statement within 30 days of move-out, and any refund within 45 days after the statement (765 ILCS 710).",
    evictionNoticeNonPayment: "5-day written notice demanding rent before an eviction case may be filed (735 ILCS 5/9-209).",
    lateFeeRule: "For buildings with 6 or more units, a late fee may not exceed $10 per month for the first $1,000 of rent plus 5% of rent above $1,000 (765 ILCS 730/4.5). No general cap for smaller buildings; Chicago's RLTO sets its own rules.",
    entryNoticeHours: "No statewide statute; reasonable notice. Chicago requires 2 days' notice. 48 hours is customary elsewhere.",
    governingLaw: "Illinois Landlord and Tenant Act, 765 ILCS 705 et seq., and applicable local ordinances",
    mandatoryDisclosures: [
      "Smoke and Carbon Monoxide Detectors (Smoke Detector Act and Carbon Monoxide Alarm Detector Act): Landlord provides working alarms; Tenant will test them and replace batteries as needed.",
      "Utility Payment Disclosure (765 ILCS 740): If a utility serving the unit is billed to a common area or another unit, Landlord has disclosed that arrangement in writing.",
      "Landlord Retaliation: Under 765 ILCS 720, Landlord may not retaliate against Tenant for good-faith complaints to a government agency.",
      "Bed Bug Information: Landlord provides information about bed bug prevention and reporting as required by Illinois and local law.",
      "Illinois Lead Poisoning Prevention: Landlord complies with the Illinois Lead Poisoning Prevention Act where applicable."
    ]
  }
};
