# 🚀 Deploy Guide — Step by Step (₹0-800)

Total time: **30 minutes**. Cost: **domain only (~₹800)**.

---

## PART A: GitHub Pe Code Upload (10 min, ₹0)

### Step 1: GitHub account banao
1. Go to [github.com](https://github.com) → Sign up (free)
2. Username choose karo (e.g., `yourname`)

### Step 2: Nayi repository banao
1. Click **"+"** (top right) → **New repository**
2. Repository name: `moviehub`
3. Select **Public**
4. Click **Create repository**

### Step 3: Code upload karo

**Option 1: GitHub Website se (easy)**
1. Repo page pe → **"uploading an existing file"** link
2. Saare movie-app files drag & drop karo
3. **Commit changes** click karo

**Option 2: Git command se (terminal)**
```bash
cd movie-app
git init
git add .
git commit -m "MovieHub v1.0"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/moviehub.git
git push -u origin main
```

---

## PART B: Render.com Pe Deploy (10 min, ₹0)

### Step 1: Render account banao
1. Go to [render.com](https://render.com) → **Get Started for Free**
2. Sign up with **GitHub** (same account)

### Step 2: Nayi Web Service banao
1. Dashboard → **New +** → **Web Service**
2. **Connect your repo** → `moviehub` select karo
3. Settings:

```
Name:           moviehub        (ya jo pasand ho)
Region:         Singapore       (India ke liye best)
Branch:         main
Runtime:        Node
Build Command:  npm install
Start Command:  npm start
Instance Type:  Free            ← ₹0 wala plan
```

4. **Create Web Service** click karo

### Step 3: Wait karo (2-3 min)
```
→ Build hone do (green tick aayega)
→ URL mil jayega: https://moviehub.onrender.com
→ Uspe click karo — APP LIVE! 🎉
```

### Step 4: Test karo
```
✅ https://moviehub.onrender.com/health  → {"status":"ok"}
✅ https://moviehub.onrender.com         → App khulega
```

⚠️ **Free plan note:** Render free plan 15 min idle par sleep karta hai. Pehla load 30-50 sec le sakta hai. Yeh normal hai.

---

## PART C: Domain Khareedo (10 min, ~₹800)

### Step 1: Domain khareedo
Best sasta options:

| Site | Domain | Price (Year 1) |
|---|---|---|
| [BigRock](https://bigrock.in) | `.in` | ₹500-700 |
| [GoDaddy](https://godaddy.com) | `.in` | ₹600-800 |
| [Namecheap](https://namecheap.com) | `.in` | ₹700-900 |

**Tips:**
- `.in` lo (sasta, India ke liye best)
- Coupon Google karo: `"bigrock.in domain coupon"` (30-50% off milta hai)
- `.com` abhi mat lo (₹1200+, baad mein le lena)

### Step 2: Domain ko Render se connect karo
1. Render dashboard → apni service → **Settings** tab
2. Scroll down → **Custom Domains** section
3. **Add Custom Domain** → apna domain likho (e.g., `moviehub.in`)
4. Render DNS details dega:

```
Type:  CNAME
Name:  www
Value: moviehub.onrender.com
```

### Step 3: Domain registrar pe DNS set karo
1. Domain site (BigRock/GoDaddy) → **DNS Management**
2. Wahan upar wale CNAME record add karo
3. Save karo

### Step 4: Wait (15 min - 24 ghante)
```
→ DNS propagate hone do
→ SSL automatically ban jayega (Let's Encrypt)
→ https://moviehub.in LIVE! 🎉
```

---

## PART D: Google AdSense Apply (10 min, ₹0)

### Eligibility (pehle check karo):
```
✅ 15-20+ unique posts/pages
✅ Custom domain (₹0 wale free subdomain par approve NAHI hota)
✅ Policy-compliant content (hamara 100% legal hai ✅)
✅ Age 18+
```

### Apply kaise karo:
1. Go to [adsense.google.com](https://adsense.google.com)
2. Sign up with Google account
3. Website URL: `https://moviehub.in`
4. Details fill karo (address, name)
5. **Submit** → 1-4 hafta wait karo

### Approval ke baad:
1. AdSense dashboard → **Ads** → Create ad unit
2. Code copy karo
3. Apne `public/index.html` mein `<head>` ke baad paste karo
4. Deploy (GitHub pe push karo → Render auto-deploy)
5. Ads dikhne shuru! 💰

---

## 🛠️ Common Problems + Solutions:

| Problem | Solution |
|---|---|
| Render build fail | Check logs — Node version `>=18` chahiye |
| Site slow/halts | Free plan sleep karta hai — normal hai |
| Domain se nahi khul raha | DNS propagate hone mein 24 ghante lagte hain |
| AdSense rejected | 15+ pages + custom domain + traffic chahiye, 2-3 baar try karo |
| API limit | Render free plan 100GB bandwidth/month — enough for start |

---

## ✅ Launch Checklist:

```
□ GitHub repo ready
□ Render deploy — URL working
□ Domain khareeda
□ DNS set — custom domain working
□ Instagram/YouTube channel banao
□ Content posting shuru (CONTENT-CALENDAR.md dekho)
□ AdSense apply (15 din baad)
□ Pehla ad revenue! 💰
```
