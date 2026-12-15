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

Open `login.html` in your browser to start, then open `resume.html` to build a resume.

Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/login.html in your browser.

## 📁 Files

- `login.html` / `login.css` / `login.js` — login and register pages
- `resume.html` / `resume.css` / `resume.js` — the resume form, preview, and PDF download
- `README.md` — this file

## 📫 Author

Kella Teja — https://github.com/Bhargavteja2628
