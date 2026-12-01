AIVORA OWNER BOOTSTRAP BACKEND — ONE-TIME SETUP
================================================

Purpose
-------
This small backend assigns the Firebase custom claim admin:true to ONE owner UID
that is stored in Render's private environment variables. It does not change your
main AIVORA website or its Firebase project.

SECURITY WARNING
----------------
- Never put the Firebase service-account JSON in GitHub, HTML, JavaScript, or chat.
- Add it only as a private Render environment variable.
- Keep BOOTSTRAP_ENABLED=false until you are ready to run the one-time operation.
- Use a long random BOOTSTRAP_SECRET and keep it private.
- After successful provisioning, immediately set BOOTSTRAP_ENABLED=false, remove
  BOOTSTRAP_SECRET and redeploy. The endpoint then returns 404.
- Do not expose or share the secret in screenshots.
- This is an admin-privilege operation. Only use it for the account you own.

RENDER WEB SERVICE SETTINGS
---------------------------
Repository: your separate AIVORA owner-bootstrap backend repository
Runtime: Node
Build Command: npm install
Start Command: npm start

Environment variables (Render → Environment):
1. FIREBASE_SERVICE_ACCOUNT_JSON = entire service-account JSON as compact JSON.
2. OWNER_UID = your own Firebase Authentication UID.
3. BOOTSTRAP_SECRET = a long random secret you create and keep private.
4. BOOTSTRAP_ENABLED = false initially.
5. NODE_VERSION = 20 (if Render asks for it).

FIREBASE SERVICE ACCOUNT
------------------------
Create/download a service-account key only from the Firebase project's service
account settings. It grants powerful project access. Never commit it to GitHub.
If you cannot confidently handle this credential, stop and ask for help from a
trusted adult/technical administrator rather than sharing the key.

ONE-TIME OPERATION
------------------
1. Deploy the backend with BOOTSTRAP_ENABLED=false.
2. Confirm GET https://YOUR-SERVICE.onrender.com/health returns {"ok":true,...}.
3. In Render Environment, set BOOTSTRAP_ENABLED=true and save/redeploy.
4. Send a POST request to:
   https://YOUR-SERVICE.onrender.com/bootstrap-owner
   with header:
   x-bootstrap-secret: YOUR_BOOTSTRAP_SECRET
   and an empty JSON body.
5. Confirm the response says the owner admin claim was assigned.
6. IMMEDIATELY set BOOTSTRAP_ENABLED=false, remove BOOTSTRAP_SECRET, save/redeploy.
7. In Firebase Authentication, sign out/in again or refresh the ID token.
8. The separate admin dashboard checks for the admin:true custom claim.

IMPORTANT LIMITATIONS
---------------------
This backend only provisions the owner claim. It does not implement general user
management, payment processing, Render start/stop controls, or maintenance display
on the public site. Those require separate, carefully secured integrations.
