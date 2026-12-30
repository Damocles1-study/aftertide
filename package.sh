#!/bin/zsh
set -eu
cd "$(dirname "$0")"
./build.sh
mkdir -p dist
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/image" "$work/mount"
ditto 余潮.app "$work/image/余潮.app"
ln -s /Applications "$work/image/Applications"
cat > "$work/image/先读我.txt" <<'NOTE'
余潮 · 鹭书 10.0   |   Apple 芯片 Mac，macOS 13 或更高
将「余潮」拖到 Applications，再从应用程序打开。此构建为本机临时签名，未做 Apple 公证。
回车出航。WASD 或点水面操船。靠近竹筏后拖回雾渡。M 海图，空格破浪，Q 唤潮，R 修船。
J 翻开鹭书，1–3 改选漂蚌，T 切换日汊和月汊。V 显示实飞像素视野，B 调度四港商船。Shift 收帆。分潮汊按 E 修拆闸门。按 F 看白鹭同场试飞。Esc 可返回四港行旅。
点手动航图可查看数学推演、视觉识灯和救援支线。进度与策略仅保存在本机。
此前的公开版本 https://github.com/Damocles1-study/aftertide
NOTE
file=dist/Aftertide-10.0-arm64.dmg
hdiutil create -quiet -ov -format UDZO -volname '余潮 · 鹭书' -fs HFS+ -srcfolder "$work/image" "$file"
hdiutil verify -quiet "$file"
hdiutil attach -readonly -nobrowse -quiet -mountpoint "$work/mount" "$file"
trap 'hdiutil detach -quiet "$work/mount" && rm -rf "$work"' EXIT
codesign --verify --strict "$work/mount/余潮.app"
test "$(readlink "$work/mount/Applications")" = /Applications
diff -qr "$work/mount/余潮.app" 余潮.app
hdiutil detach -quiet "$work/mount"
trap 'rm -rf "$work"' EXIT
shasum -a 256 "$file"
