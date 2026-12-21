# Solarix Mods

A sleek, interactive mod-sharing website with account creation and **admin-only uploads**.

Perfect for hosting on **GitHub Pages**.

---

## Features

- Dark, futuristic UI with particles, glowing orbs & glassmorphism
- Account creation + Sign in (browser localStorage)
- **Only the first account is Admin** and can upload mods
- Search, category filters, sorting
- Drag & drop uploads + download tracking
- Confetti on publish, toasts, fully responsive

---

## Host on GitHub Pages

### 1. Create a new repository on GitHub
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `solarix-mods` (or whatever you like)
3. Set it to **Public**
4. **Do not** check “Add a README” (we already have files)
5. Click **Create repository**

### 2. Push this project

Open a terminal in the folder that contains `index.html` and run:

```bash
# Replace YOUR_USERNAME and YOUR_REPO with your real values
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

When GitHub asks for a password, use a **Personal Access Token**  
(GitHub → Settings → Developer settings → Personal access tokens → Generate new token).

### 3. Turn on GitHub Pages
1. Go to your new repo on GitHub
2. Click **Settings** → **Pages** (left side)
3. Under **Source** choose **Deploy from a branch**
4. Branch: `main`   Folder: `/ (root)`
5. Click **Save**

Wait ~30–60 seconds. Your site will be live at:

```
https://YOUR_USERNAME.github.io/YOUR_REPO/
```

---

## Local preview

Open `index.html` directly, or run:

```bash
npx serve .
# or
python3 -m http.server 8080
```

---

## How accounts work

1. The **first account** created becomes the **Admin**.
2. Only the Admin can see the Upload button and publish mods.
3. Other accounts can sign up, browse, search and download.
4. Everything is stored in the browser’s localStorage (each visitor has their own data).

---

Made with ☀️ for Solarix Mods
