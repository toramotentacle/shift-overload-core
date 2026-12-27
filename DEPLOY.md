# Deploy ShiftOverload (`SOC Overload`) to Render

1. **Create a GitHub repository** (e.g. `toramotentacle/shift-overload-core`) and push `/Users/tobirahaman/hospitalist-sim/Overload-Core/`:
   ```bash
   cd /Users/tobirahaman/hospitalist-sim/Overload-Core
   git init && git branch -M main
   git add . && git commit -m "Initial Overload Core + SOC Overload 10-case AAA POC"
   git remote add origin https://github.com/<your-org>/shift-overload-core.git
   git push -u origin main
   ```
2. **Create Blueprint on Render:** Go to [dashboard.render.com](https://dashboard.render.com/) → **New → Blueprint** → select the repo. Render reads `render.yaml` automatically (`buildCommand: node --check serve.cjs && node check.cjs`, `healthCheckPath: /api/health`).
3. **Verify Live:** Open `https://<your-service>.onrender.com/api/health` (`{"ok":true,"engine":"overload-core","packs":1,"valid":true}`) and share `https://<your-service>.onrender.com/?pack=soc-overload`. *(Optional: attach a custom domain like `soc.eduovisual.com` or `shiftoverload.com` in Render → Settings → Custom Domains.)*
