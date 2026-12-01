---
title: "Is an AI Receptionist GDPR Compliant? A Checklist for UK & EU Clinics"
seoTitle: "Is an AI Receptionist GDPR Compliant? UK & EU Clinics"
description: A plain-English GDPR checklist for UK and EU clinics using an AI receptionist or chatbot, covering health data, hosting, the EU AI Act and HIPAA.
date: 2026-11-30
category: AI
tags: [gdpr, ai receptionist, ai for clinics, patient data, hipaa]
faq:
  - q: "Is an AI receptionist GDPR compliant?"
    a: "No tool is compliant on its own. Compliance depends on how it is set up and used: a lawful basis, a data processing agreement with every provider, only the data you need, clear notices to patients, secure hosting in the right region, and a process for patient rights requests. Your clinic stays the data controller."
  - q: "Is health data allowed in an AI chatbot?"
    a: "Health data is special category data under GDPR, so it needs extra care and an additional legal condition. The safest design keeps the AI on admin tasks, so it does not need health details, and moves anything clinical to your team and secure systems."
  - q: "Do I need a DPIA for an AI receptionist?"
    a: "If the system processes health data or uses new technology in a way likely to affect patients, a Data Protection Impact Assessment is often required and is good practice anyway. It records the risks and how you reduced them."
  - q: "Do I need to tell patients they are talking to AI?"
    a: "Yes. Being open about it is part of GDPR transparency, and the EU AI Act requires that people are told when they are interacting with an AI system. A short line at the start of the chat or call is enough."
  - q: "What about US clinics and HIPAA?"
    a: "For US clinics, any vendor that handles protected health information on your behalf must sign a Business Associate Agreement. Use AI providers that offer a BAA, limit access and keep logs, and keep PHI out of any tool that does not."
---

*This is practical guidance, not legal advice. Your clinic remains responsible for its own compliance, so check your setup with your data protection officer or adviser.*

"Is it GDPR compliant?" is the first question clinic owners ask about an AI receptionist. The honest answer: **no product is compliant by itself.** Compliance comes from how it is built, configured and used. A careful setup can be; a careless one will not be, whatever the vendor's website says.

Here is the checklist I work through on every clinic build.

## 1. Know your roles

- **Your clinic is the data controller.** You decide why and how patient data is used.
- **The AI provider, hosting and SMS/WhatsApp services are processors.** They act on your instructions.
- **A developer who builds or maintains it** may also be a processor if they can access the data.

Every processor needs a written **data processing agreement** (Article 28). If a provider will not sign one, do not send patient data to it.

## 2. Keep the AI on admin, away from health data

Health information is **special category data** (Article 9) and needs an extra legal condition and extra care. The cleanest design avoids the problem:

- The AI answers admin questions: hours, prices, bookings, directions.
- Clinical questions, symptoms and medical history go to your team or a secure intake form, not into the chat.
- The AI is told not to ask for health details it does not need.

## 3. Collect the minimum

For a booking, the AI usually needs a name, contact details and a preferred time. That's it. Do not log full conversations forever "just in case". Set a **retention period** and delete automatically.

## 4. Choose the hosting region on purpose

- **UK clinics:** UK or EU hosting is the simplest. Transfers elsewhere need a valid mechanism, such as adequacy or the UK IDTA/Addendum.
- **EU clinics:** EU hosting, or a valid transfer mechanism such as the EU-US Data Privacy Framework or standard contractual clauses.
- Check where the **AI model** processes data, not just where your website is hosted. Many providers offer regional processing and "no training on your data" terms. Get them in writing.

## 5. Tell patients clearly

- Say at the start that they are talking to an **AI assistant**. The EU AI Act requires that people are told when they are interacting with an AI system.
- Link to your privacy notice, updated to mention the assistant, what it collects and why.
- **Phone AI:** tell callers before the conversation if calls are recorded or transcribed.

## 6. Do a DPIA

If the system touches health data or is new to your clinic, a **Data Protection Impact Assessment** is often required, and it is good practice anyway. It doesn't need to be long. Write down what data flows where, the risks, and how you reduced them.

## 7. Secure it properly

- AI API keys live on the server only, never in the browser. (See [how to add an AI chatbot without leaking your API key](/blog/add-ai-chatbot-to-wordpress/).)
- HTTPS everywhere, strong admin passwords and two-factor authentication.
- Rate limits, so nobody can abuse the chat or run up your bill.
- Access logs, and only the staff who need it can read conversations.

## 8. Handle patient rights

Patients can ask to see, correct or delete their data. Make sure you can find and export a patient's conversations, and delete them on request, across every tool involved.

## 9. Build in safety, not just compliance

- No medical advice from the AI, ever.
- Emergency wording routes to 999, 112 or your urgent line.
- One step to reach a human.
- Regular review of conversations the AI could not handle.

## For US clinics: HIPAA in one paragraph

Any vendor that creates, receives or stores protected health information for you must sign a **Business Associate Agreement**. Use AI and messaging providers that offer a BAA, enable the settings they require, limit and log access, and keep PHI out of any tool without one. As in Europe, the simplest protection is keeping the AI on admin tasks.

## The quick checklist

| ✓ | Item |
| --- | --- |
| ☐ | Data processing agreement (or BAA) with every provider |
| ☐ | AI limited to admin; no health details requested |
| ☐ | Minimal data, with a retention period and auto-delete |
| ☐ | UK/EU hosting or a valid transfer mechanism |
| ☐ | AI disclosure + updated privacy notice |
| ☐ | Call recording notice (voice AI) |
| ☐ | DPIA completed |
| ☐ | Keys server-side, 2FA, rate limits, access logs |
| ☐ | Process for access and deletion requests |
| ☐ | Emergency routing and human handover tested |

I build clinic automations with this checklist from day one. See [AI automation for clinics](/ai-automation-for-clinics/), or read what an [AI receptionist for dental practices](/blog/ai-receptionist-for-dental-practices/) can do once the foundations are right.
