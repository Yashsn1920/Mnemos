export default defineBackground(() => {
  console.info("Mnemos embedding spike background ready");
  if (import.meta.env.DEV) {
    void browser.tabs.create({ url: browser.runtime.getURL("/test.html") });
  }
});
