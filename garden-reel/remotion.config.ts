import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(96);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(1);

// 雲端環境下載不到 Remotion 自己的瀏覽器，改用已經裝好的那一個；一般電腦沒有這個檔案，就照 Remotion 的預設
const cloudBrowser = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(cloudBrowser)) Config.setBrowserExecutable(cloudBrowser);
