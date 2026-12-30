#!/bin/zsh
set -eu
cd "$(dirname "$0")"
node build.js
bundle='余潮.app/Contents'
mkdir -p "$bundle"/{MacOS,Resources}
# Small previews avoid decoding all four full town paintings simultaneously.
for port in town monastery saltport lantern; do
 sips -Z 540 -s format jpeg "art/$port.webp" --out "$bundle/Resources/$port-preview.jpg" >/dev/null
done
cp src/Info.plist "$bundle/Info.plist"

temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
mkdir "$temp/Tide.iconset"
clang -fobjc-arc -framework Cocoa src/icon.m -o "$temp/icon"
"$temp/icon" "$temp/Tide.iconset"
iconutil -c icns "$temp/Tide.iconset" -o "$bundle/Resources/Tide.icns"
clang -arch arm64 -mmacosx-version-min=13 -Os -fobjc-arc -framework Cocoa -framework WebKit src/main.m -o "$bundle/MacOS/Aftertide"
# Finder can attach metadata to a newly generated bundle in iCloud Documents.
# Remove only Finder metadata from this build product before local signing.
if xattr -p com.apple.FinderInfo 余潮.app >/dev/null 2>&1; then
  xattr -d com.apple.FinderInfo 余潮.app
fi
codesign --force --sign - 余潮.app
codesign --verify --strict 余潮.app
node -e "const fs=require('fs');function size(p){return fs.readdirSync(p,{withFileTypes:true}).reduce((sum,f)=>sum+(f.isDirectory()?size(p+'/'+f.name):fs.lstatSync(p+'/'+f.name).size),0)}const app=size('余潮.app'),project=size('.');console.log({app,project});if(app>800000000||project>950000000)throw Error('超出项目存储预算')"
