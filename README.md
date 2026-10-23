# RedfishWeb

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.21.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Automatic deployment (cPanel / explicit FTPS)

The [deployment workflow](.github/workflows/deploy.yml) builds and publishes on
pushes to `main`. It can also be run from **Actions > Deploy website via FTPS >
Run workflow**. The workflow must be committed and pushed before it can run.

In the repository on GitHub, open **Settings > Secrets and variables > Actions >
New repository secret** and create:

| Secret | Value |
| --- | --- |
| `FTP_SERVER` | `ftp.redfishelectricsolar.com` (hostname only) |
| `FTP_USERNAME` | The hosting FTP account username |
| `FTP_PASSWORD` | The FTP account password |

Rotate any password previously shared in a chat before saving it as a secret.
Never commit credentials, `env`, `.env`, or server logs. No password is stored
in the workflow. Transfers use explicit FTPS on port 21 with certificate
verification; this is not SFTP.

### Destination and scope

The FTP account must enter directly into `public_html`: `/` in FTP is the
website root, not the hosting account home directory. The workflow checks for
an existing `index.html` and `api/` before uploading.

- Angular output from `dist/redfish-web/browser/` goes to `/`.
- The versioned backend source is [php/](php/), not the local `api/` copies.
  Only `contact.php`, `contact-simple.php`, and the three PHPMailer source
  files are uploaded to `/api/`.
- Existing `.htaccess`, `env`, `.env`, logs, and other server files are preserved.
  The workflow never deletes remote files. Old hashed JavaScript/CSS bundles
  remain available to visitors with an older page open.
- API and frontend assets upload before `index.html`. This is not an atomic
  deployment; a failed transfer may leave some files updated. Check the failed
  step and rerun after correcting the cause.

The server must already route `/api/contact/` to `/api/contact.php` and retain
its working mail configuration. The workflow deliberately does not replace
server rewrite rules or environment configuration. To change those, update the
hosting configuration separately.

After upload, the workflow compares the public homepage with the built
`index.html` and checks `/api/contact/?health=1` for `ok: true`. A stale CDN
response, incorrect routing, certificate error, or failed transfer fails the
deployment explicitly. The health check does not send email; test one real
form submission separately to validate email delivery and the Ads event.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
