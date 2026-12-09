export const ARTICLE_PATH = "/resources/why-is-weed-called-pot";
export const CANONICAL_URL = "https://www.bramptonsmokecannabis.com" + ARTICLE_PATH;

/** Approved article body only. */
export const ARTICLE_MARKDOWN = `# Why Is Weed Called Pot? The Three-Letter Mystery, Sorted

Last checked: 2026-12-02

It's the word your grandparents used. It's in old headlines, old sitcoms and old jokes. And if you stop and think about it for a second, it makes no sense at all. Pot is a thing you boil pasta in. So **why is weed called pot**? Brampton Smoke Cannabis went to the dictionaries, laid out what they actually say, and organised it into one tidy page. Short answer up top, sources in a table, and the one popular mix-up cleared away. Adults 19+ only. This is a word history, not a product guide.

## Why is weed called pot?

Weed is called pot probably because of a Mexican Spanish word, "potiguaya," that English speakers shortened, though dictionaries don't agree on how certain that is. Etymonline calls it "probably" a shortened form of potiguaya, which it glosses as "marijuana leaves." Merriam-Webster says "perhaps." Both date the cannabis meaning of "pot" in English to 1938.

That's the whole answer, and it's a good example of how slang works. A longer borrowed word gets clipped down to one easy syllable.

## Where does the word pot come from, and is it still used?

The word pot, in the weed sense, comes from a clipped Mexican Spanish word and shows up in English by 1938; yes, it's still used, but it reads as older and more casual than "cannabis." Here's how the two dictionaries we opened lay it out:

| | Merriam-Webster | Etymonline |
|---|---|---|
| Meaning | Marijuana | Marijuana |
| Origin | "Perhaps modification of Mexican Spanish potiguaya" | "Probably a shortened form of Mexican Spanish potiguaya" |
| What potiguaya means | Marijuana | Marijuana leaves |
| First English use | 1938 | 1938 |
| How sure? | Perhaps | Probably |

So the dates agree, the source word agrees, and the confidence level differs. We'd rather tell you that than pick a side and pretend it's settled.

Is it still used? Yes. You'll hear it in conversation, see it in older writing, and find it in plenty of jokes. To many ears it sounds older than "weed" (that's our read; the dictionaries don't tag it as dated). Many people now say "cannabis" when they're being precise, and "weed" when they're being casual.

## Is "pot" related to the cooking pot?

No, the weed meaning of pot isn't related to the cooking pot, even though they're spelled the same. They're two separate words that happen to collide in English.

Etymonline lists them as separate entries:

- **Pot, the container.** Goes back to late Old English. Your soup pot, your flower pot.
- **"Go to pot."** Means to be ruined, and dates from the 16th century, centuries before the weed meaning. Etymonline suggests it comes from cooking, like meat cut up for the pot.
- **"Pot-plant."** Recorded by 1816, meaning a plant grown in a pot. Yes, really. A houseplant.

So if you've ever read an old gardening book and done a double take at "pot plant," now you know. That's a fern on a windowsill, not a cannabis reference.

## Why do people call weed pot instead of cannabis?

People call weed pot because it's short and easy to say, and the dictionaries date the weed meaning to 1938. "Pot" is quick to say and doesn't need explaining among people who already use it.

Here's how the three common words compare, in one row each:

| Word | Tone | Where you'll see it |
|---|---|---|
| Cannabis | Precise, neutral | Labels, official writing, store signage |
| Weed | Casual, current | Everyday conversation |
| Pot | Casual, sounds older to many ears | Older writing, older speakers, jokes |

None of them is wrong. They just set a different tone.

## Pot meaning weed: why it sounds old-fashioned

The dictionaries date the pot meaning weed to 1938, which is a big part of why the word can sound like a time capsule to many ears. That's our read, not a dictionary label.

The practical takeaway:

- At the counter, any of the three words works.
- On a label, you'll see "cannabis."
- In conversation, "weed" is the common choice today, and "pot" still gets understood.

## More words from our shelf

If you like knowing what words actually mean, two of our other explainers go deeper into the vocabulary:

- [What does terpy mean?](/resources/what-does-terpy-mean) A newer word that people use about aroma.
- [Nug run vs trim run](/resources/nug-run-vs-trim-run): two production terms, explained side by side.

## Quick answers

- **Why is weed called pot?** Probably from a clipped Mexican Spanish word, potiguaya.
- **When did "pot" start meaning weed?** Dictionaries date it to 1938.
- **Is it related to cooking pots?** No. Same spelling, separate word.
- **Do people still say it?** Yes. To many ears it sounds older than "weed."

## Ask us on Falby Road

Now you can answer why is weed called pot without guessing. Want to talk more words, or just shop? Brampton Smoke Cannabis is on Falby Rd in Brampton, and our [visit page](/visit) has directions. Adults 19+ only.

Bring government-issued photo ID.`;

/** First sentence of the intro, used as the meta description. */
export function metaDescription(intro: string): string {
  const sentence = intro.match(/^[^.!?]+[.!?]"?/)?.[0] ?? intro;
  if (sentence.length > 155) {
    throw new Error("meta description exceeds 155 characters");
  }
  return sentence;
}
