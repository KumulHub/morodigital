# Moro Digital Consultancy

**Technology • Data • Innovation**

**Connect • Innovate • Grow**

Moro Digital is an independent digital consultancy based in Papua New Guinea, providing practical digital, technology, data and media support. The consultancy aims to make useful technology more accessible, help organisations improve their digital capabilities, and support responsible innovation.

## Founder and Professional Profile

**Sakias Moro**  
Digital Creator • Digital Consultant • Freedom Advocate

Advocating for freedom, empowering communities through information, and promoting transparency and accountability.

Sakias Moro is a Papua New Guinea-based digital creator and consultant with interests in technology, data, digital communications and community empowerment. His work is guided by truth, fairness, independent thinking and the public interest.

## About Moro Digital

Moro Digital provides online consultancy and support services for individuals, small businesses, organisations and communities in Papua New Guinea. Its focus is on practical solutions that can be delivered responsibly and scaled as resources allow.

## Business Objectives

- Make reliable IT support and technology guidance more accessible to organisations in Papua New Guinea.
- Help businesses organise, validate and manage their data more effectively.
- Support safer and more responsible use of digital systems.
- Promote practical networking, cloud-readiness and cybersecurity improvements.
- Explore AI, automation and other emerging technologies for real business productivity.
- Contribute to Papua New Guinea's broader digital development and technology capabilities.

## Services and Capabilities

- **Digital Consultancy:** Practical guidance for organisations adopting and improving digital tools, workflows and online services.
- **SME Support:** Administrative guidance and application assistance for business setup, including support with IPA registration processes, TIN application preparation and professional business profiles. Government approvals and certificates are issued only by the relevant authorities and are not guaranteed.
- **IT Support and Maintenance:** Computer troubleshooting, hardware maintenance, software installation, upgrades and technical support.
- **Networking Solutions:** Network installation assistance, Wi-Fi configuration, connectivity troubleshooting and network maintenance.
- **Data Management:** Data collection, entry, validation, organisation, processing and digital record management.
- **Cybersecurity:** Basic security assessments, endpoint protection, account security, backup planning and security awareness.
- **AI and Automation:** AI assistants, intelligent agents, workflow automation and business productivity solutions.
- **Cloud Infrastructure Support:** Cloud readiness, storage management, backup planning and infrastructure consultancy.
- **Online Marketing and Media Services:** Digital communications, online marketing support and marketing performance analysis.

## Website Features

- Responsive, mobile-friendly HTML, CSS and vanilla JavaScript design
- Accessible navigation and semantic page structure
- Clear service, SME support and capability sections
- Live read-only WordPress newsroom feed
- Data workflow and responsible technology information
- Enquiry form that opens the visitor's email application
- Integrated Moro Digital AI assistant backed by a Cloudflare Worker
- WhatsApp contact link and back-to-top navigation

## Project Structure

```text
.
├── .github/
│   ├── agents/moro-digital.agent.md     # Repository implementation agent instructions
│   ├── copilot-instructions.md          # Shared coding and accessibility guidelines
│   └── workflows/
│       ├── agent-ready.yml              # CI validation checks
│       └── wordpress-draft.yml          # Manual approval-safe WordPress draft workflow
├── index.html                           # Main website content and page structure
├── style.css                            # Visual system, layout and responsive styles
├── script.js                            # Navigation, newsroom feed, enquiry form and AI assistant
├── logo.png                             # Moro Digital logo
└── README.md                            # Project and business overview
```

## Technology

This project uses:

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts
- Cloudflare Worker (AI assistant backend)
- WordPress.com REST API (public newsroom feed and optional draft workflow)
- Git and GitHub Pages

No framework or build step is currently required.

## Running the Website Locally

Clone the repository and open `index.html` in a browser:

```bash
git clone https://github.com/KumulHub/morodigital.git
cd morodigital
```

For a local server, from the project directory run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## AI Assistant & WordPress Integration

- **AI Assistant:** Requests from the website widget are sent directly to the Moro Digital Cloudflare Worker endpoint (`API_URL` in `script.js`). No API keys are stored in the browser or committed to this repository.
- **Newsroom Feed:** Published stories are fetched client-side from the public read-only WordPress.com REST API v1.1 for `morodigitalconsultancy.wordpress.com`.
- **WordPress Draft Workflow:** `.github/workflows/wordpress-draft.yml` can be run manually (`workflow_dispatch`) to create unpublished drafts. It requires a `WORDPRESS_COM_TOKEN` secret configured in **Settings → Secrets and variables → Actions**.

## Contact

- **Location:** Port Moresby, Papua New Guinea
- **Phone / WhatsApp:** [+675 78336234](https://wa.me/67578336234)
- **Email:** [laiamsakiasmoro@gmail.com](mailto:laiamsakiasmoro@gmail.com)
- **GitHub:** [KumulHub](https://github.com/KumulHub)
- **WordPress:** [morodigitalconsultancy.wordpress.com](https://morodigitalconsultancy.wordpress.com)

## Contributing

Contributions that improve the website's accuracy, accessibility or maintainability are welcome.

1. Fork the repository.
2. Create a descriptive branch.
3. Make and test your changes.
4. Commit the changes.
5. Submit a pull request.

---

© Moro Digital Consultancy. Technology, data and innovation for Papua New Guinea.
