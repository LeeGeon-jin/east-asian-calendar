# Android release signing secrets

The GitHub Actions workflow `.github/workflows/android-release.yml` builds a
signed release APK when you push a version tag such as `v0.1.0`. It attaches the
APK to the GitHub Release for that tag.

This repository does **not** ship a real release keystore. Create your own
keystore locally and store the following **repository secrets** (Settings →
Secrets and variables → Actions):

| Secret name | Contents |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 of the binary `.jks` / `.keystore` file (`base64 -w0 release.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias inside the keystore |
| `ANDROID_KEY_PASSWORD` | Key password (may match the keystore password) |

## Example: create a keystore (on your machine only)

```bash
keytool -genkeypair -v \
  -keystore east-asian-calendar-release.jks \
  -alias east-asian-calendar \
  -keyalg RSA -keysize 2048 -validity 10000

base64 -w0 east-asian-calendar-release.jks > keystore.b64
```

Paste `keystore.b64` into `ANDROID_KEYSTORE_BASE64`, and set the three password /
alias secrets to match.

## Version numbers

Tags must look like `v1.2.3`. The build derives both numbers from the tag, so a
newer tag always installs over an older one:

- `versionName`: `1.2.3`
- `versionCode`: `major × 1000000 + minor × 1000 + patch`, here `1002003`

Without a tag on the checked-out commit, the build uses the version in
`package.json`. Pass `-PversionTag=v1.2.3` to Gradle to set it by hand.

## Notes

- Do **not** commit the keystore or passwords.
- Debug APKs use the automatic Android debug key and need no secrets.
- F-Droid builds typically re-sign with the F-Droid key; keep this workflow for
  GitHub Releases / direct APK distribution.
