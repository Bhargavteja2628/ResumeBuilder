# ResumeBuilder

A Resume Builder website that collects user details, automatically generates a formatted resume, and lets users preview and download it as a PDF.

## ✨ Features

- **Personal details** — name, phone, email, address, GitHub and LinkedIn URLs, and a photo upload
- **Summary** — a short professional summary
- **Employment history** — company, role, description, and start / end dates
- **Education** — add multiple entries, with education type, institution, dates, and GPA
- **Projects** — add multiple projects with title, description, and duration
- **Skills** — pick programming skills (HTML, CSS, JavaScript, Python, Java, C++, and more) and hardware skills, or add your own
- **2 resume templates** — choose Template 1 or Template 2
- **Preview & download** — generate the resume on the page, then download it as a PDF
- **Login / Register page** — login and register forms, including an OTP step on registration

## 🛠️ Built with

- HTML
- CSS
- JavaScript
- Font Awesome
- [html2pdf.js](https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.9.2/html2pdf.bundle.min.js) — for PDF download

No build step and no backend — it's a static front-end site.

## 🚀 How to run it

Open `index.html` in your browser to start, then open `resume.html` to build a resume.

Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/index.html in your browser.

## 📁 Files

- `index.html` / `login.css` / `login.js` — login and register pages
- `resume.html` / `resume.css` / `resume.js` — the resume form, preview, and PDF download
- `README.md` — this file

## 📫 Author

Kella Teja — https://github.com/Bhargavteja2628

## ☁️ Cross-device sync (Supabase) — setup pending

Code is ready; sync turns on after these one-time steps:

1. Create a free project at https://supabase.com
2. In the SQL Editor, run `SUPABASE-SETUP.sql` (creates `resumebuilder_data`
   with Row Level Security)
3. Project Settings → API: paste the Project URL + **anon public** key into
   `supabase-config.js` (never the service_role key), commit and push

Then account profile, saved resumes and the auto-saved draft sync per
signed-in email across devices. localStorage remains the offline fallback;
passwords are never synced. Until configured, the site works exactly as
before, local-only. Security note is in `SUPABASE-SETUP.sql`.

## 💳 Payments (Razorpay Pro ₹99) — setup pending

The "Go Pro ₹99" button is live in the UI. To accept payments:

1. Razorpay Dashboard → Settings → API Keys: paste the **Key ID**
   (`rzp_...`) into `razorpay-config.js`, commit and push
2. Add a small backend (e.g. Vercel serverless functions) that creates a
   Razorpay Order with the Key **Secret** (server-only), verifies
   `razorpay_signature` after checkout, and/or handles the
   `payment.captured` webhook — only then unlock Pro for that user

Until step 1 the button shows "Payment setup pending" and charges nothing.
The client handler alone never unlocks Pro.

## 📊 Analytics & SEO

Vercel Web Analytics script (`/_vercel/insights/script.js`) is on both
pages — enable it once in Vercel Dashboard → Project → Analytics.
`robots.txt` + `sitemap.xml` are in the repo root; canonical/Open Graph
tags are set on both pages.
