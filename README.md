# Pavan Kalyan Edagottu — Portfolio

Personal portfolio of Pavan Kalyan Edagottu, Full Stack AI Engineer (SDE-1) at CoffeeBeans Consulting.

Live: https://pavan-kalyan-edagottu.netlify.app

## What's on the site
- **How I build**: one AI feature traced end to end, from the React chat UI through FastAPI, LangGraph agents and evals.
- **Work**: projects at CoffeeBeans Consulting, described by domain (client names are kept confidential).
- **Personal projects**: Stashlog, Nestify, Google OAuth login system, The Atelier, and earlier work.
- **Skills, education and credentials**.
- **Pavan AI**: a chat assistant (Netlify Function + Gemini) that answers questions from `netlify/functions/portfolioContext.js`.
- **Resume**: `assets/Pavan_Kalyan_Edagottu_Resume.pdf`.

## Stack
Plain HTML, CSS and JavaScript (no build step). Libre Franklin from Google Fonts, Font Awesome icons. Light and dark mode follow the visitor's system setting.

## Run locally
```
cp .env.example .env   # add GEMINI_API_KEY for the chat assistant
node dev-server.js     # http://localhost:8080
```
Opening `index.html` directly also works; only the chat assistant needs the dev server.

## Keeping it in sync
When the resume changes, update three places together: `index.html`, `netlify/functions/portfolioContext.js` and `assets/Pavan_Kalyan_Edagottu_Resume.pdf`.

## Contact
epavan162@gmail.com · +91 9490131185
