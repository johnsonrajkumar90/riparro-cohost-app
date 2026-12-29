"""Point the generated android/app/build.gradle's release build at the upload key from gradle.properties."""
import re, sys
p = sys.argv[1]
s = open(p).read()
if 'COHOST_STORE_FILE' not in s:
    s = s.replace('signingConfigs {', '''signingConfigs {
        upload {
            storeFile file(COHOST_STORE_FILE)
            storePassword COHOST_STORE_PASSWORD
            keyAlias COHOST_KEY_ALIAS
            keyPassword COHOST_KEY_PASSWORD
        }''', 1)
    s = re.sub(r'(release\s*\{[^{}]*?)signingConfig signingConfigs\.debug', r'\1signingConfig signingConfigs.upload', s, count=1, flags=re.S)
open(p, 'w').write(s)
print('release build signed with the upload key')
