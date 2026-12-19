# 🐙 Git, Database, and Deployment Troubleshooting Log

## Part 1: Git & GitHub Headaches

### 1. Log Files and Images Being Tracked by Git

**Error:** `git status` showed `.log` files, `.png` files, and cache folders instead of just source code.

**Fix:** Created a comprehensive `.gitignore` file in the root directory, properly formatting it to ignore `__pycache__`, `db.sqlite3`, local logs, and images.

---

### 2. Permission Denied on Push (403 Error)

**Error:** `The requested URL returned error: 403` when trying to push to GitHub.

**Fix:** GitHub no longer accepts account passwords. Generated a Fine-grained Personal Access Token (PAT) with explicit Read and write permissions for "Contents" and used it as the password.

---

### 3. Divergent Branches

**Error:** `Updates were rejected because the remote contains work that you do not have locally.`

**Fix:** Used `git pull origin main --allow-unrelated-histories` to merge the GitHub-created files (like the README) with your local project before pushing.

---

## Part 2: Database Migration (SQLite to Supabase)

### 4. The Windows "Charmap" Encoding Crash

**Error:** `UnicodeEncodeError: 'charmap' codec can't encode character '\u270a'` (an emoji in your database). This crashed the export and closed the SQLite connection halfway through writing the file.

**Fix:** Ran `set PYTHONUTF8=1` in the terminal to force Windows to use UTF-8 encoding before running `dumpdata`.

---

### 5. The "Blind Windows" Fake Virtual Environment

**Error:** `ModuleNotFoundError: No module named 'rest_framework'` (and Django) even though `(menv)` was showing in the terminal.

**Fix:** Bypassed Windows PATH confusion by explicitly calling the environment's executable: `..\menv\Scripts\python.exe manage.py ...`

---

### 6. Foreign Key & Unique Constraint Violations during `loaddata`

**Error:** `psycopg2.errors.UniqueViolation` and `ForeignKeyViolation` regarding `authtoken_token`, `django_content_type`, and `admin_logentry`.

**Fix:** Re-exported the data excluding system tables (`--exclude contenttypes --exclude auth.permission --exclude authtoken.token --exclude admin.logentry`). Truncated the Supabase tables to clear out half-loaded data.

---

### 7. Supabase IPv6 Connection Error

**Error:** `could not translate host name "db.xxx.supabase.co" to address`

**Fix:** Switched the Supabase connection string in the environment variables from the "Direct Connection" (IPv6) to the "Session Pooler" (IPv4).

---

### 8. Duplicate Tables during Railway Deployment

**Error:** `psycopg2.errors.DuplicateTable: relation "django_content_type" already exists` (and later for your custom app tables).

**Fix:** Because the tables existed but the migration history was empty, we manually inserted the migration records into Supabase using the SQL Editor (`INSERT INTO django_migrations...`), tricking Django into skipping the table creation.

---

## Part 3: Railway Backend Deployment

### 9. Railpack Build Failure (Monorepo Issue)

**Error:** Railpack failed to prepare the build (because both `frontend` and `watchspect` were in the root).

**Fix:** Changed the Root Directory setting in Railway to `watchspect`.

---

### 10. The Endless `gunicorn: command not found` Loop

**Error:** `/bin/bash: line 1: gunicorn: command not found` and later `/app/.venv/bin/python: No module named gunicorn`.

**Fix:** Railway's builder was silently hitting a cache and skipping `pip install`. We added `NO_CACHE=1` to the variables, forced a rebuild, added a `Procfile` with `web: python -m gunicorn watchspect.wsgi:application --bind 0.0.0.0:$PORT`, and bypassed the UI Start Command.

---

### 11. Missing Static Files Configuration

**Error:** `django.core.exceptions.ImproperlyConfigured: You're using the staticfiles app without having set the STATIC_ROOT setting...`

**Fix:** Added `STATIC_ROOT = BASE_DIR / 'staticfiles'` and the `STORAGES` dictionary for WhiteNoise in `settings.py`.

---

### 12. Python Version Confusion

**Error:** You accidentally set `PYTHON_VERSION=6.1.1` (which is your Django version, not Python).

**Fix:** Changed the Railway variable to `PYTHON_VERSION=3.12.2` (since Django 6.1 requires Python 3.12+).

---

### 13. Port Mismatch (400 Bad Request / Domain Failure)

**Error:** Generating the Railway domain on port 8000 failed, and Gunicorn was actually listening on port 8080.

**Fix:** Deleted the public domain and re-generated it using port 8080.

---

## Part 4: Vercel Frontend Deployment

### 14. The 400 Bad Request (DisallowedHost)

**Error:** Django blocked the Railway URL with a 400 Bad Request.

**Fix:** Added the exact Railway URL to `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` in `settings.py`.

---

### 15. `[object Object]` Frontend Error

**Error:** The React app showed `[object Object]` instead of data. The Network tab showed a 404 because the frontend was making requests to the Vercel domain instead of Railway.

**Fix:** Found that `client.js` had `const BASE_URL = '/api'`. Changed it to `import.meta.env.VITE_API_URL || '/api'` and set the `VITE_API_URL` (with `/api` at the end) in Vercel's environment variables.

---

### 16. Security Leak (`DEBUG=True`)

**Error:** The 404 page exposed your Django code and settings because `DEBUG` was left on during troubleshooting.

**Fix:** Set `DEBUG=False` in Railway environment variables and redeployed.
