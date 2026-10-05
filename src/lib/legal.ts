// Legal copy is kept here, rather than in page modules, so it can be reviewed
// and tested as one source of truth.
export type LegalBlock =
  | { type: "date"; text: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] };

export type LegalDocument = {
  title: string;
  blocks: readonly LegalBlock[];
};

export const PRIVACY_POLICY: LegalDocument = {
  title: "Privacy Policy",
  blocks: [
    { type: "date", text: "Effective date: 2026-10-05." },
    {
      type: "paragraph",
      text: "This policy explains what Speech Relay collects, why, how long we keep it, and how you control it.",
    },
    { type: "heading", text: "What we collect" },
    {
      type: "list",
      items: [
        "Your account: when you sign in with GitHub or Google, we receive your email address, your name and an account identifier from that provider. A cookie keeps you signed in.",
        "Your sessions: the audio you stream and the transcript we produce.",
        "Usage records: how many seconds of audio each account and project processed. These contain no audio and no transcript text.",
        "Security records: operational logs and metrics to run and protect the service. To limit abuse we keep a salted hash of the caller's network address for one hour; we do not keep the address itself.",
        "The API waitlist: if you join, your name, email address and, if you give one, your organization. We use them only to contact you when API access opens.",
        "Website statistics: when you visit our websites, including the playground and your dashboard, Vercel counts the visit and records the page, the site that linked you, your country, and your browser and device type. It sets no cookies, and these statistics do not identify you. Page addresses that contain a session identifier are shortened before they are recorded.",
      ],
    },
    { type: "heading", text: "Stored sessions" },
    {
      type: "list",
      items: [
        "Playground: saving is on by default. Audio and transcript are kept in your account for 30 days, then deleted automatically. You can choose 7, 30 or 90 days, or turn saving off, in your dashboard at any time.",
        "API: saving is off unless you turn it on for a project.",
        "You can listen to, download and delete any saved session yourself. A deleted or expired session is erased from our storage within 10 days.",
        "When saving is off, audio and transcript are used only to run the session and are not kept.",
      ],
    },
    { type: "heading", text: "Other people in your recording" },
    {
      type: "paragraph",
      text: "A recording can include people other than you. Before you record someone, tell them that the session is transcribed and, if saving is on, stored, and get their consent where the law requires it. If you cannot, turn saving off first.",
    },
    { type: "heading", text: "Voice data" },
    {
      type: "paragraph",
      text: "We do not create voiceprints or other biometric identifiers from your audio, we do not use it to identify anyone, and we never use your audio or transcripts to train models. Enrollment audio for target-speaker mode is used for that session only.",
    },
    { type: "heading", text: "Who processes your data" },
    {
      type: "list",
      items: [
        "Microsoft Azure: runs the speech service and stores saved sessions, in its Central India region.",
        "Neon: hosts our account database, including saved transcripts.",
        "Vercel: hosts our websites and account app; the account app runs in Singapore.",
        "Cloudflare: network, DNS and email routing.",
        "GitHub and Google: sign-in.",
      ],
    },
    {
      type: "paragraph",
      text: "Your data may also be processed in other countries where these providers operate. We do not offer a choice of region. We will update this list before a new provider starts handling your content.",
    },
    { type: "heading", text: "Your choices and requests" },
    {
      type: "paragraph",
      text: "You can change retention, download your sessions, delete sessions and delete your account from the dashboard. Deleting your account deletes your saved sessions and account details; usage records are kept for billing. For anything else, including access, correction or deletion requests, write to privacy@speechrelay.online.",
    },
    { type: "heading", text: "Security" },
    {
      type: "paragraph",
      text: "Data is encrypted in transit. Saved sessions are private to your account, and download links expire after one minute. If a security incident affects your data, we will tell you without undue delay.",
    },
    { type: "heading", text: "Age and changes" },
    {
      type: "paragraph",
      text: "The service is not for anyone under 18. If we change this policy we will update the date above, and tell account holders of any material change before it takes effect. Questions: contact@speechrelay.online.",
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  title: "Terms of Service",
  blocks: [
    { type: "date", text: "Effective date: 2026-09-24." },
    {
      type: "paragraph",
      text: "These terms apply when you use Speech Relay. By signing in you agree to them and to the Privacy Policy.",
    },
    { type: "heading", text: "The service" },
    {
      type: "paragraph",
      text: "Speech Relay turns speech into text as you speak, and can separate several speakers. Today it is available as a free playground; API access opens later under these terms and published prices.",
    },
    { type: "heading", text: "Your account" },
    {
      type: "paragraph",
      text: "Keep your sign-in secure; you are responsible for activity on your account. We may limit how much you use the free playground.",
    },
    { type: "heading", text: "Your content and consent" },
    {
      type: "paragraph",
      text: "You keep all rights in your audio and transcripts. You give us permission to process them only to provide the service to you. You must have the right to record and submit the audio, and you must tell the people in it, and get their consent, where the law requires it. You are responsible for claims that arise because you did not.",
    },
    { type: "heading", text: "What you must not do" },
    {
      type: "paragraph",
      text: "Do not submit unlawful content, use the service to identify or track people without their consent, try to break, overload or get around the limits of the service, or resell it without our permission.",
    },
    { type: "heading", text: "Saving and deleting" },
    {
      type: "paragraph",
      text: "Saving, retention and deletion work as described in the Privacy Policy. You can turn saving off and delete saved sessions yourself at any time.",
    },
    { type: "heading", text: "Transcripts can be wrong" },
    {
      type: "paragraph",
      text: "Transcripts come from machine learning and can contain errors, especially with overlapping speech, noise, accents or poor recordings. Check anything that matters. The service is provided as is, without a promise that it will always be available or error-free.",
    },
    { type: "heading", text: "Liability" },
    {
      type: "paragraph",
      text: "To the extent the law allows, Speech Relay is not liable for indirect or consequential loss, lost data, lost profits or business interruption.",
    },
    { type: "heading", text: "Ending use" },
    {
      type: "paragraph",
      text: "You can stop at any time and delete your account from the dashboard. We may suspend or close an account that breaks these terms.",
    },
    { type: "heading", text: "Changes and contact" },
    {
      type: "paragraph",
      text: "We may update these terms; we will change the date above and give notice of material changes. Continuing to use the service after that means you accept them. Questions: contact@speechrelay.online.",
    },
  ],
};

export const DATA_PROCESSING_ADDENDUM: LegalDocument = {
  title: "Data Processing Addendum",
  blocks: [
    { type: "date", text: "Effective date: 2026-09-24." },
    {
      type: "paragraph",
      text: "This addendum applies when a customer uses Speech Relay to process personal data on its own behalf, such as recordings of other people.",
    },
    {
      type: "list",
      items: [
        "Roles: the customer is the controller; Speech Relay processes the data only on the customer's instructions, which are these terms and the settings the customer chooses.",
        "Data: audio, transcripts, account and project identifiers, and usage records. The people involved are the customer's users and anyone who speaks in the audio.",
        "Purpose: to transcribe audio, keep saved sessions where saving is on, and bill for use.",
        "Retention: saved sessions are deleted at the end of the chosen period (7, 30 or 90 days), when the customer deletes them, or when the account is deleted, and are erased from our storage within 10 days. Usage records are kept for billing.",
        "Customer duties: the customer has a lawful basis for the audio it submits and informs speakers or obtains their consent where required.",
        "Security: encryption in transit, access limited to the owning account, revocable per-project credentials, and short-lived download links.",
        "Sub-processors: Microsoft Azure, Neon, Vercel, Cloudflare, and GitHub and Google for sign-in. We give notice before adding one that handles customer content.",
        "Incidents: we notify the customer without undue delay after becoming aware of a breach affecting its data.",
        "Requests: we help the customer answer requests from the people in its data; customers can export and delete saved sessions themselves.",
        "Voice data and location: no voiceprints or biometric identifiers are created, and no customer data is used for training. We do not offer a choice of region.",
        "Contact: privacy@speechrelay.online.",
      ],
    },
    {
      type: "paragraph",
      text: "This addendum is provided for transparency and is not legal advice.",
    },
  ],
};
