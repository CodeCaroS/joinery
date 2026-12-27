// The `screenReader` fixture of real.spec.js. On Windows it is Guidepup's own. On macOS Guidepup would quit
// VoiceOver and start it again for every test, and macOS often does not answer a start that follows a quit
// (`osascript ETIMEDOUT`). So VoiceOver starts once here and reads all examples.
import { screenReaderTest } from "@guidepup/playwright";
import { navigateVoiceOverToWebContent } from "@guidepup/playwright/lib/navigateVoiceOverToWebContent.js";
import { voiceOver } from "@guidepup/guidepup";
import { setTimeout as delay } from "node:timers/promises";

const WEBKIT = "org.webkit.Playwright";
/** How long to wait before each further try to start VoiceOver. */
const PAUSES = [5_000, 10_000, 20_000];
/** The way to the page takes about 15 seconds. */
const NAVIGATION_LIMIT = 60_000;
const STOP_LIMIT = 45_000;

async function start() {
  for (let i = 0; ; i++) {
    try { return await voiceOver.start({ capture: "initial" }); }
    catch (error) {
      if (i === PAUSES.length) throw error;
      console.log(`VoiceOver did not start (${error.cause?.cause?.message ?? error.message}), next try in ${PAUSES[i] / 1000} s`);
      await delay(PAUSES[i]);
    }
  }
}
/** Guidepup first waits for what VoiceOver is doing, which can take many minutes when it no longer answers. */
async function stop() {
  const limit = new AbortController();
  const stopped = voiceOver.stop().then(() => true);
  const done = await Promise.race([stopped, delay(STOP_LIMIT, false, { signal: limit.signal })]).finally(() => limit.abort());
  if (!done) throw new Error(`VoiceOver did not stop within ${STOP_LIMIT / 1000} s`);
}

/** Guidepup looks for the page in a loop without an end. When VoiceOver no longer answers, start it anew, once. */
async function navigate(page) {
  for (let i = 0; ; i++) {
    const way = navigateVoiceOverToWebContent({ voiceOver, page, applicationId: WEBKIT }).then(() => true);
    const limit = new AbortController();
    const arrived = await Promise.race([way, delay(NAVIGATION_LIMIT, false, { signal: limit.signal })]).finally(() => limit.abort());
    if (arrived) return;
    await stop();
    await way.catch(() => {}); // the loop ends as soon as VoiceOver is stopped
    if (i === 1) throw new Error(`VoiceOver did not reach the page within ${NAVIGATION_LIMIT / 1000} s, twice`);
    console.log("VoiceOver did not reach the page, starting it anew");
    await start();
  }
}

export const test = process.platform !== "darwin" ? screenReaderTest : screenReaderTest.extend({
  runningVoiceOver: [async ({}, use) => {
    await start();
    await use(voiceOver);
    await stop().catch(error => console.log(error.message)); // already stopped, or stuck: the worker ends anyway
  }, { scope: "worker", timeout: 6 * 60_000 }],
  screenReader: async ({ runningVoiceOver, page }, use) => {
    // What it said about the example before does not count for this one.
    await runningVoiceOver.clearSpokenPhraseLog();
    await runningVoiceOver.clearItemTextLog();
    runningVoiceOver.navigateToWebContent = () => navigate(page);
    await use(runningVoiceOver);
  },
});
