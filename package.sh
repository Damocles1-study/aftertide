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
余潮 · 白鹭计划 7.0   |   Apple 芯片 Mac，macOS 13 或更高
将「余潮」拖到 Applications，再从应用程序打开。此构建为本机临时签名，未做 Apple 公证。
唤醒白鹭 → 正式出航 → 观察初生表现 → 结束本航次 → 连续训练 → 正式出航。
白鹭训练 25,000 轮后会停下。按速度按钮可切换 1×、3×、8×。
点手动航图可查看数学推演、视觉识灯和救援支线。进度与策略仅保存在本机。
项目和演示视频 https://github.com/Damocles1-study/aftertide
NOTE
file=dist/Aftertide-7.0-arm64.dmg
hdiutil create -quiet -ov -format UDZO -volname '余潮 · 白鹭计划' -fs HFS+ -srcfolder "$work/image" "$file"
hdiutil verify -quiet "$file"
hdiutil attach -readonly -nobrowse -quiet -mountpoint "$work/mount" "$file"
trap 'hdiutil detach -quiet "$work/mount" && rm -rf "$work"' EXIT
codesign --verify --strict "$work/mount/余潮.app"
test "$(readlink "$work/mount/Applications")" = /Applications
diff -qr "$work/mount/余潮.app" 余潮.app
hdiutil detach -quiet "$work/mount"
trap 'rm -rf "$work"' EXIT
shasum -a 256 "$file"
