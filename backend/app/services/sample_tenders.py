"""Realistic sample procurement tenders for instant exploration and demonstration."""

from typing import Any

SAMPLE_TENDERS: dict[str, dict[str, Any]] = {
    "smart-solar-highway": {
        "filename": "NIT_Smart_Solar_Highway_Lighting_2026.pdf",
        "title": "Design, Supply & Installation of Smart LED & Solar Street Lighting Network (Phase II)",
        "issuing_authority": "Pune Smart City Development Corporation Ltd. (PSCDCL)",
        "reference_number": "PSCDCL/INFRA/2026-27/NIT-104",
        "category": "Infrastructure & Clean Energy",
        "page_count": 14,
        "raw_text": (
            "[Page 1]\n"
            "PUNE SMART CITY DEVELOPMENT CORPORATION LTD. (PSCDCL)\n"
            "NOTICE INVITING E-TENDER (NIT No: PSCDCL/INFRA/2026-27/NIT-104)\n"
            "Name of Work: Design, Supply, Installation, Testing, Commissioning and 5-Year Comprehensive Maintenance "
            "of 1,850 IoT-Enabled Smart LED & Hybrid Solar Streetlights across Arterial Corridors (Phase II).\n"
            "Estimated Project Cost: INR 14.80 Crore (inclusive of GST)\n"
            "Earnest Money Deposit (EMD): INR 14,80,000 (Online e-Payment / Bank Guarantee). 100% EMD exemption for valid MSEs registered under Udyam for electrical/solar category.\n"
            "Pre-Bid Meeting: 22 December 2026 at 11:30 AM IST (PSCDCL Conference Hall / Hybrid Video Link)\n"
            "Last Date & Time for Bid Submission: 08 January 2027 up to 03:00 PM IST\n"
            "Bid Validity: 120 days from the date of technical bid opening.\n"
            "Completion Period: 9 Months for Supply & Commissioning + 60 Months O&M.\n\n"
            "[Page 4]\n"
            "SECTION 3: BIDDER ELIGIBILITY CRITERIA\n"
            "1. Average Annual Financial Turnover during the last 3 financial years (FY 2023-24, 2024-25, 2025-26) must be at least INR 10.00 Crore, certified by a Chartered Accountant with UDIN.\n"
            "2. Similar Work Experience: Completed at least 1 similar Smart Street Lighting / Solar Illumination project of value >= INR 8.00 Crore OR 2 projects of >= INR 5.00 Crore each for Govt/PSU/Urban Local Bodies in the last 5 years.\n"
            "3. Valid Class-A Electrical Contractor License and ISO 9001:2015 + ISO 14001 certifications.\n"
            "4. Net Worth must be positive in all last 3 financial years; Consortium/JV up to maximum 2 partners permitted.\n\n"
            "[Page 7]\n"
            "SECTION 5: MANDATORY DOCUMENTS IN COVER-1 (TECHNICAL BID)\n"
            "- Scanned copy of EMD receipt / Udyam MSME Exemption Certificate\n"
            "- Certificate of Incorporation, PAN, and active GST Registration\n"
            "- CA-certified Turnover & Net Worth Statement with UDIN (last 3 FYs)\n"
            "- Work Completion Certificates & Work Orders from Government/PSU clients\n"
            "- Valid Class-A Electrical Contractor License\n"
            "- OEM Authorization Letter (MAF) for Smart LED Luminaires & LoRaWAN Controllers\n"
            "- Notarized Non-Blacklisting & Integrity Pact Affidavit on INR 500 Stamp Paper\n\n"
            "[Page 11]\n"
            "SECTION 8: COMMERCIAL RISKS, PENALTIES & PAYMENT TERMS\n"
            "Payment Terms: 60% on material delivery & inspection, 25% on commissioning, 15% released against 5-year Performance Bank Guarantee (PBG) of 5% of contract value.\n"
            "Liquidated Damages: Delay in commissioning attracts 0.5% penalty per week up to maximum 10% of contract value.\n"
            "SLA Penalty (O&M): Uptime below 98% per month incurs INR 250 per non-functional pole per day.\n"
            "Disqualification Clause 8.4: Missing UDIN on CA certificate or conditional/unsealed price bids shall result in summary rejection without clarification."
        ),
        "analysis": {
            "work_summary": (
                "Turnkey design, supply, installation, IoT integration, and 5-year maintenance of 1,850 Smart LED and "
                "hybrid solar streetlights along arterial city corridors in Pune."
            ),
            "plain_english_brief": (
                "You are bidding to install 1,850 smart connected solar/LED streetlights within 9 months and then keep them "
                "running at 98%+ uptime for 5 years. Payment is milestone-based, and MSMEs get full EMD waiver if registered "
                "for the matching electrical/solar NIC code."
            ),
            "scope_highlights": [
                "1,850 IoT-enabled LED & hybrid solar streetlights with central command integration",
                "9-month supply & commissioning timeline followed by 5-year O&M SLA",
                "JV / Consortium allowed up to 2 partners to combine technical & financial strength",
                "5% Performance Bank Guarantee required post-award",
            ],
            "estimated_value": "INR 14.80 Crore",
            "estimated_value_numeric": 148000000.0,
            "currency": "INR",
            "emd_amount": "INR 14,80,000 (Online / Bank Guarantee)",
            "emd_exemption_notes": "100% EMD exemption available for valid Udyam-registered MSEs under relevant electrical/solar category.",
            "submission_deadline": "08 January 2027, 03:00 PM IST",
            "submission_deadline_iso": "2027-01-08T15:00:00",
            "pre_bid_date": "22 December 2026, 11:30 AM IST",
            "bid_validity_days": "120 days from technical bid opening",
            "completion_period": "9 Months Installation + 60 Months O&M",
            "eligibility_criteria": [
                {
                    "id": "elig-1",
                    "title": "Annual Turnover >= INR 10.00 Cr",
                    "category": "Financial",
                    "detail": "Average annual turnover over FY 2023-24, 2024-25, and 2025-26 must be at least INR 10 Cr with CA-UDIN certificate.",
                    "met": False,
                },
                {
                    "id": "elig-2",
                    "title": "Similar Smart Lighting Experience",
                    "category": "Technical Experience",
                    "detail": "1 completed Govt/PSU project >= INR 8 Cr OR 2 projects >= INR 5 Cr each in the last 5 years.",
                    "met": False,
                },
                {
                    "id": "elig-3",
                    "title": "Class-A Electrical License & ISO",
                    "category": "Certifications",
                    "detail": "Valid Class-A Electrical Contractor License plus ISO 9001:2015 and ISO 14001 certifications.",
                    "met": False,
                },
                {
                    "id": "elig-4",
                    "title": "Positive Net Worth (3 Years)",
                    "category": "Financial",
                    "detail": "Positive net worth in all last 3 audited financial years (JV up to 2 partners allowed).",
                    "met": False,
                },
            ],
            "required_documents": [
                {"id": "doc-1", "name": "EMD Payment Receipt or Udyam MSE Exemption", "mandatory": True, "notes": "Cover-1 Technical Bid", "ready": False},
                {"id": "doc-2", "name": "CA Turnover & Net Worth Certificate (with UDIN)", "mandatory": True, "notes": "Missing UDIN causes instant rejection", "ready": False},
                {"id": "doc-3", "name": "Govt/PSU Work Completion Certificates", "mandatory": True, "notes": "Signed by Executive Engineer or equivalent", "ready": False},
                {"id": "doc-4", "name": "Valid Class-A Electrical Contractor License", "mandatory": True, "notes": "Must remain valid through bid validity", "ready": False},
                {"id": "doc-5", "name": "OEM Manufacturer Authorization Form (MAF)", "mandatory": True, "notes": "Required for LED luminaires & LoRaWAN nodes", "ready": False},
                {"id": "doc-6", "name": "Non-Blacklisting & Integrity Pact Affidavit", "mandatory": True, "notes": "Notarized on INR 500 Stamp Paper", "ready": False},
            ],
            "risk_flags": [
                {
                    "id": "risk-1",
                    "title": "Summary Rejection for Missing UDIN on CA Certificate",
                    "severity": "high",
                    "clause_reference": "Clause 8.4 (Page 11)",
                    "explanation": "Bids lacking a valid UDIN on financial certificates are rejected outright without a chance to cure.",
                    "mitigation": "Verify CA UDIN online on the ICAI portal before uploading Cover-1 PDFs.",
                },
                {
                    "id": "risk-2",
                    "title": "Strict 98% Monthly O&M Uptime SLA Penalty",
                    "severity": "medium",
                    "clause_reference": "Section 8 (Page 11)",
                    "explanation": "Every non-functional pole beyond 2% downtime incurs INR 250/day deduction over 60 months.",
                    "mitigation": "Factor spare luminaires (3-5% buffer) and automated fault alerts into your O&M pricing.",
                },
                {
                    "id": "risk-3",
                    "title": "0.5%/Week Liquidated Damages on 9-Month Build",
                    "severity": "medium",
                    "clause_reference": "Section 8 (Page 11)",
                    "explanation": "Supply chain delays on IoT controllers could trigger up to 10% contract value penalty.",
                    "mitigation": "Lock OEM delivery SLAs in writing and raise utility-clearance timeline dependencies in Pre-Bid.",
                },
            ],
            "go_no_go_score": 81,
            "go_no_go_verdict": "Strong Go",
            "decision_rationale": (
                "High-margin municipal clean-energy opportunity with clear milestone payments (60% on delivery), MSME EMD waiver, "
                "and 2-partner JV flexibility. Main risks are strict UDIN compliance and 5-year O&M uptime penalties."
            ),
            "payment_terms": "60% on delivery & inspection, 25% on commissioning, 15% post-commissioning against 5% PBG.",
            "recommended_questions": [
                "Are MSE startups exempt from prior turnover as well as EMD?",
                "What happens if CA UDIN is missing on financial statements?",
                "Summarize the payment milestones and O&M SLA penalties.",
            ],
        },
    },
    "hospital-diagnostics-supply": {
        "filename": "RFP_District_Hospital_MRI_CT_Supply.pdf",
        "title": "Supply, Installation & Turnkey Commissioning of 1.5T MRI & 64-Slice CT Scanners",
        "issuing_authority": "State Medical Services & Infrastructure Corporation (SMSIC)",
        "reference_number": "SMSIC/MED-EQP/2026/882",
        "category": "Healthcare & Medical Equipment",
        "page_count": 19,
        "raw_text": (
            "[Page 1]\n"
            "STATE MEDICAL SERVICES & INFRASTRUCTURE CORPORATION (SMSIC)\n"
            "E-TENDER REFERENCE: SMSIC/MED-EQP/2026/882\n"
            "Scope of Work: Supply, Installation, RF Shielding, Turnkey Site Preparation, and 7-Year CMC of 3 Units of 1.5 Tesla MRI and 4 Units of 64-Slice CT Scanners across District Hospitals.\n"
            "Estimated Tender Value: INR 28.50 Crore\n"
            "EMD Required: INR 57,00,000 (2% of estimated value via Bank Guarantee or RTGS; NO EMD exemption for traders/distributors).\n"
            "Submission Deadline: 29 December 2026, 02:00 PM IST\n"
            "Pre-Bid Conference: 16 December 2026, 12:00 PM IST\n"
            "Completion Period: 120 Days from Letter of Award.\n\n"
            "[Page 6]\n"
            "ELIGIBILITY & TECHNICAL QUALIFICATION\n"
            "1. Bidder must be an OEM or Authorized Sole Indian Subsidiary/Distributor with direct OEM backing and minimum INR 40 Crore annual medical equipment turnover.\n"
            "2. Minimum 10 similar MRI/CT installations functioning satisfactorily in NABH/Govt hospitals over the past 3 years.\n"
            "3. AERB Type Approval, USFDA or European CE (MDR) certification mandatory.\n\n"
            "[Page 14]\n"
            "RISKS & COMMERCIAL TERMS\n"
            "Payment Terms: 70% after installation & clinical acceptance; 20% after 90 days stable operation; 10% retained until end of Year 1.\n"
            "Zero-Downtime Guarantee: Liquidated damages of INR 15,000 per day if uptime falls below 95%.\n"
            "Tight 120-Day Turnkey Window: Includes civil RF shielding works at 7 separate hospital locations simultaneously; delays forfeit 10% PBG."
        ),
        "analysis": {
            "work_summary": (
                "Turnkey supply, civil RF-shielding site preparation, installation, and 7-year Comprehensive Maintenance "
                "Contract (CMC) for three 1.5T MRI and four 64-Slice CT scanners across district hospitals."
            ),
            "plain_english_brief": (
                "Large medical imaging contract requiring both equipment supply and civil room shielding across 7 hospitals "
                "in just 120 days. Traders do NOT get EMD exemption, and 70% of payment only arrives after clinical sign-off."
            ),
            "scope_highlights": [
                "3x 1.5 Tesla MRI systems + 4x 64-Slice CT scanners",
                "Includes turnkey civil & RF-shielding site preparation",
                "120-day delivery & commissioning across 7 district locations",
                "7-year Comprehensive Maintenance Contract (CMC) included",
            ],
            "estimated_value": "INR 28.50 Crore",
            "estimated_value_numeric": 285000000.0,
            "currency": "INR",
            "emd_amount": "INR 57,00,000 (2% via BG / RTGS)",
            "emd_exemption_notes": "No EMD exemption permitted for traders or distributors under this tender.",
            "submission_deadline": "29 December 2026, 02:00 PM IST",
            "submission_deadline_iso": "2026-12-29T14:00:00",
            "pre_bid_date": "16 December 2026, 12:00 PM IST",
            "bid_validity_days": "180 days",
            "completion_period": "120 Days Turnkey + 7 Years CMC",
            "eligibility_criteria": [
                {
                    "id": "elig-1",
                    "title": "OEM or Sole Authorized Subsidiary",
                    "category": "Legal",
                    "detail": "Direct OEM or sole authorized Indian subsidiary with minimum INR 40 Cr annual medical turnover.",
                    "met": False,
                },
                {
                    "id": "elig-2",
                    "title": "10 Installed MRI/CT References",
                    "category": "Technical Experience",
                    "detail": "At least 10 functional installations in NABH or Govt hospitals over the last 3 years.",
                    "met": False,
                },
                {
                    "id": "elig-3",
                    "title": "AERB + USFDA / CE MDR Approval",
                    "category": "Certifications",
                    "detail": "Mandatory AERB Type Approval along with USFDA or European CE (MDR) compliance.",
                    "met": False,
                },
            ],
            "required_documents": [
                {"id": "doc-1", "name": "INR 57 Lakh EMD BG / RTGS Proof", "mandatory": True, "notes": "No trader exemption", "ready": False},
                {"id": "doc-2", "name": "AERB, USFDA / CE MDR Certificates", "mandatory": True, "notes": "Model-specific regulatory certificates", "ready": False},
                {"id": "doc-3", "name": "10 Hospital Satisfactory Performance Letters", "mandatory": True, "notes": "From NABH / Govt Medical Superintendents", "ready": False},
                {"id": "doc-4", "name": "OEM Direct Back-to-Back Support Undertaking", "mandatory": True, "notes": "Covers 7-year spare parts guarantee", "ready": False},
                {"id": "doc-5", "name": "Audited Financial Statements (3 Years)", "mandatory": True, "notes": "Must verify INR 40 Cr threshold", "ready": False},
            ],
            "risk_flags": [
                {
                    "id": "risk-1",
                    "title": "Aggressive 120-Day Multi-Site Turnkey Deadline",
                    "severity": "high",
                    "clause_reference": "Page 14",
                    "explanation": "Importing 7 imaging systems and finishing civil RF shielding in 120 days risks 10% PBG forfeiture.",
                    "mitigation": "Request 180-day timeline or site-handover-linked clock during the 16 Dec Pre-Bid.",
                },
                {
                    "id": "risk-2",
                    "title": "High Working Capital Lock-in (INR 57L EMD + Backloaded Payment)",
                    "severity": "high",
                    "clause_reference": "Page 1 & Page 14",
                    "explanation": "Zero payment on delivery; 70% triggers only after full installation and clinical acceptance.",
                    "mitigation": "Model 4-month financing cost into bid price or propose 40% against LC on port delivery.",
                },
                {
                    "id": "risk-3",
                    "title": "INR 15,000/Day Uptime Penalty Below 95%",
                    "severity": "medium",
                    "clause_reference": "Page 14",
                    "explanation": "Helium boil-off or coil failure delays can rapidly erode CMC profitability.",
                    "mitigation": "Station regional service engineers within 4 hours of district clusters.",
                },
            ],
            "go_no_go_score": 58,
            "go_no_go_verdict": "High Risk - Review",
            "decision_rationale": (
                "High ticket size (INR 28.5 Cr), but severe cash-flow lock-in, no trader EMD exemption, and an aggressive 120-day "
                "7-site turnkey window make this viable only for Tier-1 OEMs with ready stock."
            ),
            "payment_terms": "70% post-installation & clinical acceptance, 20% after 90 days operation, 10% after Year 1.",
            "recommended_questions": [
                "Why is the 120-day delivery window considered high risk?",
                "Can traders claim EMD exemption on this tender?",
                "What regulatory approvals are mandatory to qualify?",
            ],
        },
    },
    "cloud-soc-modernization": {
        "filename": "RFP_GovCloud_SOC_Cybersecurity_2026.pdf",
        "title": "Managed Cloud Migration & 24x7 Security Operations Center (SOC) Modernization",
        "issuing_authority": "National Digital Governance Directorate (NDGD)",
        "reference_number": "NDGD/IT-SEC/RFP-2026/41",
        "category": "IT, Cloud & Cybersecurity",
        "page_count": 11,
        "raw_text": (
            "[Page 1]\n"
            "NATIONAL DIGITAL GOVERNANCE DIRECTORATE (NDGD)\n"
            "RFP No: NDGD/IT-SEC/RFP-2026/41\n"
            "Work Description: Migration of 28 citizen-facing workloads to MeitY-empanelled Cloud and setup of 24x7 Managed SOC & SIEM for 36 months.\n"
            "Estimated Contract Value: INR 9.20 Crore\n"
            "EMD Amount: INR 1,84,000 (Exempt for DPIIT Startups & MSMEs).\n"
            "Bid Submission Last Date: 18 January 2027 at 05:00 PM IST\n"
            "Quality-cum-Cost Based Selection (QCBS): 70% Technical Score / 30% Commercial Score.\n\n"
            "[Page 5]\n"
            "ELIGIBILITY CRITERIA\n"
            "1. Minimum 5 years in IT Managed Services / Cybersecurity with average turnover >= INR 6 Crore.\n"
            "2. CERT-In Empanelled Security Auditor OR ISO 27001:2022 + CMMI Level 3 certified.\n"
            "3. At least 2 completed Cloud Migration + SOC projects for BFSI or Government in last 4 years.\n\n"
            "[Page 9]\n"
            "CRITICAL TERMS & RISKS\n"
            "Data Residency Clause 9.1: All telemetry logs and backups must strictly remain in Indian Tier-3+ data centers.\n"
            "Resource Lock-in: Named SOC Lead & Cloud Architect cannot be replaced during first 12 months without 1% monthly fee deduction."
        ),
        "analysis": {
            "work_summary": (
                "End-to-end migration of 28 citizen-facing applications onto MeitY-empanelled cloud infrastructure and "
                "operation of a 24x7 Managed SOC & SIEM platform for 36 months."
            ),
            "plain_english_brief": (
                "A 3-year cybersecurity and cloud operations contract evaluated under 70/30 QCBS (technical strength matters "
                "more than lowest price). Startups and MSMEs get full EMD waiver, provided you hold ISO 27001 and India data residency."
            ),
            "scope_highlights": [
                "Migrate 28 citizen-facing apps with zero-downtime cutover plan",
                "24x7 Managed SOC, SIEM & incident response for 36 months",
                "70:30 QCBS scoring rewards strong technical proposals",
                "Full EMD exemption for DPIIT Startups & MSMEs",
            ],
            "estimated_value": "INR 9.20 Crore",
            "estimated_value_numeric": 92000000.0,
            "currency": "INR",
            "emd_amount": "INR 1,84,000 (Exempt for MSME/DPIIT Startups)",
            "emd_exemption_notes": "Full EMD waiver for valid Udyam MSMEs and DPIIT-recognized startups.",
            "submission_deadline": "18 January 2027, 05:00 PM IST",
            "submission_deadline_iso": "2027-01-18T17:00:00",
            "pre_bid_date": "28 December 2026, 03:00 PM IST",
            "bid_validity_days": "90 days",
            "completion_period": "36 Months Managed Contract",
            "eligibility_criteria": [
                {
                    "id": "elig-1",
                    "title": "5 Years IT/Cyber Experience & INR 6 Cr Turnover",
                    "category": "Financial",
                    "detail": "Minimum 5 years in IT Managed Services / Cybersecurity with average annual turnover >= INR 6 Crore.",
                    "met": False,
                },
                {
                    "id": "elig-2",
                    "title": "ISO 27001:2022 + CMMI L3 or CERT-In",
                    "category": "Certifications",
                    "detail": "CERT-In empanelment OR active ISO 27001:2022 and CMMI Level 3 certification.",
                    "met": False,
                },
                {
                    "id": "elig-3",
                    "title": "2 BFSI / Govt Cloud + SOC Case Studies",
                    "category": "Technical Experience",
                    "detail": "2 completed cloud migration + SOC contracts for BFSI or Government within the past 4 years.",
                    "met": False,
                },
            ],
            "required_documents": [
                {"id": "doc-1", "name": "DPIIT Startup / MSME Certificate or EMD", "mandatory": True, "notes": "Required for fee exemption", "ready": False},
                {"id": "doc-2", "name": "ISO 27001:2022 / CERT-In Certificates", "mandatory": True, "notes": "Must be valid on submission date", "ready": False},
                {"id": "doc-3", "name": "Signed CVs of Named SOC Lead & Cloud Architect", "mandatory": True, "notes": "Subject to 12-month lock-in", "ready": False},
                {"id": "doc-4", "name": "Technical Proposal & Migration Architecture Deck", "mandatory": True, "notes": "Carries 70% QCBS weightage", "ready": False},
            ],
            "risk_flags": [
                {
                    "id": "risk-1",
                    "title": "12-Month Key Personnel Lock-In Penalty",
                    "severity": "medium",
                    "clause_reference": "Clause 9 (Page 9)",
                    "explanation": "Replacing the named SOC Lead or Cloud Architect within year 1 deducts 1% of monthly billing.",
                    "mitigation": "Obtain signed retention commitments and nominate backup L2 specialists.",
                },
                {
                    "id": "risk-2",
                    "title": "Strict Indian Data Residency Requirement",
                    "severity": "low",
                    "clause_reference": "Clause 9.1 (Page 9)",
                    "explanation": "Any SaaS SIEM storing telemetry outside India violates compliance.",
                    "mitigation": "Use MeitY-empanelled India regions for all log storage and SOC tooling.",
                },
            ],
            "go_no_go_score": 87,
            "go_no_go_verdict": "Strong Go",
            "decision_rationale": (
                "Favorable 70:30 QCBS scoring, low EMD with startup waiver, and balanced commercial terms make this an "
                "attractive multi-year recurring revenue bid."
            ),
            "payment_terms": "Quarterly managed service billing post-migration milestone sign-off.",
            "recommended_questions": [
                "How does the 70/30 QCBS evaluation work?",
                "What happens if our SOC Lead leaves within 12 months?",
                "Are startups exempt from the EMD?",
            ],
        },
    },
}
