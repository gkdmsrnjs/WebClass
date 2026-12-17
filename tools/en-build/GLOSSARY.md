# Pentech English version: glossary and rules

## Hard rules
- Translate ONLY what the Korean says. Do not add facts, claims, numbers, benefits or adjectives that are not in the Korean.
- Company facts come from pentech.kr public material. Where the official English site (reference texts in ../eng_ref/*.txt) already has a good English rendering of the same sentence, prefer its wording, but fix obvious grammar errors and never import facts that our Korean page does not state.
- Keep in Korean (do NOT translate): YouTube video titles (tv__title, tv__tag text inside the Oksangnam TV video list), partner company names and partner addresses, the company street addresses (they contain "서해구", which must stay exactly as written).
- Never include the CEO's personal phone/email.
- Use commas, not middle dots (·). Avoid em dashes.
- Keep all HTML markup, classes, ids, hrefs, data-* attributes and the `<i class="sq-dot" ...></i>` square dot at the end of big headings. Only text changes.
- Big headings: sentence case, short. The square dot replaces the final period, so do not add a "." before it.
- Tone: confident, plain, B2B (apartment management offices, building owners). American spelling.
- Numbers and units stay as in Korean (e.g. 21, 92, 2004). Korean counters: 건 → (drop or "patents"), 곳 → "partners"/"sites" by context, 년 → year.

## Names
| Korean | English |
|---|---|
| ㈜펜테크 / 펜테크 | Pentech Co., Ltd. (first/formal) / Pentech |
| 루프가드 | Roof Guard (label caps: ROOF GUARD) |
| 월터가드 | Wallter Guard (WALLTER GUARD) |
| 펜터가드 | Penter Guard (PENTER GUARD) |
| 로드가드 | Road Guard (ROAD GUARD) |
| 폴리우레아 | Polyurea |
| 에어레카 | AIREKA |
| 에어레카 PROJECT 50 | AIREKA PROJECT 50 |
| 옥상남TV | Oksangnam TV |
| 기술공법 | Technology (menu) / construction method(s) (in sentences) |
| 공법 | method / construction method |
| 시공 | construction / application / installation (by context) |
| 하자 | defect(s) |
| 협약사 | partner contractor(s) / partners |
| 협약 | partnership |
| 시공 상담 | consultation |
| 견적 | quote |
| 무료 AI 진단 | free AI diagnosis |
| 시방서 | specification |
| 특허 | patent; 상표 trademark; 환경표지 eco-label; 인증 certification |
| 차열 | heat-reflective / heat-shielding |
| 방수 | waterproofing |
| 도막 | coating film / membrane |
| 하도 / 중도 / 상도 | primer / intermediate coat / top coat |
| 지하주차장 | underground parking garage |
| 미끄럼방지 | anti-slip |
| 아파트 단지 | apartment complex |
| 관리사무소 | management office |
| 부위 | area (roof, exterior wall, floor) |
| 회사 개요 | Overview |
| CEO 인사말 | CEO's Message |
| 자주 묻는 질문 | FAQ |
| 자료 다운로드 | Downloads |
| 기업부설연구소 | Corporate R&D Center |

## Output format
Write a JSON file: a list of `[korean_html_snippet, english_html_snippet]` pairs. They are applied in order, as exact raw-string replacements on the English copy of the page (which is the Korean page with only asset paths changed). Each Korean snippet must occur in that file; it may include surrounding tags so you can reorder words around inline tags like `<em>`, `<b>`, `<br>`. Replacing a whole element's inner HTML at once is fine and often best. A snippet that occurs several times is replaced everywhere (all occurrences), which is fine for repeated labels.

Shared menu/footer strings are already handled by shared.json (applied AFTER your pairs, exact whole-text-node / whole-attribute matches only). Don't repeat them unless they are part of a larger snippet.

Remember attributes: alt, aria-label, title, placeholder, meta content, and Korean inside data-* attributes and `<title>`.
