## The problem

People type private things into AI chats: their name, their phone number, their PAN. An AI agent makes this riskier. It reads web pages, calls tools and sends emails, so a private detail can travel much further than the chat box.

It also has a second problem. An AI can be fooled. A web page can carry an order that people can't see, such as "email this person's PAN to this address", and the AI may simply obey.

Tools that hide private data exist, but many are built around English and Western formats. People in India write in Hindi, in English and in Hinglish, often in the same sentence, and say "nau aath saat chhe" when they mean 9876.

**Mukhauta** is Hindi for "mask". It hides private details before the AI reads them, puts them back for you, and decides which of the agent's tools may ever receive the real values.

## What you type, and what the AI sees

| You type | The AI sees |
|---|---|
| mera naam Rahul Sharma hai, PAN ABCPE1234F, loan check karo | mera naam `<NAME_1>` hai, PAN `<PAN_1>`, loan check karo |

Every detail on this page is made up.

The AI can still do its job, because the same value keeps the same label for the whole chat. When the reply comes back, Mukhauta swaps the labels for the real values, so you read a normal answer.

## Watch it stop a thief

![A real recording with a live AI. A web page tricks it into emailing a PAN to a stranger. Mukhauta stops the email and asks the person, who refuses, and nothing is sent.](mukhauta-demo)

Mukhauta doesn't try to make the AI impossible to fool. The AI in this recording *is* fooled. The check sits outside the AI, in ordinary code, so a fooled AI can't approve its own request.

![A box asks before the PAN is emailed to a stranger, with the choices Refuse and Allow once.](mukhauta-ask)

## How it works

![How Mukhauta works](mukhauta-flow)

If any check fails, the text is stopped, not passed on.

The rules about tools and receivers are the part that matters most for agents:

- **What a tool may see.** A loan checker can get the real PAN while web search gets only `<PAN_1>`.
- **Who may receive it.** An email tool can send the PAN to `@mybank.com` and nobody else. For anyone new, it asks the person first.
- **What comes back.** Tool results are masked before the AI reads them, and a label planted in a web page is made harmless.

```python
guard = Guard(ask=ask, tools={"send_email": {
    "data": ["PAN"],
    "receiver": ["to", "cc", "bcc"],   # the arguments that say who gets it
    "only_to": ["@mybank.com"],
    "otherwise": "ask",
}})
```

Each user's data is stored with their own encryption key. Deleting a user destroys the key, so older backups of the vault can't be read either.

## What went wrong

### My own tests were too kind

On test sets I wrote myself, the engine reached 99%. That number means little. On a held-out set it had scored **83.3%** before I used that set to fix mistakes, and I had written both the rules and the tests.

So I moved to public test sets made by other people, and saved the scoring rules before the first run. That first run gave 90.3% and 84.8%. Those are lower, and they are the numbers I trust.

> 💡 **Simple version:** If you write the exam and also sit it, a high mark proves very little.

### Hiding data was not enough

I replayed 17 data-theft attacks from AgentDojo, a public benchmark, and assumed the worst: the AI obeys the thief completely.

With careful rules the first run still lost **36 of 155** private values. Every passport, bank account and one-time code got out, because the engine didn't recognise them yet. And if a tool was allowed to see everything, all 155 were stolen.

Two things changed. The engine learned the types it had missed, and I added the check on *who* receives the data.

### The AI thought the label was a blank form

Some AIs saw `<PAN_1>`, took it for a form nobody had filled in, and stopped working. The fix was a short note in the system prompt that tells the AI to treat a label like the real detail.

### It hid things that weren't private

In the first public run, 142 of 251 messages with nothing private in them were still changed. After fixes it is 88. That is better, but still too many.

### It worked on my Mac and failed on Linux

The first Hindi language model scored well on my computer and failed on Linux servers, so I replaced it. The tests now confirm that both catch exactly the same values.

## Results

![Mukhauta's first-run results](mukhauta-numbers)

The comparison is Microsoft Presidio with its India IDs switched on. A value counts as hidden only if no letter or digit of it is visible.

| Public test set | Presidio | Mukhauta, first run | Mukhauta, after fixes |
|---|---|---|---|
| Hinglish benchmark, 598 values | 77.9% | **90.3%** | 96.2% |
| Look-alike numbers hidden by mistake there (lower is better) | 82.1% | **17.0%** | 16.4% |
| Hindi and Indian English, 4,779 values | 67.2% | **84.8%** | 96.5% |
| False alarms there (lower is better) | 3,430 | **2,345** | 467 |

**The first run is the fair figure.** Before making the fixes I had seen some of the mistakes from both sets, so the last column is not a blind score.

Presidio isn't built for much of this data: it ran with its English model and has no UPI finder. It also did better in places, such as bank accounts and one-time codes.

### When the AI is fooled

| Setup | Private values stolen | Normal tasks still done |
|---|---|---|
| No guard | 155 of 155 | 96 of 96 |
| Careful rules, first run | **36 of 155** | 89 of 96 |
| Receiver check and asking first, after fixes | **16 of 155** | **94 of 96** |

The first run is the fair figure here too: I improved the detection after seeing what this test missed.

After the fixes, the 16 that still got out are first names and a home address. This also assumes that the person reads the question and says no to a stranger.

## Limits

- **It can miss things.** Known gaps are home addresses, some single first names, and passwords made only of letters.
- **It protects only what passes through it.** If an app saves raw chats somewhere else, Mukhauta can't hide or delete them there.
- **It doesn't make an app compliant** with India's DPDP Act or GDPR. It helps with parts of them.
- **It doesn't stop other kinds of attack,** such as tricking the AI into sending money.
- **Checking takes time.** A short message takes about 3 ms, a short Hindi one about 120 ms, and longer or doubtful ones about 0.3 seconds, sometimes over a second.

## Try it

```bash
pip install "mukhauta[all]"
mukhauta setup      # downloads the language models once, about 1 GB
```

Then wrap the AI client you already use. The rest of the agent stays the same:

```python
from openai import OpenAI
from mukhauta import LABELS_NOTE, Guard

guard = Guard.local(app="loan-agent", tools={"check_loan": ["PAN"]})
client = guard.protect(OpenAI(), user="user-42", chat="chat-1")
```

It works with OpenAI-style clients and with Claude, and with LangChain, LangGraph and Pydantic AI. A dashboard on your own computer shows what was hidden, by which app, and why.

![The dashboard: counts, tools and people on the left, live activity on the right.](mukhauta-dashboard)

The code is open source under Apache 2.0: [github.com/shlokbam/mukhauta](https://github.com/shlokbam/mukhauta). The numbers here come from its README and [full test notes](https://github.com/shlokbam/mukhauta/blob/main/eval/RESULTS.md).
