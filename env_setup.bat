npm ci
npx playwright install --with-deps
if not exist .env (
  copy .env.example .env
)
