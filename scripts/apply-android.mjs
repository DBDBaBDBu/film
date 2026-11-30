// cap add android 직후 실행: 아이콘, 권한, 세로 고정, 갤러리 저장 플러그인, 서명키 적용
import fs from "fs";
import path from "path";

const A = "android/app/src/main";
const cp = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };

// 1) 아이콘
for (const d of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
  for (const f of ["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]) {
    cp(`assets/res/mipmap-${d}/${f}`, `${A}/res/mipmap-${d}/${f}`);
  }
}
fs.writeFileSync(`${A}/res/values/ic_launcher_background.xml`,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FBECCF</color>\n</resources>\n`);

// 2) 시작 화면 이미지 교체
for (const dir of fs.readdirSync(`${A}/res`)) {
  const p = `${A}/res/${dir}/splash.png`;
  if (dir.startsWith("drawable") && fs.existsSync(p)) cp("assets/splash.png", p);
}

// 3) 매니페스트: 권한 + 세로 고정
let m = fs.readFileSync(`${A}/AndroidManifest.xml`, "utf8");
m = m.replace('android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:screenOrientation="portrait"');
m = m.replace("</manifest>",
  `    <uses-permission android:name="android.permission.CAMERA" />\n` +
  `    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />\n` +
  `    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>`);
fs.writeFileSync(`${A}/AndroidManifest.xml`, m);

// 4) 상태바 검정
let s = fs.readFileSync(`${A}/res/values/styles.xml`, "utf8");
s = s.replace('<item name="android:background">@null</item>',
  '<item name="android:background">@null</item>\n        <item name="android:statusBarColor">#000000</item>\n        <item name="android:navigationBarColor">#000000</item>');
fs.writeFileSync(`${A}/res/values/styles.xml`, s);

// 5) 갤러리 저장 플러그인
cp("assets/native/MainActivity.java", `${A}/java/com/jun/film/MainActivity.java`);
cp("assets/native/MediaSaverPlugin.java", `${A}/java/com/jun/film/MediaSaverPlugin.java`);

console.log("apply-android 완료");
