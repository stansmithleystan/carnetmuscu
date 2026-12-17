#!/usr/bin/env bash
# Construit carnet-muscu.ipa NON signé (à signer ensuite avec AltLoad / AltStore / Sideloadly).
# À lancer sur un Mac avec Xcode et CocoaPods installés, depuis la racine du projet.
set -euo pipefail

npm install
npx expo prebuild -p ios --clean

WS=$(ls -d ios/*.xcworkspace | head -1)
SCHEME=$(basename "$WS" .xcworkspace)

xcodebuild \
  -workspace "$WS" \
  -scheme "$SCHEME" \
  -configuration Release \
  -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -archivePath build/app.xcarchive \
  archive \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""

rm -rf build/Payload
mkdir -p build/Payload
cp -R build/app.xcarchive/Products/Applications/*.app build/Payload/
(cd build && rm -f carnet-muscu.ipa && zip -qr carnet-muscu.ipa Payload)

echo "IPA prêt : build/carnet-muscu.ipa"
