# Web chat

A DeepSeek Harness interface plugin that adds a **Web chat** entry to the left
sidebar. Clicking it opens `https://chat.deepseek.com/` as a global, root-scoped
page in the main area, replacing the conversation column while keeping the app
frame. Sign in on the embedded page to use the web chat inside DSH.

The entry and page are registered through the Client slot service and are
disposed when the plugin is removed; unrelated sidebar entries and pages are
left unchanged. Back navigation uses the host layout service to return to the
conversation.

No credentials are collected or stored by this plugin. The embedded site owns
its own sign-in and session. If the site refuses to be embedded in a frame, the
web view will remain blank.
