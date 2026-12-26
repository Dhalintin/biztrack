# Signing in, registration and platform administration

- `/login`: business sign-in using business ID, email and password.
- `/register`: create an isolated business and its owner account. A unique business ID and password of at least 12 characters are required. Successful registration opens the sales counter. The ID is shown during signup and is used for later sign-in.
- `/admin`: platform administrator sign-in, separate from business accounts. The directory lists every company with plan, team size, transaction count and status. Search filters names/IDs; Refresh reloads newly registered companies. Admin can create a business, change its plan and suspend/activate access.

The existing online test business remains:

```text
Business ID: acme
Email: owner@biztrack.demo
Password: demo-password
```

The platform administrator email/password are in the private local file `.data/access/platform-admin.txt`. This file is ignored by version control and excluded from the release package. The running server reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from environment settings. Restart the application after changing them, and set the same secrets on the hosting platform when deploying. Do not put these values in NEXT_PUBLIC variables or share the admin password with business staff.

Registration never accepts a plan or privileged role from the client. It creates a Free Trial owner workspace with no other company's records. MongoDB transactions and the unique slug index protect duplicate business creation. Passwords are stored as salted scrypt hashes, sign-in creates an HTTP-only session cookie, and business users cannot access the platform directory. Registration attempts are limited with shared MongoDB counters in online mode. Passwords are not queued in offline storage; sign-in and signup require a connection.

Registration does not send email verification or password-reset messages. Those delivery/account-recovery features require a configured email service before a broader public launch. A Free Trial is currently a plan label; automatic trial billing/enforcement is not implemented.

If unsynced sales remain on a device, finish synchronization before creating or switching to another account. Unfinished customer tabs remain scoped to their business/user. After account creation or sign-in, the app opens the workspace at `/`; signing out returns to `/login`.

## Counter behavior

The top navigation uses less surrounding space. Only the Sales counter heading and New customer action sit above the picker; extra progress/help headings are removed. Compact service buttons show name and price. Both the catalogue and order list scroll inside their allocated space, while Current order, total and Save remain visible. Customer tabs remain fixed along the bottom. On short keyboard-sized phone viewports, the bottom navigation is hidden temporarily; navigation remains available from the top menu.
