# Security policy

| Version          | Support           |
| ---------------- | ----------------- |
| 0.1.x            | Yes, experimental |
| Earlier versions | No                |

Report vulnerabilities to **rfsbraz@gmail.com**, or use **Security > Report a vulnerability** on GitHub when that option is available. Do not post unfixed vulnerabilities in public issues or discussions.

Include reproduction steps, the affected version, and the impact. Do not send real credentials, personal documents, or Paperless access tokens. The aim is an initial reply within seven days; the time to a fix depends on severity and maintainer availability.

The extension uses Manifest V3, a locked-down content security policy, and no `eval` or `innerHTML` assignment. It does not ship runtime npm dependencies. CI scans the fetched Git history for secrets and audits development dependencies on pull requests, on `main`, and on a weekly schedule. A clean scan does not prove that every vulnerability is absent.
