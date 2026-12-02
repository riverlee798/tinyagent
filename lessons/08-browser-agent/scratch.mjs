/** Lesson 08: browser tools (mock DOM) */

const page = { url: "about:blank", title: "Start", text: "" };
const browser = {
  navigate: ({ url }) => { page.url = url; page.title = `Page@${url}`; page.text = `<h1>Welcome</h1><button id="go">Go</button>`; return `navigated ${url}`; },
  click: ({ selector }) => {
    const needle = selector.startsWith("#") ? `id="${selector.slice(1)}"` : selector;
    if (!page.text.includes(needle)) return `no ${selector}`;
    page.text += "\n<!-- clicked -->";
    return `clicked ${selector}`;
  },
  extract: ({ selector }) => (selector === "title" ? page.title : page.text.slice(0, 120)),
};

let step = 0;
function mock() {
  if (step === 0) return '<tool_call>{"name":"navigate","arguments":{"url":"https://example.test"}}</tool_call>';
  if (step === 1) return '<tool_call>{"name":"click","arguments":{"selector":"#go"}}</tool_call>';
  if (step === 2) return '<tool_call>{"name":"extract","arguments":{"selector":"h1"}}</tool_call>';
  return "<final_answer>Browser flow complete (mock). Wire Playwright to browser.navigate/click for real pages.</final_answer>";
}

for (let i = 0; i < 5; i++) {
  const raw = mock();
  const fin = raw.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1];
  if (fin) { console.log(fin); break; }
  const call = JSON.parse(raw.match(/<tool_call>([\s\S]*?)<\/tool_call>/)[1]);
  console.log(call.name, "→", browser[call.name](call.arguments));
  step++;
}

